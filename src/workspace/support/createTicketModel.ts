// Rules behind the Create Ticket page (BRSD #02-#05: TT-001-CRE-03/04/05/06, TT-001-ASC-01). Pure, so each is testable.
// Only what the BRSD states, on the data the app has. The BRSD's "configurable" matrices that the app has no definition of (assignment rules, mandatory
// attachments, which categories allow several MSISDNs) are not guessed here; see the implementation report.
import { CLASSIFICATION_LIST_EXTRAS, REOPEN_WINDOW_DAYS } from '../../data/reference/ticketReferenceData';

export interface ExistingTicket {
  ticketId: string;
  customerId: string;
  status: string;
  category: string;
  area?: string;
  msisdns?: string[];
  closedAt?: string | null;
}

export interface CandidateTicket {
  customerId: string;
  /** The ticket's category (the Query Service Type, as the ticket record stores it). */
  category: string;
  /** Area and Sub Area, joined as the ticket record stores them. */
  area: string;
  msisdns: string[];
}

// ---- The configurable rules (public/config/ticket-rules.json). The defaults below are what applies when the file or a key is missing. ----

export type AutoPopulateField = 'ticketType' | 'source' | 'ttCategory' | 'area' | 'subArea';
export type DuplicateMatchField = 'serviceType' | 'area' | 'msisdn';
export type AdditionalInfoField = 'contactDetails' | 'serviceDetails' | 'cpeDetails';

/** What a ticket is about: the query's service type, category and issue, and the TT Category the agent has chosen. */
export interface VisibilityContext {
  serviceType?: string;
  category?: string;
  issue?: string;
  ttCategory?: string;
}
type Dimension = Partial<Record<'serviceTypes' | 'categories' | 'issues' | 'ttCategories', string[]>>;
/** A section or field is shown for the queries `showFor` names (all, when it names none) and hidden for those `hideFor` names. Every dimension an entry names must match; a list of entries matches when any one does. */
export interface VisibilityRule {
  showFor?: Dimension | Dimension[];
  hideFor?: Dimension | Dimension[];
}
const matchesOne = (d: Dimension, c: VisibilityContext): boolean => {
  const entries = Object.entries(d).filter(([, list]) => (list ?? []).length > 0);
  if (entries.length === 0) return false;
  const ctx: Record<string, string | undefined> = { serviceTypes: c.serviceType, categories: c.category, issues: c.issue, ttCategories: c.ttCategory };
  return entries.every(([k, list]) => (list as string[]).includes(ctx[k] ?? ''));
};
const named = (d: Dimension | Dimension[] | undefined): Dimension[] => (d === undefined ? [] : Array.isArray(d) ? d : [d]).filter((x) => Object.values(x).some((l) => (l ?? []).length > 0));
const matches = (d: Dimension | Dimension[] | undefined, c: VisibilityContext): boolean => named(d).some((x) => matchesOne(x, c));
/** Whether a section or field applies to this query. No rule: it always does. */
export function isVisibleFor(rule: VisibilityRule | undefined, c: VisibilityContext): boolean {
  if (!rule) return true;
  if (named(rule.showFor).length > 0 && !matches(rule.showFor, c)) return false;
  return !matches(rule.hideFor, c);
}

/** A configured Ticket Type for the queries it names (service types, categories, issues). */
export interface TicketTypeRule {
  type: TicketType;
  when: VisibilityRule['showFor'];
}

