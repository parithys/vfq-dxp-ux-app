// Rules behind the Create Ticket page (BRSD #02-#05: TT-001-CRE-03/04/05/06, TT-001-ASC-01). Pure, so each is testable.
// Only what the BRSD states, on the data the app has. The BRSD's "configurable" matrices that the app has no definition of (assignment rules, mandatory
// attachments, which categories allow several MSISDNs) are not guessed here; see the implementation report.
import { REOPEN_WINDOW_DAYS } from '../../data/reference/ticketReferenceData';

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

const IN_FLIGHT_DONE = new Set(['Closed', 'Cancelled']);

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
export function findDuplicates(candidate: CandidateTicket, existing: ExistingTicket[], now = Date.now()): DuplicateResult {
  const matches = existing.filter(
    (t) =>
      t.customerId === candidate.customerId &&
      t.category === candidate.category &&
      (t.area ?? '') === candidate.area &&
      t.status !== 'Cancelled' &&
      (!t.msisdns?.length || candidate.msisdns.length === 0 || t.msisdns.some((m) => candidate.msisdns.some((c) => sameNumber(m, c))))
  );
  const windowMs = REOPEN_WINDOW_DAYS * 86400000;
  return {
    open: matches.filter((t) => !IN_FLIGHT_DONE.has(t.status)),
    reopenable: matches.filter((t) => t.status === 'Closed' && t.closedAt && now - new Date(t.closedAt).getTime() <= windowMs),
  };
}

export interface Line {
  ref: string;
  identifier: string;
  label: string;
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

export interface SubmitInput {
  description: string;
  selectedLines: number;
  availableLines: number;
  /** Routing leaves the queue to the agent ("based on outlet ID / team"). */
  queueRequired: boolean;
  queue: string;
  /** Source, TT Category, Area and Sub Area, as the form holds them. */
  classification: { source?: string; ttCategory?: string; area?: string; subArea?: string };
}

/** CRE-06.2: the ticket can be submitted once every mandatory field is filled. Returns what is missing (empty = ready). */
export function missingFields(i: SubmitInput): string[] {
  const out: string[] = [];
  if (i.availableLines > 0 && i.selectedLines === 0) out.push('Service MSISDN');
  if (!i.classification.source) out.push('Source');
  if (!i.classification.ttCategory) out.push('TT Category');
  if (!i.classification.area) out.push('Area');
  if (!i.classification.subArea) out.push('Sub Area');
  if (!i.description.trim()) out.push('Ticket Description');
  if (i.queueRequired && !i.queue) out.push('Queue');
  return out;
}

/** The draft's storage key (CRE-06.1): one per customer and issue, so a draft for one query never fills another. */
export const draftKey = (customerId: string, issueId: string): string => `vfq-tt-draft:${customerId}:${issueId}`;

// ---- Ticket Type, classification pick-lists and severity (CRE-03.1, CRE-01.6, CRE-04, CRE-08) ----

/** The ticket's Ticket Type (CRE-03.1a: Query / Complaint / Request) read from the Query Service Type. "Any" says neither, so it is left for the agent rather than guessed. */
export function ticketTypeOf(serviceType: string): 'Complaint' | 'Request' | undefined {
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
}

/** A workbook value that says something ("N/A" and "#N/A" are its marks for nothing applying). */
export const present = (v: string | undefined): string | undefined => (v === undefined || /^#?N\/A$/i.test(v.trim()) ? undefined : v);

const uniq = (xs: (string | undefined)[]): string[] => [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b));

/** The values the Source, TT Category, Area and Sub Area pick-lists offer: the ones the categorization workbook uses. Sub Area is the sub-areas that go with the chosen Area. */
export function classificationOptions(issues: ClassifiedIssue[], area: string | undefined) {
  return {
    sources: uniq(issues.map((i) => present(i.source))),
    ttCategories: uniq(issues.map((i) => present(i.ticketCategory))),
    areas: uniq(issues.map((i) => present(i.area))),
    subAreas: area ? uniq(issues.filter((i) => present(i.area) === area).map((i) => present(i.subArea))) : [],
  };
}

/**
 * CRE-08: severity from the severity matrix, which the workbook holds per issue (with its Area and Sub Area). Unchanged Area / Sub Area: the issue's own
 * severity. Changed by the agent: the severity every issue in that Area and Sub Area carries, when they all agree; otherwise nothing is derived (unknown stays unknown).
 */
export function severityFor(issues: ClassifiedIssue[], issue: ClassifiedIssue, area: string | undefined, subArea: string | undefined): string | undefined {
  if (area === present(issue.area) && subArea === present(issue.subArea)) return present(issue.severity);
  const sev = uniq(issues.filter((i) => present(i.area) === area && present(i.subArea) === subArea).map((i) => present(i.severity)));
  return sev.length === 1 ? sev[0] : undefined;
}

export interface AttachmentMeta {
  name: string;
  size: number;
  uploadedAt: string;
}

/** ATT-01.2: any number of files and any type are accepted; the same file name and size picked twice is kept once. */
export const addAttachments = (current: AttachmentMeta[], files: { name: string; size: number }[], now = new Date().toISOString()): AttachmentMeta[] => {
  const out = [...current];
  for (const f of files) if (!out.some((a) => a.name === f.name && a.size === f.size)) out.push({ name: f.name, size: f.size, uploadedAt: now });
  return out;
};
