// What the Customer Snapshot of a guide shows. The details come from the Auto-Fetch Requirements rule for the guide's Query Type and Service Type, and nothing else: no generic customer, account, activity or limits sections. System Checks sit here once they have started; Recent Tickets appears only for a possible duplicate; Network Details is always there.
import { sameNumber } from '../../workspace/support/createTicketModel';
import type { QueryIssue } from '../../workspace/customer360/queryFlow/queryFlowModel';

export type SnapshotSectionKey = 'details' | 'checks' | 'tickets' | 'network';

const norm = (v: string | undefined) => (v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * The Query Type (the Auto-Fetch workbook's name for a query issue's category) of a guide: the category of the query issue the guide's own Summary and Sub-Summary name (the
 * Trouble Ticket Guide workbook carries both for each guide, and the Ticket Categorization workbook carries them for each query issue). A guide with no Summary, or whose
 * Summary and Sub-Summary name no query issue or issues of different categories, has no Query Type: nothing is guessed from its title or Ticket Type.
 */
export function queryTypeOfGuide(issues: QueryIssue[], guide: { summary: string; subSummary: string }): string | undefined {
  const summary = norm(guide.summary);
  if (!summary) return undefined;
  const categories = new Set(issues.filter((i) => norm(i.summary) === summary && norm(i.subSummary) === norm(guide.subSummary)).map((i) => i.category));
  const only = categories.size === 1 ? [...categories][0] : undefined;
  return only || undefined;
}

/** The numbers a ticket names: its own MSISDNs, else its service details. A ticket that names none belongs to no line (it is not assumed to be the customer's number). */
const ticketNumbers = (t: { msisdns?: string[]; serviceDetails?: { msisdn: string }[] }): string[] =>
  (t.msisdns?.length ? t.msisdns : (t.serviceDetails ?? []).map((s) => s.msisdn)).filter(Boolean);

/**
 * The tickets that may be a duplicate of this issue: those that name the selected MSISDN AND were raised under the same Query Category. With no selected line, or no
 * identified category, nothing can be called a duplicate, so none is returned (unknown stays unknown).
 */
export function possibleDuplicateTickets<T extends { queryCategory?: unknown; msisdns?: string[]; serviceDetails?: { msisdn: string }[] }>(
  tickets: T[],
  msisdn: string | undefined,
  queryCategory: string | undefined,
): T[] {
  if (!msisdn || !queryCategory) return [];
  return tickets.filter((t) => norm(String(t.queryCategory ?? '')) === norm(queryCategory) && ticketNumbers(t).some((n) => sameNumber(n, msisdn)));
}

/**
 * The sections shown, in order: the Relevant Details only once the agent has selected an MSISDN or a Service Type, the System Checks once they have started, the possible
 * duplicates only when there are any, and the network details.
 */
export function snapshotSectionKeys(duplicateCount: number, hasChecks = false, hasSelection = false): SnapshotSectionKey[] {
  return [...(hasSelection ? (['details'] as const) : []), ...(hasChecks ? (['checks'] as const) : []), ...(duplicateCount > 0 ? (['tickets'] as const) : []), 'network'];
}