export interface TicketRules {
  /** Ticket Type rules by query; none are set by default (no issue in the categorisation workbook is an information-only query). */
  ticketTypeRules: TicketTypeRule[];
  /** When to use each Ticket Type, as the BRSD describes them, for the agent choosing one. */
  ticketTypeGuide: Record<TicketType, { whenToUse: string; examples: string }>;
  /** The fields filled from the interaction (the Service Type and Created By are always carried); one left out is left for the agent. */
  autoPopulate: AutoPopulateField[];
  duplicateCheck: {
    /** The customer always matches; these are the other fields compared. */
    matchFields: DuplicateMatchField[];
    /** A ticket in one of these statuses is never a duplicate. */
    ignoreStatuses: string[];
    /** Statuses after which a ticket no longer blocks a new one. */
    closedStatuses: string[];
    /** Statuses a ticket may be reopened from, within the window. */
    reopenableStatuses: string[];
    reopenWindowDays: number;
  };
  /** Copy the interaction's troubleshooting steps and external-system details to the ticket when no duplicate is found. */
  transferTroubleshooting: boolean;
  additionalInformation: AdditionalInfoField[];
  /** Where an additional-information item does not apply, by the query's service type, category or issue (a missing entry: always shown). */
  visibility: Partial<Record<AdditionalInfoField, VisibilityRule>>;
  /** The external systems the agent may retrieve details from during the interaction. */
  externalSystems: string[];
  /** BRSD CRE-07.1: the ticket priority from a configurable matrix of segment, service type, ticket type, nationality and language. */
  priorityMatrix: PriorityMatrix;
  /** BRSD ASG-01, ASG-02, ASG-07, ASG-12: which queue a ticket is assigned to, the Generic queue when nothing matches, and the status and sub-status it is set to. */
  assignment: AssignmentRules;
  /** BRSD CRE-06.4: a document is mandatory for the tickets these rows name (by ticket type, TT category, area, sub area); none is defined in the BRSD, so none is shipped. */
  attachmentRules: AttachmentRule[];
}

export interface AttachmentRule {
  when: { ticketType?: string; ttCategory?: string; area?: string; subArea?: string };
  /** What the agent is told to attach. */
  document?: string;
}

/** BRSD CRE-06.4: the mandatory-document rows that apply to the ticket (a row applies when every condition it names holds; unknown values never match). */
export function mandatoryAttachments(rules: AttachmentRule[], c: { ticketType?: string; ttCategory?: string; area?: string; subArea?: string }): AttachmentRule[] {
  return rules.filter(({ when: w }) => Object.keys(w).length > 0 && (Object.keys(w) as (keyof typeof w)[]).every((k) => norm(w[k]) !== '' && norm(w[k]) === norm(c[k])));
}

/** One row of the priority matrix: every condition it names must hold (a condition it leaves out is not checked). */
export interface PriorityRow {
  when: { segmentStartsWith?: string; segmentIncludes?: string; serviceType?: string; ticketType?: string; nationality?: string; language?: string };
  priority: string;
}
export interface PriorityMatrix {
  /** Read in order: the first row that holds gives the priority. */
  rows: PriorityRow[];
  /** When no row holds. */
  fallback: string;
}

/** One assignment rule: every condition it names must hold (BRSD ASG-01: channel, ticket category, area, sub area, language, customer type). Agent skill and availability belong to the queue-to-agent step, after creation. */
export interface AssignmentRow {
  when: { channel?: string; ttCategory?: string; area?: string; subArea?: string; language?: string; customerType?: string };
  queue: string;
  /** A rule that names a person assigns the ticket to them (ASG-07.2); without one it goes to the queue. */
  user?: string;
}
export interface AssignmentRules {
  rows: AssignmentRow[];
  /** BRSD ASG-02: where a ticket goes when no row matches. */
  genericQueue: string;
  /** BRSD ASG-07.1: the status and sub-status a ticket gets when it is assigned to a queue (configurable). */
  onQueue: { status: string; subStatus: string };
  /** ASG-07.2: the status and sub-status when the ticket is assigned to a person. */
  onUser?: { status: string; subStatus: string };
}

const norm = (v: string | undefined): string => (v ?? '').trim().toLowerCase();

/** BRSD CRE-07.1: the priority the matrix gives the ticket; unknown values never match a condition. */
export function derivePriority(matrix: PriorityMatrix, c: { segment?: string; serviceType?: string; ticketType?: string; nationality?: string; language?: string }): string {
  const hit = matrix.rows.find(({ when: w }) =>
    (w.segmentStartsWith === undefined || norm(c.segment).startsWith(norm(w.segmentStartsWith))) &&
    (w.segmentIncludes === undefined || (norm(c.segment) !== '' && norm(c.segment).includes(norm(w.segmentIncludes)))) &&
    (w.serviceType === undefined || norm(c.serviceType) === norm(w.serviceType)) &&
    (w.ticketType === undefined || norm(c.ticketType) === norm(w.ticketType)) &&
    (w.nationality === undefined || norm(c.nationality) === norm(w.nationality)) &&
    (w.language === undefined || norm(c.language) === norm(w.language)),
  );
  return hit?.priority ?? matrix.fallback;
}

