// The rules behind the ticket creation screen of a troubleshooting guide. Pure, so each is testable: what the screen shows comes from the guide's workbook record, the interaction and the
// customer's records; what it submits is the app's one ticket record (buildNewTicketRecord) with that classification and everything captured on the way.
import { buildNewTicketRecord, slaTargetHours } from '../../data/reference/ticketReferenceData';
import { meaningful, routeTicket } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { DEFAULT_TICKET_RULES, assignTicket, derivePriority, findDuplicates, severityOfArea } from '../../workspace/support/createTicketModel';
import type { ClassifiedIssue, DuplicateResult, ExistingTicket, TicketRules } from '../../workspace/support/createTicketModel';
import type { Attachment } from '../trouble-ticketing-complaints/screens/ticketDetailModel';
import { routingOfGuide } from './customerSnapshotModel';
import { buildEvidence, issueNameOf } from './troubleshootingEngine';
import type { JourneyDraft, TicketField, TicketFormDraft, TroubleshootingRecord } from './troubleshootingTypes';

/** A service of the customer's account the ticket can cover. */
export interface TicketLine {
  identifier: string;
  tab: 'mobile' | 'fibre';
  label: string;
}

/** The ticket's numbers: the interaction's first (it always stays on the ticket), then the ones the agent added, each once. */
export const ticketMsisdns = (interactionMsisdn: string | undefined, added: string[] | undefined): string[] => [...new Set([interactionMsisdn, ...(added ?? [])].filter((m): m is string => !!m))];

/** The Service Type of the ticket: the one the interaction settled on, else the workbook's own for the issue. */
export const ticketServiceType = (record: TroubleshootingRecord, draft: Pick<JourneyDraft, 'serviceType'>): string => draft.serviceType || record.queryServiceType;

/** Whether the ticket is for a Fixed service. A type that names no single kind of service (Any, Mobile/Fixed/5G) is settled by the lines the ticket covers. */
export function isFixedService(serviceType: string | undefined, lines: { tab: string }[]): boolean {
  if (serviceType && serviceType !== 'Any' && !/mobile\s*\/\s*fixed/i.test(serviceType)) return /fixed/i.test(serviceType);
  return lines.some((l) => l.tab === 'fibre');
}

const squash = (s: string | undefined) => (s ?? '').trim().replace(/\s+/g, ' ');
const lower = (s: string | undefined) => squash(s).toLowerCase();

/**
 * The guide that holds an Actual Issue's own template (its Issue-Specific Details). The Actual Issue list is the categorization workbook's query issues, so an issue is found two ways: a guide named for it (`issueNameOf`),
 * else the guides the workbook links to it, the ones whose Summary and Sub-Summary are the query issue's own (the link `queryTypeOfGuide` uses; a blank Summary links nothing). Of several, the guide the ticket is already
 * on, then one of the same Ticket Type, then the first. Undefined when none is written for that issue: its details are then not known, and none are offered.
 */
export function guideForIssue(
  records: readonly TroubleshootingRecord[],
  name: string,
  ticketType?: string,
  link?: { issues: readonly { name: string; summary?: string; subSummary?: string }[]; current?: TroubleshootingRecord },
): TroubleshootingRecord | undefined {
  const prefer = (list: TroubleshootingRecord[]) => list.find((r) => link?.current && r.id === link.current.id) ?? list.find((r) => r.ticketType === ticketType) ?? list[0];
  const named = records.filter((r) => issueNameOf(r) === squash(name));
  if (named.length > 0) return prefer(named);
  const wanted = (link?.issues ?? []).filter((i) => lower(i.name) === lower(name) && lower(i.summary));
  const linked = records.filter((r) => lower(r.summary) && wanted.some((i) => lower(i.summary) === lower(r.summary) && lower(i.subSummary) === lower(r.subSummary)));
  return prefer(linked);
}

const written = (fields: TicketField[]): TicketField[] => fields.filter((f) => f.type !== 'attachment');

/** What the Description starts as: the workbook's TT Template for the issue, one "Label: value" line per field, with the values the agent already has. Attachments are not text, so they are left out. */
export const descriptionFromTemplate = (fields: TicketField[], values: Record<string, string>): string => written(fields).map((f) => `${f.label}: ${values[f.id]?.trim() ?? ''}`.trimEnd()).join('\n');

