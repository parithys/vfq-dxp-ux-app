// What the Customer Snapshot of a guide shows. The details come from the Auto-Fetch Requirements rule for the guide's Query Type and Service Type, and nothing else: no generic customer, account, activity or limits sections. Recent Tickets follow the Relevant Details; Network Details comes when the Query Category calls for it.
import { classificationOf } from '../../workspace/customer360/queryFlow/interactionModel';
import { sameNumber } from '../../workspace/support/createTicketModel';
import type { QueryIssue } from '../../workspace/customer360/queryFlow/queryFlowModel';

export type SnapshotSectionKey = 'details' | 'tickets' | 'network';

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

/** The Area of the query issue a guide's Summary and Sub-Summary name, when they name one Area only (same rule as `queryTypeOfGuide`). */
export function queryAreaOfGuide(issues: QueryIssue[], guide: { summary: string; subSummary: string }): string | undefined {
  const summary = norm(guide.summary);
  if (!summary) return undefined;
  const areas = new Set(issues.filter((i) => norm(i.summary) === summary && norm(i.subSummary) === norm(guide.subSummary)).map((i) => i.area).filter((a): a is string => !!a && !!a.trim() && !/^#?N\/A$/i.test(a.trim())));
  return areas.size === 1 ? [...areas][0] : undefined;
}

/** How the query issue a guide's Summary and Sub-Summary name is routed (the categorization workbook's routing), when the issues they name all agree; none otherwise (same rule as `queryTypeOfGuide`). */
export function routingOfGuide(issues: Pick<QueryIssue, 'summary' | 'subSummary' | 'routing'>[], guide: { summary: string; subSummary: string }): QueryIssue['routing'] | undefined {
  const summary = norm(guide.summary);
  if (!summary) return undefined;
  const named = issues.filter((i) => norm(i.summary) === summary && norm(i.subSummary) === norm(guide.subSummary));
  const kinds = new Set(named.map((i) => i.routing ?? ''));
  return named.length > 0 && kinds.size === 1 ? named[0].routing : undefined;
}

/** The Interaction Type (the catalogue's ticket category) of the query issue a guide's Summary and Sub-Summary name, when they name one only (same rule as `queryTypeOfGuide`). */
export function interactionTypeOfGuide(issues: QueryIssue[], guide: { summary: string; subSummary: string }): string | undefined {
  const summary = norm(guide.summary);
  if (!summary) return undefined;
  const types = new Set(issues.filter((i) => norm(i.summary) === summary && norm(i.subSummary) === norm(guide.subSummary)).flatMap((i) => classificationOf(i).interactionType ?? []));
  return types.size === 1 ? [...types][0] : undefined;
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
 * The sections shown, in order: the Relevant Details and the Recent Tickets once the agent has selected an MSISDN or a Service Type, then the network details when the Query
 * Category calls for them. (The System Checks are not part of the snapshot.)
 */
export function snapshotSectionKeys(hasSelection = false, showNetwork = true): SnapshotSectionKey[] {
  return [...(hasSelection ? (['details', 'tickets'] as const) : []), ...(showNetwork ? (['network'] as const) : [])];
}

/** The tickets that name a line: its own MSISDNs, else its service details. A ticket that names no number belongs to no line (it is not assumed to be this one). With no line, none. */
export function ticketsOfLine<T extends { msisdns?: string[]; serviceDetails?: { msisdn: string }[] }>(tickets: T[], msisdn: string | undefined): T[] {
  if (!msisdn) return [];
  return tickets.filter((t) => ticketNumbers(t).some((n) => sameNumber(n, msisdn)));
}

/** How far back the Customer Snapshot's Recent Tickets reach, and how many it lists. */
export const RECENT_TICKET_MONTHS = 6;
export const RECENT_TICKET_LIMIT = 3;

/** The tickets that name a line and were opened in the last six months, newest first (by creation date). A ticket with no readable creation date has no known age and is left out. */
export function recentTicketsOfLine<T extends { createdAt?: unknown; msisdns?: string[]; serviceDetails?: { msisdn: string }[] }>(tickets: T[], msisdn: string | undefined, now: Date): T[] {
  const since = new Date(now);
  since.setMonth(since.getMonth() - RECENT_TICKET_MONTHS);
  const openedAt = (t: T) => (typeof t.createdAt === 'string' ? new Date(t.createdAt).getTime() : NaN);
  return ticketsOfLine(tickets, msisdn)
    .filter((t) => openedAt(t) >= since.getTime())
    .sort((a, b) => openedAt(b) - openedAt(a));
}

/** When a ticket last changed, as far as its own records say: the latest of its opening, assignment, closing and activities. (The ticket records carry no modified date of their own.) */
export function ticketModifiedAt(t: { createdAt?: unknown; assignedAt?: unknown; closedAt?: unknown; activities?: { createdAt?: unknown }[] }): string | undefined {
  const stamps = [t.createdAt, t.assignedAt, t.closedAt, ...(t.activities ?? []).map((a) => a.createdAt)].filter((v): v is string => typeof v === 'string' && v !== '');
  return stamps.reduce<string | undefined>((latest, s) => (!latest || new Date(s).getTime() > new Date(latest).getTime() ? s : latest), undefined);
}

/**
 * Whether the snapshot shows Network Details for a guide's Query Category: only when the category is one of those listed (public/config/snapshot-network-categories.json: Network Related and
 * Service Related). A guide whose category is unknown, or a list not yet loaded, does not show it: the section appears only for a category known to call for it.
 */
export const showsNetworkDetails = (category: string | undefined, categories: string[] | undefined): boolean => !!category && !!categories && categories.includes(category);