/** BRSD ASG-01 / ASG-02 / ASG-07.1 / ASG-12.1: the queue by the first rule that holds, else the Generic queue; the team name follows the queue; the status and sub-status are the configured ones for a queue. */
/** Prototype default for a ticket assigned to a person: the app's own Assigned status. To confirm against ASG-07.2. */
const DEFAULT_ON_USER = { status: 'Assigned', subStatus: 'Assigned' };

export function assignTicket(rules: AssignmentRules, c: { channel?: string; ttCategory?: string; area?: string; subArea?: string; language?: string; customerType?: string }, routedQueue?: string): { queue: string; viaRule: boolean; teamName: string; status: string; subStatus: string; assignedTo?: string } {
  const hit = rules.rows.find(({ when: w }) =>
    (Object.keys(w) as (keyof typeof w)[]).every((k) => norm(w[k]) !== '' && norm(w[k]) === norm(c[k])),
  );
  const queue = hit?.queue ?? routedQueue ?? rules.genericQueue;
  if (hit?.user) {
    const onUser = rules.onUser ?? DEFAULT_ON_USER;
    return { queue, viaRule: true, teamName: queue, status: onUser.status, subStatus: onUser.subStatus, assignedTo: hit.user };
  }
  return { queue, viaRule: !!hit || !!routedQueue, teamName: queue, status: rules.onQueue.status, subStatus: rules.onQueue.subStatus };
}

export const DEFAULT_TICKET_RULES: TicketRules = {
  ticketTypeRules: [],
  ticketTypeGuide: {
    Query: { whenToUse: 'Customer is seeking information or clarification, without reporting a problem or requesting a service change.', examples: 'Bill explanation, plan information, balance enquiry, package details, usage enquiry' },
    Complaint: { whenToUse: 'Customer reports a problem, service failure, incorrect charge, or dissatisfaction.', examples: 'Network issue, internet not working, incorrect billing, call drops, service disruption' },
    Request: { whenToUse: 'Customer asks for an action, modification, or service-related change.', examples: 'SIM replacement, plan change, service activation, add-on activation, service cancellation' },
  },
  autoPopulate: ['ticketType', 'source', 'ttCategory', 'area', 'subArea'],
  duplicateCheck: { matchFields: ['serviceType', 'area', 'msisdn'], ignoreStatuses: ['Cancelled'], closedStatuses: ['Closed', 'Cancelled'], reopenableStatuses: ['Closed'], reopenWindowDays: REOPEN_WINDOW_DAYS },
  transferTroubleshooting: true,
  additionalInformation: ['contactDetails', 'serviceDetails', 'cpeDetails'],
  visibility: { cpeDetails: { hideFor: { serviceTypes: ['Mobile Complaints', 'Mobile Requests'] } } },
  externalSystems: ['AM', 'BNG', 'IN'],
  // The AS-IS baseline the app already applied (ticketReferenceData.derivePriorityFromSegment), as matrix rows: no value is new. More dimensions are added by configuration.
  priorityMatrix: { rows: [{ when: { segmentStartsWith: 'Enterprise' }, priority: '1-ASAP' }, { when: { segmentIncludes: 'HRN' }, priority: '2-High' }], fallback: '3-Medium' },
  // No assignment row is defined in the BRSD, so none is invented: a ticket goes to the queue its issue is routed to (the categorization workbook), else the fallback queue - the app's DEFAULT_QUEUE, which is what it already used where "no routing rule names a team" (the BRSD calls it the Generic queue; the naming is a recorded clarification). The app's status is Not Solved; Submitted (ASG-07.1) is a naming conflict recorded in the traceability matrix.
  attachmentRules: [],
  assignment: { rows: [], genericQueue: 'Complaints Team', onQueue: { status: 'Not Solved', subStatus: 'Unassigned' } },
};