/**
 * The template's fields as the Description holds them, read back in the template's order (labels can repeat). A value runs until the next field's line. A field whose line the agent removed is not in
 * the result.
 */
export function templateValuesOf(description: string, fields: TicketField[]): Record<string, string> {
  const list = written(fields);
  const out: Record<string, string> = {};
  let next = 0;
  let current: string | undefined;
  for (const line of description.split('\n')) {
    const text = line.trim();
    const at = list.findIndex((f, i) => i >= next && text.toLowerCase().startsWith(`${f.label.trim().toLowerCase()}:`));
    if (at >= 0) {
      current = list[at].id;
      out[current] = text.slice(list[at].label.trim().length + 1).trim();
      next = at + 1;
    } else if (current) out[current] = `${out[current]}\n${text}`.trim();
  }
  return out;
}

/** Whether a template field is the customer's preferred callback time (the templates word it "Preferred Time for Callback" and "Preferred Time of Call-back"). */
export const isCallbackTimeField = (f: Pick<TicketField, 'label'>): boolean => /^preferred time (for|of) call-?back/i.test(f.label.trim());

/** The Description with one field's value set; every other field keeps its line and text, and a line the agent took out stays out. */
export function withTemplateValue(description: string, fields: TicketField[], id: string, value: string): string {
  const values = { ...templateValuesOf(description, fields), [id]: value };
  return written(fields).filter((f) => f.id in values).map((f) => `${f.label}: ${values[f.id]?.trim() ?? ''}`.trimEnd()).join('\n');
}

export type TicketFormErrors = Partial<Record<'msisdns' | 'description' | 'language' | 'serviceLocation' | 'attachments', string>>;

/** What stops the ticket from being submitted, by field; none when it can be. */
export function validateTicketForm(i: {
  fields: TicketField[];
  msisdns: string[];
  /** The numbers of the customer's account the ticket may cover. */
  available: string[];
  description: string;
  /** The template lines the agent fills in Issue-Specific Details; the mandatory ones are checked here. Absent: they are read from the Description. */
  details?: string;
  language: string;
  fixed: boolean;
  serviceLocation: string;
  attachments: number;
  /** The documents the configured rules (BRSD CRE-06.4) make mandatory for this ticket, besides the guide's own. */
  requiredDocuments?: string[];
  /** The demo build (SHOW_DEMO_CONTENT): the Description and the template's mandatory lines are filled in from the system, the customer's details and the troubleshooting, and a prototype may not have all of them,
   *  so an empty or incomplete one does not stop the submit. Production (false): they are mandatory and the submit is blocked until they are there. */
  demo?: boolean;
}): TicketFormErrors {
  const errors: TicketFormErrors = {};
  const unknown = i.msisdns.filter((m) => !i.available.includes(m));
  if (i.available.length > 0 && i.msisdns.length === 0) errors.msisdns = 'Select at least one MSISDN.';
  else if (unknown.length > 0) errors.msisdns = `${unknown.join(', ')} is not an active service on this account.`;
  const values = templateValuesOf(i.details ?? i.description, i.fields);
  // A mandatory line of the workbook's template that is still in the Description needs its value; a line the agent took out does not apply to this customer.
  const blank = i.fields.filter((f) => f.required && f.id in values && !values[f.id]);
  if (i.demo) {
    // Demo: nothing to block on here.
  } else if (!i.description.trim()) errors.description = 'This field is required.';
  else if (blank.length > 0) errors.description = `Fill in the mandatory details: ${blank.map((f) => f.label).join(', ')}.`;
  if (!i.language) errors.language = 'This field is required.';
  if (i.fixed && !i.serviceLocation.trim()) errors.serviceLocation = 'Service Location is required for a Fixed service.';
  const files = i.fields.filter((f) => f.type === 'attachment' && f.required).map((f) => f.label);
  const required = [...new Set([...files, ...(i.requiredDocuments ?? [])])];
  if (required.length > 0 && i.attachments === 0) errors.attachments = `Attach the mandatory document: ${required.join(', ')}.`;
  return errors;
}

/** The next free ticket number (the app's TT-nnnnnn form), given when the ticket is submitted and never before. */
export function nextTicketId(taken: Set<string>, from = Date.now()): string {
  let n = from;
  while (taken.has(`TT-${String(n).slice(-6)}`)) n += 1;
  return `TT-${String(n).slice(-6)}`;
}

