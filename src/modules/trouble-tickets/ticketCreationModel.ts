// The rules behind the ticket creation screen of a troubleshooting guide. Pure, so each is testable: what the screen shows comes from the guide's workbook record, the interaction and the
// customer's records; what it submits is the app's one ticket record (buildNewTicketRecord) with that classification and everything captured on the way.
import { DEFAULT_QUEUE, buildNewTicketRecord, derivePriorityFromSegment, slaTargetHours } from '../../data/reference/ticketReferenceData';
import { meaningful } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { severityOfArea } from '../../workspace/support/createTicketModel';
import type { ClassifiedIssue } from '../../workspace/support/createTicketModel';
import type { Attachment } from '../trouble-ticketing-complaints/screens/ticketDetailModel';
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

export type TicketFormErrors = Partial<Record<'msisdns' | 'description' | 'language' | 'serviceLocation' | 'attachments', string>>;

/** What stops the ticket from being submitted, by field; none when it can be. */
export function validateTicketForm(i: {
  fields: TicketField[];
  msisdns: string[];
  /** The numbers of the customer's account the ticket may cover. */
  available: string[];
  description: string;
  language: string;
  fixed: boolean;
  serviceLocation: string;
  attachments: number;
}): TicketFormErrors {
  const errors: TicketFormErrors = {};
  const unknown = i.msisdns.filter((m) => !i.available.includes(m));
  if (i.available.length > 0 && i.msisdns.length === 0) errors.msisdns = 'Select at least one MSISDN.';
  else if (unknown.length > 0) errors.msisdns = `${unknown.join(', ')} is not an active service on this account.`;
  const values = templateValuesOf(i.description, i.fields);
  // A mandatory line of the workbook's template that is still in the Description needs its value; a line the agent took out does not apply to this customer.
  const blank = i.fields.filter((f) => f.required && f.id in values && !values[f.id]);
  if (!i.description.trim()) errors.description = 'Description is required.';
  else if (blank.length > 0) errors.description = `Fill in the mandatory details: ${blank.map((f) => f.label).join(', ')}.`;
  if (!i.language) errors.language = 'Language is required.';
  if (i.fixed && !i.serviceLocation.trim()) errors.serviceLocation = 'Service Location is required for a Fixed service.';
  const files = i.fields.filter((f) => f.type === 'attachment' && f.required);
  if (files.length > 0 && i.attachments === 0) errors.attachments = `Attach the mandatory document: ${[...new Set(files.map((f) => f.label))].join(', ')}.`;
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
  customer: { segment?: string; nationality?: string } | undefined;
  accountNumber: string | undefined;
  networkDetails: unknown[];
  /** The categorization workbook's issues, which the severity is read from; absent when they could not be loaded. */
  issues?: ClassifiedIssue[];
  actor: string;
}): Record<string, unknown> {
  const { record, draft, form } = i;
  const base = buildNewTicketRecord({
    ticketId: i.ticketId,
    customerId: draft.customerId,
    issueType: ticketServiceType(record, draft),
    area: meaningful(record.area) ?? '',
    template: record.structured.title,
    templateContent: form.description,
    actualIssue: issueNameOf(record),
    queue: DEFAULT_QUEUE,
    priority: derivePriorityFromSegment(i.customer?.segment),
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
    msisdns: form.msisdns,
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
    issueFields: [{ group: 'Ticket Information', label: 'Language (A+E)', value: form.language }, ...(location ? [{ group: 'Ticket Information', label: 'Service Location', value: location }] : [])],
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