/** The configured rules over the defaults: a key the file leaves out keeps its default. */
export const mergeTicketRules = (cfg: Partial<TicketRules> | undefined): TicketRules => ({
  ...DEFAULT_TICKET_RULES,
  ...(cfg ?? {}),
  duplicateCheck: { ...DEFAULT_TICKET_RULES.duplicateCheck, ...(cfg?.duplicateCheck ?? {}) },
  visibility: { ...DEFAULT_TICKET_RULES.visibility, ...(cfg?.visibility ?? {}) },
  ticketTypeGuide: { ...DEFAULT_TICKET_RULES.ticketTypeGuide, ...(cfg?.ticketTypeGuide ?? {}) },
  priorityMatrix: { ...DEFAULT_TICKET_RULES.priorityMatrix, ...(cfg?.priorityMatrix ?? {}) },
  attachmentRules: cfg?.attachmentRules ?? DEFAULT_TICKET_RULES.attachmentRules,
  assignment: { ...DEFAULT_TICKET_RULES.assignment, ...(cfg?.assignment ?? {}), onQueue: { ...DEFAULT_TICKET_RULES.assignment.onQueue, ...(cfg?.assignment?.onQueue ?? {}) } },
});

const digits = (s: string): string => s.replace(/\D/g, '');
/** Qatar numbers are compared on their last 8 digits, so "+974 3300 9001" and "33009001" are the same line. */
export const sameNumber = (a: string, b: string): boolean => {
  const x = digits(a);
  const y = digits(b);
  return x.length > 0 && y.length > 0 && x.slice(-8) === y.slice(-8);
};

export interface DuplicateResult {
  /** Same customer, category, area (and a shared MSISDN when both tickets name some) on a ticket that is not Closed or Cancelled: another cannot be created. */
  open: ExistingTicket[];
  /** The same match on a ticket Closed within the reopen window: the agent is pointed to it to reopen (the ticket's own Reopen action decides who may). */
  reopenable: ExistingTicket[];
}

/**
 * ASC-01 duplicate check. The BRSD's fields are configurable ("such as MSISDN, Type and Sub type"); the app's ticket record carries customer, category,
 * area (with sub-area) and, now, the MSISDNs, so those are the match fields, with the status and age rules the app already has (open = not Closed or
 * Cancelled; the 7-day reopen window the BRSD's own example uses, REOPEN_WINDOW_DAYS).
 */
export function findDuplicates(candidate: CandidateTicket, existing: ExistingTicket[], now = Date.now(), rules: TicketRules = DEFAULT_TICKET_RULES): DuplicateResult {
  const dc = rules.duplicateCheck;
  const fields = new Set<string>(dc.matchFields);
  const matches = existing.filter(
    (t) =>
      t.customerId === candidate.customerId &&
      (!fields.has('serviceType') || t.category === candidate.category) &&
      (!fields.has('area') || (t.area ?? '') === candidate.area) &&
      !dc.ignoreStatuses.includes(t.status) &&
      (!fields.has('msisdn') || !t.msisdns?.length || candidate.msisdns.length === 0 || t.msisdns.some((m) => candidate.msisdns.some((c) => sameNumber(m, c))))
  );
  const windowMs = dc.reopenWindowDays * 86400000;
  return {
    open: matches.filter((t) => !dc.closedStatuses.includes(t.status)),
    reopenable: matches.filter((t) => dc.reopenableStatuses.includes(t.status) && t.closedAt && now - new Date(t.closedAt).getTime() <= windowMs),
  };
}

export interface Line {
  ref: string;
  identifier: string;
  label: string;
  /** The service's own status; a line with none is read as Active, the app's convention. */
  status?: string;
}

/** Bulk add (CRE-05.2): numbers typed or pasted, separated by commas, spaces or new lines, matched to the customer's own lines. */
export function parseBulkNumbers(text: string, lines: Line[]): { matched: Line[]; unknown: string[] } {
  // Commas, semicolons and new lines separate numbers. Spaces do too when every piece is a whole number (8+ digits); otherwise they belong to one number written with spaces ("+974 3300 9001").
  const tokens = text
    .split(/[,;\n]+/)
    .flatMap((chunk) => {
      const parts = chunk.trim().split(/\s+/);
      return parts.length > 1 && parts.every((p) => digits(p).length >= 8) ? parts : [chunk.trim()];
    })
    .filter((t) => digits(t).length > 0);
  const matched: Line[] = [];
  const unknown: string[] = [];
  for (const t of tokens) {
    const hit = lines.find((l) => sameNumber(l.identifier, t));
    if (!hit) unknown.push(t);
    else if (!matched.includes(hit)) matched.push(hit);
  }
  return { matched, unknown };
}