/**
 * The ticket's severity. The guides' workbook has none, so it is read from the categorization workbook (query-issues.json) by the guide's Area and Sub-Area, as Create Ticket does: only when every issue
 * there carries the same one. A guide without both an Area and a Sub-Area has none: two blanks are not a match.
 */
export function guideSeverity(record: TroubleshootingRecord, issues: ClassifiedIssue[] | undefined): string | undefined {
  const area = meaningful(record.area)?.trim();
  const subArea = meaningful(record.subArea)?.trim();
  return issues && area && subArea ? severityOfArea(issues, area, subArea) : undefined;
}

/**
 * The duplicate check before a guide ticket is created (BRSD CRE-03.2 / ASC-01): the customer's existing tickets matched on the configured fields (Service Type, Area, MSISDN) with the status and age rules.
 * A ticket stores its Area either alone (raised from a guide) or joined with its Sub-Area (raised from Create Ticket), so both readings of the Area are matched and each ticket is listed once.
 */
export function guideDuplicates(i: { customerId: string; serviceType: string; area?: string; subArea?: string; msisdns: string[]; existing: ExistingTicket[]; now: number; rules: TicketRules }): DuplicateResult {
  const area = i.area ?? '';
  const readings = [...new Set([[i.area, i.subArea].filter(Boolean).join(' - '), area])];
  const runs = readings.map((a) => findDuplicates({ customerId: i.customerId, category: i.serviceType, area: a, msisdns: i.msisdns }, i.existing, i.now, i.rules));
  const once = (tickets: ExistingTicket[]): ExistingTicket[] => [...new Map(tickets.map((t) => [t.ticketId, t])).values()];
  return { open: once(runs.flatMap((r) => r.open)), reopenable: once(runs.flatMap((r) => r.reopenable)) };
}

/** The form as it stands for the ticket: what the agent entered and chose. */
export interface TicketSubmission extends Omit<TicketFormDraft, 'msisdns' | 'attachments'> {
  description: string;
  language: string;
  msisdns: string[];
  attachments: Attachment[];
}

/**
 * The ticket record. The classification is the workbook record's own, unmixed: Ticket Type, TT Category, Area, Sub-Area and Source each from their column, the Actual Issue from the Sub-Issue. Priority, SLA and
 * queue are derived by the app's existing rules and are not on the screen. The troubleshooting and the network details captured on the interaction go with it.
 */