export interface BulkResult {
  /** Lines on the account, not yet selected: these are added. */
  added: Line[];
  /** On the account and already selected. */
  alreadySelected: Line[];
  /** Written more than once in the input. */
  repeated: string[];
  /** Not a phone number (fewer than 8 digits, or other characters in it). */
  invalid: string[];
  /** A well-formed number that is not a service on this account. */
  notOnAccount: string[];
  /** On the account, but not a service this ticket can cover (another kind of service than the ticket's Service Type). */
  otherService: string[];
}

/** Bulk entry sorted for the agent (P3 9.6): what is added, what was already selected, what repeats, what is not a number and what is not on the account. Nothing is dropped silently. */
export function classifyBulkNumbers(text: string, lines: Line[], selectedRefs: string[], accountLines: Line[] = lines): BulkResult {
  const tokens = text
    .split(/[,;\t\n]+/)
    .flatMap((chunk) => {
      const parts = chunk.trim().split(/\s+/);
      return parts.length > 1 && parts.every((p) => digits(p).length >= 8) ? parts : [chunk.trim()];
    })
    .filter((t) => t.length > 0);
  const out: BulkResult = { added: [], alreadySelected: [], repeated: [], invalid: [], notOnAccount: [], otherService: [] };
  const seen = new Set<string>();
  for (const t of tokens) {
    const key = digits(t);
    if (!/^\+?[\d\s-]+$/.test(t) || key.length < 8) {
      out.invalid.push(t);
      continue;
    }
    if (seen.has(key)) {
      out.repeated.push(t);
      continue;
    }
    seen.add(key);
    const hit = lines.find((l) => sameNumber(l.identifier, t));
    if (!hit) (accountLines.some((l) => sameNumber(l.identifier, t)) ? out.otherService : out.notOnAccount).push(t);
    else if (selectedRefs.includes(hit.ref)) out.alreadySelected.push(hit);
    else out.added.push(hit);
  }
  return out;
}

/** The result as sentences, one per kind that occurred. */
export function bulkSummary(r: BulkResult): string[] {
  return [
    r.added.length ? `${r.added.length} will be added: ${r.added.map((l) => l.identifier).join(', ')}.` : '',
    r.alreadySelected.length ? `Already selected: ${r.alreadySelected.map((l) => l.identifier).join(', ')}.` : '',
    r.repeated.length ? `Entered more than once: ${r.repeated.join(', ')}.` : '',
    r.invalid.length ? `Not a valid phone number: ${r.invalid.join(', ')}.` : '',
    r.otherService.length ? `On this account, but not a service this ticket can cover: ${r.otherService.join(', ')}.` : '',
    r.notOnAccount.length ? `Not on this customer's account: ${r.notOnAccount.join(', ')}.` : '',
  ].filter(Boolean);
}

export interface SubmitInput {
  description: string;
  selectedLines: number;
  availableLines: number;
  /** Routing leaves the queue to the agent ("based on outlet ID / team"). */
  queueRequired: boolean;
  queue: string;
  /** Source, TT Category, Area and Sub Area, as the form holds them. */
  classification: { source?: string; ttCategory?: string; area?: string; subArea?: string };
  /** How many files are attached; at least one is required when the form says how many it holds (a caller that leaves it out is not asking). */
  attachments?: number;
}

/** CRE-06.2: the ticket can be submitted once every mandatory field is filled. Returns what is missing (empty = ready). A service MSISDN is not one of them: a ticket can be raised with none, one or several. */
export function missingFields(i: SubmitInput): string[] {
  const out: string[] = [];
  if (!i.classification.source) out.push('Source');
  if (!i.classification.ttCategory) out.push('TT Category');
  if (!i.classification.area) out.push('Area');
  if (!i.classification.subArea) out.push('Sub Area');
  if (!i.description.trim()) out.push('Ticket Description');
  if (i.queueRequired && !i.queue) out.push('Queue');
  if (i.attachments === 0) out.push('Attachments');
  return out;
}

/** The draft's storage key (CRE-06.1): one per customer and issue, so a draft for one query never fills another. */
export const draftKey = (customerId: string, issueId: string): string => `vfq-tt-draft:${customerId}:${issueId}`;

// ---- Ticket Type, classification pick-lists and severity (CRE-03.1, CRE-01.6, CRE-04, CRE-08) ----

/** The ticket's Ticket Type (CRE-03.1a: Query / Complaint / Request) read from the Query Service Type. "Any" says neither, so it is left for the agent rather than guessed. */
export type TicketType = 'Query' | 'Complaint' | 'Request';
export const TICKET_TYPES: TicketType[] = ['Query', 'Complaint', 'Request'];

/**
 * The Ticket Type: a configured rule for the query (ticket-rules.json `ticketTypeRules`: the first rule whose conditions match names the type) wins, else
 * the Query Service Type's own wording says Complaint or Request. Nothing else is read as a Query: "Any" says none of them, so it is left for the agent.
 */
export function ticketTypeOf(serviceType: string, context?: VisibilityContext, rules: TicketTypeRule[] = []): TicketType | undefined {
  if (context) for (const r of rules) if (isVisibleFor({ showFor: r.when }, context)) return r.type;
  if (/complaint/i.test(serviceType)) return 'Complaint';
  if (/request/i.test(serviceType)) return 'Request';
  return undefined;
}

export interface ClassifiedIssue {
  name: string;
  source?: string;
  ticketCategory?: string;
  area?: string;
  subArea?: string;
  severity?: string;
  /** The workbook's Summary and Sub-Summary, and how the issue is routed: what a guide's ticket is assigned by (BRSD ASG-01). */
  summary?: string;
  subSummary?: string;
  routing?: 'onshore-offshore' | 'collections' | 'number-management' | 'outlet';
}

/** A workbook value that says something ("N/A" and "#N/A" are its marks for nothing applying). */
export const present = (v: string | undefined): string | undefined => (v === undefined || /^#?N\/A$/i.test(v.trim()) ? undefined : v);

const uniq = (xs: (string | undefined)[]): string[] => [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b));

/** The values the Source, TT Category, Area and Sub Area pick-lists offer: the ones the categorization workbook uses. Sub Area is the sub-areas that go with the chosen Area. */
export function classificationOptions(issues: ClassifiedIssue[], area: string | undefined) {
  const x = CLASSIFICATION_LIST_EXTRAS;
  const merge = (workbook: string[], extra: string[]) => [...new Set([...workbook, ...extra])];
  const areaExtras = (a: string) => Object.entries(x.areaTree).filter(([k]) => k.toLowerCase() === a.toLowerCase()).flatMap(([, v]) => v);
  return {
    sources: merge(uniq(issues.map((i) => present(i.source))), x.sources),
    ttCategories: merge(uniq(issues.map((i) => present(i.ticketCategory))), x.ttCategories),
    severities: merge(uniq(issues.map((i) => present(i.severity))), x.severities),
    areas: merge(uniq(issues.map((i) => present(i.area))), Object.keys(x.areaTree)),
    subAreas: area ? merge(uniq(issues.filter((i) => present(i.area) === area).map((i) => present(i.subArea))), areaExtras(area)) : [],
  };
}

/** The severity every issue in an Area and Sub Area carries, when they all agree; otherwise nothing (unknown stays unknown). */
export function severityOfArea(issues: ClassifiedIssue[], area: string | undefined, subArea: string | undefined): string | undefined {
  const sev = uniq(issues.filter((i) => present(i.area) === area && present(i.subArea) === subArea).map((i) => present(i.severity)));
  return sev.length === 1 ? sev[0] : undefined;
}

/**
 * CRE-08: severity from the severity matrix, which the workbook holds per issue (with its Area and Sub Area). Unchanged Area / Sub Area: the issue's own
 * severity. Changed by the agent: the severity every issue in that Area and Sub Area carries, when they all agree; otherwise nothing is derived (unknown stays unknown).
 */
export function severityFor(issues: ClassifiedIssue[], issue: ClassifiedIssue, area: string | undefined, subArea: string | undefined): string | undefined {
  if (area === present(issue.area) && subArea === present(issue.subArea)) return present(issue.severity);
  return severityOfArea(issues, area, subArea);
}

export interface AttachmentMeta {
  name: string;
  size: number;
  uploadedAt: string;
  /** The scan result recorded when the file was taken in. The prototype has no scanner: every file is recorded as passed. */
  scan?: 'Passed';
}