export function buildGuideTicket(i: {
  ticketId: string;
  record: TroubleshootingRecord;
  draft: JourneyDraft;
  form: TicketSubmission;
  lines: TicketLine[];
  fixed: boolean;
  customer: { segment?: string; nationality?: string; accountType?: string } | undefined;
  accountNumber: string | undefined;
  networkDetails: unknown[];
  /** The categorization workbook's issues, which the severity is read from; absent when they could not be loaded. */
  issues?: ClassifiedIssue[];
  actor: string;
  /** The Create Ticket rules (priority matrix, assignment); the defaults when absent. */
  rules?: TicketRules;
  /** The customer's contact details, when the rules ask for them on the ticket (BRSD CRE-03.5). */
  contact?: { phone?: string; email?: string };
  /** The customer's CPE, for a Fixed service when the rules ask for it on the ticket. */
  cpe?: { id: string; cpeModel?: string; serialNumber?: string; macAddress?: string }[];
}): Record<string, unknown> {
  const { record, draft, form } = i;
  const rules = i.rules ?? DEFAULT_TICKET_RULES;
  // BRSD CRE-07.1: the priority from the configurable matrix. ASG-01/02: the queue the issue is routed to, else the Generic queue; ASG-12.1: the team follows the queue; ASG-07.1: the status and sub-status for a queue.
  const priority = derivePriority(rules.priorityMatrix, { segment: i.customer?.segment, serviceType: ticketServiceType(record, draft), ticketType: record.ticketType, nationality: i.customer?.nationality, language: form.language });
  const routing = routingOfGuide(i.issues ?? [], { summary: record.summary, subSummary: record.subSummary });
  const routed = routing ? routeTicket({ routing }, i.customer, form.language)?.queue : undefined;
  const assignment = assignTicket(rules.assignment, { ttCategory: meaningful(record.ttCategory), area: meaningful(record.area), subArea: meaningful(record.subArea), language: form.language, customerType: i.customer?.accountType }, routed);
  const base = buildNewTicketRecord({
    ticketId: i.ticketId,
    customerId: draft.customerId,
    issueType: ticketServiceType(record, draft),
    area: meaningful(record.area) ?? '',
    template: record.structured.title,
    templateContent: form.description,
    actualIssue: issueNameOf(record),
    queue: assignment.queue,
    priority,
    slaTargetHours: slaTargetHours(i.customer?.nationality),
    createdBy: i.actor,
  });
  const at = base.createdAt as string;
  const auto = (description: string, createdAt = at) => ({ type: 'Auto', description, createdAt, createdBy: 'System', open: false });
  const severity = guideSeverity(record, i.issues);
  const location = i.fixed ? form.serviceLocation?.trim() : undefined;
  return {
    ...base,
    ...(draft.interactionId ? { interactionId: draft.interactionId } : {}),
    ...(i.networkDetails.length > 0 ? { externalSystemDetails: i.networkDetails } : {}),
    ...(i.accountNumber ? { accountId: i.accountNumber } : {}),
    teamName: assignment.teamName,
    ...(assignment.assignedTo ? { assignedTo: assignment.assignedTo, assignedAt: at } : {}),
    ...(assignment.status !== base.status ? { status: assignment.status } : {}),
    subStatus: assignment.subStatus,
    msisdns: form.msisdns,
    ...(i.contact && (i.contact.phone || i.contact.email) ? { contactDetails: { phone: i.contact.phone, email: i.contact.email } } : {}),
    ...(i.cpe?.length ? { cpeDetails: i.cpe.map((c) => ({ id: c.id, model: c.cpeModel, serialNumber: c.serialNumber, macAddress: c.macAddress })) } : {}),
    serviceDetails: form.msisdns.map((m) => ({ msisdn: m, plan: i.lines.find((l) => l.identifier === m)?.label })),
    ...(draft.serviceType ? { serviceType: draft.serviceType } : {}),
    ticketType: record.ticketType,
    source: meaningful(record.source),
    ttCategory: meaningful(record.ttCategory),
    subArea: meaningful(record.subArea),
    ...(severity ? { severity } : {}),
    description: form.description,
    language: form.language,
    ...(location ? { serviceLocation: location } : {}),
    // The ticket's page lists these under their group.
    issueFields: [{ group: 'Ticket Information', label: 'Language (A+E)', value: form.language }, { group: 'Ticket Information', label: 'Team Name', value: assignment.teamName }, ...(location ? [{ group: 'Ticket Information', label: 'Service Location', value: location }] : [])],
    attachments: form.attachments,
    activities: [
      ...draft.activity.filter((a) => a.event === SMS_SENT).map((a) => auto(`SMS sent to the customer before the ticket was submitted: ${a.value ?? ''}`, a.at)),
      ...(base.activities as unknown[]),
      auto(`Raised from troubleshooting guide ${record.id} (source row ${record.sourceRow}): ${draft.outcome ?? 'Not Resolved'}.`),
    ],
    troubleshooting: buildEvidence(record, draft),
  };
}

/** The draft's event for an SMS sent from the screen; the ticket's timeline opens with it. */
export const SMS_SENT = 'SMS sent';

/** The Create Ticket draft's save status (P3 header): kept the moment a field changes, so it is saved at the draft's own update time; a draft never edited has nothing saved yet. */
export function draftSaveLabel(draft: { ticketForm?: object; updatedAt?: string }, formatTime: (iso: string) => string): string {
  return draft.ticketForm && draft.updatedAt ? `Draft saved at ${formatTime(draft.updatedAt)}` : 'Draft not saved yet: nothing entered';
}

/** The Description's starting text: every Relevant Details row of the Customer Snapshot as "Label: value", the way the snapshot shows it ("Not available" where the records hold nothing). */
export const relevantDetailsText = (rows: { label: string; value: string | undefined }[], plain: (value: string) => string = (v) => v): string =>
  rows.map((r) => `${r.label}: ${r.value === undefined || r.value === '' ? 'Not available' : plain(r.value)}`).join('\n');

/** The ticket's Description: what the agent wrote, then the Issue-Specific Details that have a value, one "Label: value" line each. */
export function ticketDescription(description: string, details: string, fields: TicketField[]): string {
  const values = templateValuesOf(details, fields);
  const lines = written(fields).filter((f) => values[f.id]?.trim()).map((f) => `${f.label}: ${values[f.id].trim()}`);
  return [description.trim(), lines.join('\n')].filter(Boolean).join('\n\n');
}