/** ATT-01.2: any number of files and any type are accepted; the same file name and size picked twice is kept once. */
export const addAttachments = (current: AttachmentMeta[], files: { name: string; size: number }[], now = new Date().toISOString()): AttachmentMeta[] => {
  const out = [...current];
  for (const f of files) if (!out.some((a) => a.name === f.name && a.size === f.size)) out.push({ name: f.name, size: f.size, uploadedAt: now, scan: 'Passed' });
  return out;
};

// ---- CPE Details (additional information) ----

export interface CpeRecord {
  id: string;
  serialNumber?: string;
  cpeModel?: string;
  macAddress?: string;
  salesOrderId?: string | null;
  status?: string;
}

/**
 * The customer's CPE: the devices whose sales order is the order of an installed asset on one of the customer's own accounts (accounts.json is the owner of record).
 * A device with no sales order, or an order that is not the customer's, is not theirs - nothing is guessed from the model or the status.
 */
export function cpeForCustomer(customerId: string, accounts: { accountId: string; customerId?: string }[], assets: { accountId?: string | null; orderNumber?: string | null }[], cpes: CpeRecord[]): CpeRecord[] {
  const mine = new Set(accounts.filter((a) => a.customerId === customerId).map((a) => a.accountId));
  const orders = new Set(assets.filter((a) => a.accountId && mine.has(a.accountId) && a.orderNumber).map((a) => a.orderNumber as string));
  return cpes.filter((c) => !!c.salesOrderId && orders.has(c.salesOrderId));
}

// ---- Issue-specific fields (public/config/ticket-issue-fields.json) ----

export interface IssueFieldDef {
  key: string;
  label: string;
  /** text, a drop-down, or a value the app fills in and the agent cannot change. */
  type: 'text' | 'select' | 'auto';
  required?: boolean;
  options?: string[];
  /** How a `select` is drawn: the default drop-down, or one card per option (a short list of slots). */
  display?: 'cards';
  /** A drop-down whose list is another data set rather than written here. */
  optionsFrom?: 'qatar-areas';
  multiline?: boolean;
  helper?: string;
  /** Where the field applies (see VisibilityRule); absent: on every ticket that shows its group. */
  showFor?: VisibilityRule['showFor'];
  hideFor?: VisibilityRule['hideFor'];
}
export interface IssueFieldGroup {
  title: string;
  fields: IssueFieldDef[];
  showFor?: VisibilityRule['showFor'];
  hideFor?: VisibilityRule['hideFor'];
}
export interface IssueFieldsConfig {
  common: IssueFieldGroup;
  templates: Record<string, IssueFieldGroup>;
  comments: IssueFieldDef;
}

/** The groups a ticket for this Query Issue shows, in order: the common group, the issue's own template when it has one, then the Actual Issue (the config's `comments` field). */
export function issueFieldGroups(cfg: IssueFieldsConfig | undefined, issueName: string, context?: VisibilityContext): IssueFieldGroup[] {
  if (!cfg) return [];
  const template = cfg.templates[issueName];
  const all = [cfg.common, ...(template ? [template] : []), { title: 'Actual Issue', fields: [cfg.comments] }];
  if (!context) return all;
  // Only the groups and fields that apply to this query; a group left with no field is not shown.
  return all.filter((g) => isVisibleFor(g, context)).map((g) => ({ ...g, fields: g.fields.filter((f) => isVisibleFor(f, context)) })).filter((g) => g.fields.length > 0);
}

/** The labels of the mandatory fields still empty (a field the app fills in is never the agent's to complete). */
export function missingIssueFields(groups: IssueFieldGroup[], values: Record<string, string>): string[] {
  return groups.flatMap((g) => g.fields).filter((f) => f.required && f.type !== 'auto' && !(values[f.key] ?? '').trim()).map((f) => f.label);
}

export interface IssueFieldEntry {
  group: string;
  label: string;
  value: string;
}
/** What the ticket stores: every field of every group, in order, with what was entered (empty when nothing was). */
export const issueFieldEntries = (groups: IssueFieldGroup[], values: Record<string, string>): IssueFieldEntry[] =>
  groups.flatMap((g) => g.fields.map((f) => ({ group: g.title, label: f.label, value: (values[f.key] ?? '').trim() })));
