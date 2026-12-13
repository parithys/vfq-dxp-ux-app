// Pure rules behind the Tickets Dashboard (BRSD TT-001-VEW-06, TT-001-SLA-01, TT-001-ASG-03). No React, no I/O, so each rule is testable.
// Nothing here defines a new business rule: SLA position is BR-349's (ruleEngine), "closed" is the shared lifecycle definition (statusTone), and priority
// order is the Priority LOV (PRIORITY_OPTIONS). What the BRSD leaves open is listed in the implementation report, not guessed at here.
import { evaluateRule } from '../../engines/ruleEngine';
import { isClosedTicket, isSlaStopped } from '../../lib/statusTone';
import { PRIORITY_OPTIONS } from '../../data/reference/ticketReferenceData';

export interface DashboardTicket {
  ticketId: string;
  status: string;
  category: string;
  queue: string;
  priority: string;
  createdAt?: string;
  createdBy?: string;
  assignedTo?: string | null;
  slaDueAt?: string;
  activities?: { open: boolean }[];
  approvalDecision?: string | null;
}

export type SlaRag = 'Red' | 'Amber' | 'Green';

/** The ticket's SLA RAG from BR-349, or undefined when there is no SLA to show (no target, or the clock has stopped). */
export function slaRagOf(t: Pick<DashboardTicket, 'slaDueAt' | 'status'>): SlaRag | undefined {
  if (!t.slaDueAt || isSlaStopped(t.status)) return undefined;
  const rule = evaluateRule('BR-349', { slaDueAt: t.slaDueAt, status: t.status });
  if (!rule.pass) return 'Red';
  return rule.message?.includes('Amber') ? 'Amber' : 'Green';
}

/** Time to the SLA target ("5h 12m left") or past it ("Overdue 2d 3h"); undefined with no SLA to show. */
export function slaRemainingText(t: Pick<DashboardTicket, 'slaDueAt' | 'status'>, now = Date.now()): string | undefined {
  if (!t.slaDueAt || isSlaStopped(t.status)) return undefined;
  const ms = new Date(t.slaDueAt).getTime() - now;
  if (Number.isNaN(ms)) return undefined;
  const mins = Math.floor(Math.abs(ms) / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  const span = d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
  return ms < 0 ? `Overdue ${span}` : `${span} left`;
}

/**
 * Whether a ticket can be moved to this queue: the single-ticket Reassign Queue's own conditions (not Closed, Cancelled or waiting on an approval decision),
 * and it must not already be in that queue.
 */
export const canReassignTo = (t: Pick<DashboardTicket, 'status' | 'queue'>, queue: string): boolean => !isSlaStopped(t.status) && t.status !== 'Pending Approval' && t.queue !== queue;

/** The four headline cards of the dashboard, each a list of tickets: a card's count is the number of tickets `matchesIndicator` accepts for it. */
export type IndicatorKey = 'open' | 'escalated' | 'atRisk' | 'returned';

export function matchesIndicator(t: DashboardTicket, key: IndicatorKey, agent: string): boolean {
  // Returned: an approver sent the ticket back (it stays Pending Approval) - the ticket is waiting for the customer's response.
  if (key === 'returned') return t.status === 'Pending Approval' && t.approvalDecision === 'Returned';
  if (t.assignedTo !== agent) return false;
  if (key === 'escalated') return t.status === 'Escalate';
  if (isClosedTicket(t.status)) return false;
  return key === 'open' || slaRagOf(t) === 'Amber' || slaRagOf(t) === 'Red';
}

export interface AgentIndicators {
  /** Assigned to the agent and not yet Solved / Completed / Closed / Cancelled. */
  open: number;
  /** Assigned to the agent with status Escalate. */
  escalated: number;
  /** Open and assigned to the agent, with SLA RAG Amber or Red (about to breach, or breached). */
  atRisk: number;
  /** Open and assigned to the agent, with at least one open activity (the ticket's own follow-up items). */
  followUp: number;
}

export function agentIndicators(tickets: DashboardTicket[], agent: string): AgentIndicators {
  const mine = tickets.filter((t) => t.assignedTo === agent);
  const open = mine.filter((t) => !isClosedTicket(t.status));
  return {
    open: open.length,
    escalated: mine.filter((t) => t.status === 'Escalate').length,
    atRisk: open.filter((t) => slaRagOf(t) === 'Amber' || slaRagOf(t) === 'Red').length,
    followUp: open.filter((t) => (t.activities ?? []).some((a) => a.open)).length,
  };
}

const priorityRank = (p: string): number => {
  const i = (PRIORITY_OPTIONS as readonly string[]).indexOf(p);
  return i < 0 ? PRIORITY_OPTIONS.length : i; // an unknown priority is last, never first
};

/** Whether "Assign Next Ticket to Me" may take this ticket: unassigned and not Closed / Cancelled (the same test as the existing assign-to-me). */
export const isAssignable = (t: DashboardTicket): boolean => !t.assignedTo && !isSlaStopped(t.status);

/**
 * The ticket "Assign Next Ticket to Me" gives the agent: the highest priority (1-ASAP first) among the assignable tickets handed in. Ties go to the
 * ticket created first so the pick is stable. The BRSD's priority matrix is configurable and not enumerated; the Priority LOV is the only ordering
 * the application has, so that is the order used.
 */
export function nextTicketFor(tickets: DashboardTicket[]): DashboardTicket | undefined {
  return tickets
    .filter(isAssignable)
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority) || String(a.createdAt ?? '').localeCompare(String(b.createdAt ?? '')) || a.ticketId.localeCompare(b.ticketId))[0];
}

export interface Workload {
  byQueue: { name: string; open: number }[];
  byCategory: { name: string; open: number }[];
}

/** Open tickets per queue and per ticket category (the "queue workload and issue trend by category" view), biggest first. */
export function workloadOf(tickets: DashboardTicket[]): Workload {
  const open = tickets.filter((t) => !isClosedTicket(t.status));
  const count = (key: (t: DashboardTicket) => string) => {
    const m = new Map<string, number>();
    for (const t of open) m.set(key(t), (m.get(key(t)) ?? 0) + 1);
    return [...m].map(([name, n]) => ({ name, open: n })).sort((a, b) => b.open - a.open || a.name.localeCompare(b.name));
  };
  return { byQueue: count((t) => t.queue), byCategory: count((t) => t.category) };
}

// ---- Productivity, management view and repeat counts (BRSD TT-001-VEW-06.5, VEW-07.1/07.2/07.5, VEW-08.5/08.6) ----

export type Period = 'day' | 'week' | 'month' | 'quarter' | 'year';
export const PERIODS: { key: Period; label: string }[] = [
  { key: 'day', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
  { key: 'quarter', label: 'This Quarter' },
  { key: 'year', label: 'This Year' },
];

/** Start of the current calendar period (local time). The week starts on Monday; the BRSD does not say, so this is the stated convention. */
export function periodStart(period: Period, now = new Date()): number {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === 'week') d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  else if (period === 'month') d.setDate(1);
  else if (period === 'quarter') d.setMonth(Math.floor(d.getMonth() / 3) * 3, 1);
  else if (period === 'year') d.setMonth(0, 1);
  return d.getTime();
}

const inPeriod = (iso: string | null | undefined, period: Period, now: Date): boolean => {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return !Number.isNaN(t) && t >= periodStart(period, now) && t <= now.getTime();
};

/** Tickets the agent closed (status Closed, closedAt inside the period), per period. Average handling time is not computed: the BRSD gives no formula. */
export function closedByPeriod(tickets: (DashboardTicket & { closedAt?: string | null })[], agent: string, now = new Date()): Record<Period, number> {
  const mine = tickets.filter((t) => t.assignedTo === agent && t.status === 'Closed');
  return Object.fromEntries(PERIODS.map((p) => [p.key, mine.filter((t) => inPeriod(t.closedAt, p.key, now)).length])) as Record<Period, number>;
}

/** Tickets created in the current day / week / month (trend counts for the management view). */
export function createdByPeriod(tickets: DashboardTicket[], now = new Date()): Record<'day' | 'week' | 'month', number> {
  const n = (p: Period) => tickets.filter((t) => inPeriod(t.createdAt, p, now)).length;
  return { day: n('day'), week: n('week'), month: n('month') };
}

export interface ManagementCounts {
  newlyOpened: number;
  inProgress: number;
  waitingForClosure: number;
  closed: number;
  atRisk: number;
  breached: number;
}

/**
 * The management overall view (VEW-07.1) from the ticket statuses: Not Solved = newly opened; Assigned / Escalate / Pending Approval = in progress;
 * Solved / Completed = waiting for closure (the closing step is still to do, see statusTone); Closed. Cancelled tickets are in none of them. At risk
 * and breached are BR-349's Amber and Red. The BRSD names the six groups without mapping them to statuses, so this mapping is the stated reading.
 */
export function managementCounts(tickets: DashboardTicket[]): ManagementCounts {
  const n = (statuses: string[]) => tickets.filter((t) => statuses.includes(t.status)).length;
  return {
    newlyOpened: n(['Not Solved']),
    inProgress: n(['Assigned', 'Escalate', 'Pending Approval']),
    waitingForClosure: n(['Solved', 'Completed']),
    closed: n(['Closed']),
    atRisk: tickets.filter((t) => slaRagOf(t) === 'Amber').length,
    breached: tickets.filter((t) => slaRagOf(t) === 'Red').length,
  };
}

/** Open tickets per assignee (VEW-07.2), biggest first; unassigned tickets are listed under no name so they are not mistaken for an agent. */
export function workloadByAgent(tickets: DashboardTicket[]): { agent: string; open: number }[] {
  const m = new Map<string, number>();
  for (const t of tickets) if (t.assignedTo && !isClosedTicket(t.status)) m.set(t.assignedTo, (m.get(t.assignedTo) ?? 0) + 1);
  return [...m].map(([agent, open]) => ({ agent, open })).sort((a, b) => b.open - a.open || a.agent.localeCompare(b.agent));
}

/** Values ranked by how many tickets carry them (VEW-08.5 top issues, commonly used resolutions); blanks are left out, not counted as a value. */
export function rankBy<T>(tickets: T[], value: (t: T) => string | null | undefined, limit = 5): { name: string; count: number }[] {
  const m = new Map<string, number>();
  for (const t of tickets) {
    const v = value(t);
    if (v) m.set(v, (m.get(v) ?? 0) + 1);
  }
  return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, limit);
}

export const REPEAT_WINDOW_DAYS = 90;

/** How many times the same customer raised the same issue in the window ending at this ticket's creation, counting this ticket (VEW-08.6). Undefined without an issue. */
export function repeatCount(t: DashboardTicket & { customerId: string; actualIssue?: string }, all: (DashboardTicket & { customerId: string; actualIssue?: string })[], days = REPEAT_WINDOW_DAYS): number | undefined {
  if (!t.actualIssue || !t.createdAt) return undefined;
  const end = new Date(t.createdAt).getTime();
  const start = end - days * 86400000;
  return all.filter((o) => o.customerId === t.customerId && o.actualIssue === t.actualIssue && o.createdAt && new Date(o.createdAt).getTime() >= start && new Date(o.createdAt).getTime() <= end).length;
}

/** A text search starts at three characters (as the "How can we help today?" search does): one or two give a list too broad to mean anything. */
export const MIN_TICKET_SEARCH = 3;

/** The criteria an agent can apply on the All Tickets view: a search, the dates, and the ticket filters. Dates are ISO (YYYY-MM-DD), blank when not set. */
export interface TicketCriteria {
  search?: string;
  from?: string;
  to?: string;
  status?: string;
  priority?: string;
  category?: string;
  sla?: string;
  assignee?: string;
  indicator?: string;
  /** Every other filter (assignee, queue, ticket type, source, area ...): any one set counts. */
  more?: Record<string, string>;
}

/** Whether the agent has explicitly searched or applied a filter: the All Tickets view lists nothing until they have (a search needs three characters; spaces are not a search). */
export const hasCriteria = (c: TicketCriteria): boolean =>
  !!((c.search?.trim().length ?? 0) >= MIN_TICKET_SEARCH || c.from || c.to || c.status || c.priority || c.category || c.sla || c.assignee || c.indicator || Object.values(c.more ?? {}).some(Boolean));

/** The value of the Assignee filter that means "no one is assigned". */
export const UNASSIGNED = '__unassigned__';

/** The distinct values a field holds across the tickets, sorted, as filter options (a value shown on one line; the stored value is what is matched). */
export function optionsOf<T>(tickets: T[], pick: (t: T) => string | null | undefined): { value: string; label: string }[] {
  return [...new Set(tickets.map(pick).filter((v): v is string => !!v?.trim()))].sort((a, b) => a.localeCompare(b)).map((value) => ({ value, label: value.replace(/\s*\n\s*/g, ' / ') }));
}

/** What the page remembers of the agent's view while they open a ticket and come back. Anything missing or of the wrong shape falls back to the empty view. */
export interface TicketView {
  tab: string;
  search: string;
  status: string;
  priority: string;
  category: string;
  sla: string;
  from: string;
  to: string;
  more: Record<string, string>;
}
export const EMPTY_VIEW: TicketView = { tab: 'all', search: '', status: '', priority: '', category: '', sla: '', from: '', to: '', more: {} };
export const TICKET_VIEW_KEY = 'vfq-tickets-dashboard-view';
export function parseTicketView(raw: string | null | undefined, tabs: string[]): TicketView {
  try {
    const v = JSON.parse(raw ?? 'null') as Partial<Record<keyof TicketView, unknown>> | null;
    if (!v || typeof v !== 'object') return EMPTY_VIEW;
    const str = (x: unknown): string => (typeof x === 'string' ? x : '');
    const more: Record<string, string> = {};
    if (v.more && typeof v.more === 'object') for (const [k, x] of Object.entries(v.more as Record<string, unknown>)) if (typeof x === 'string' && x) more[k] = x;
    return { tab: tabs.includes(str(v.tab)) ? str(v.tab) : EMPTY_VIEW.tab, search: str(v.search), status: str(v.status), priority: str(v.priority), category: str(v.category), sla: str(v.sla), from: str(v.from), to: str(v.to), more };
  } catch {
    return EMPTY_VIEW;
  }
}

/** Whether a ticket was created within the range (both ends inclusive, either may be open), by the date its createdAt states. */
export function createdWithin(createdAt: string | undefined, from?: string, to?: string): boolean {
  if (!from && !to) return true;
  const day = (createdAt ?? '').slice(0, 10);
  if (!/^\d{4}-\d\d-\d\d$/.test(day)) return false;
  return (!from || day >= from) && (!to || day <= to);
}

/** How the Date filter reads its entry: a day, a month, a year, or a custom from-to range. */
export type DateView = 'daily' | 'monthly' | 'yearly' | 'custom';
export const DATE_VIEWS: { value: DateView; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'custom', label: 'Custom Date Range' },
];

/** The Date filter's entry: the view, and what each view asks for (a day, a month "YYYY-MM", a year "YYYY", or a from and to). Switching view keeps the others' entries. */
export interface DatePeriod {
  view: DateView;
  day: string;
  month: string;
  year: string;
  from: string;
  to: string;
}
export const EMPTY_PERIOD: DatePeriod = { view: 'monthly', day: '', month: '', year: '', from: '', to: '' };

const isoOf = (d: Date): string => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
const validDay = (v: string): boolean => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime()) && isoOf(new Date(`${v}T00:00:00Z`)) === v;

/** The created-date range (ISO, both ends inclusive) the entry makes; an empty entry (or an invalid one) makes no range. */
export function periodRange(p: DatePeriod): { from: string; to: string } {
  if (p.view === 'daily') return validDay(p.day) ? { from: p.day, to: p.day } : { from: '', to: '' };
  if (p.view === 'monthly') {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.month)) return { from: '', to: '' };
    const d = new Date(`${p.month}-01T00:00:00Z`);
    return { from: `${p.month}-01`, to: isoOf(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0))) };
  }
  if (p.view === 'yearly') return /^\d{4}$/.test(p.year) ? { from: `${p.year}-01-01`, to: `${p.year}-12-31` } : { from: '', to: '' };
  return { from: validDay(p.from) ? p.from : '', to: validDay(p.to) ? p.to : '' };
}

/** The entry a remembered range came from: one day is Daily, a whole month Monthly, a whole year Yearly, anything else a custom range. */
export function periodOfRange(from: string, to: string): DatePeriod {
  if (!from && !to) return EMPTY_PERIOD;
  const candidates: DatePeriod[] = [
    { ...EMPTY_PERIOD, view: 'daily', day: from },
    { ...EMPTY_PERIOD, view: 'monthly', month: from.slice(0, 7) },
    { ...EMPTY_PERIOD, view: 'yearly', year: from.slice(0, 4) },
  ];
  return candidates.find((c) => periodRange(c).from === from && periodRange(c).to === to) ?? { ...EMPTY_PERIOD, view: 'custom', from, to };
}

const digitsOf = (v: string): string => v.replace(/\D/g, '');

/**
 * Whether a typed search is an MSISDN search that matches one of the ticket's numbers: the typed value holds at least six digits and its digits are found in a number the ticket
 * names (so "55512001", "+974 5551 2001" and "97455512001" all find the same ticket). A service id such as SVC-30011 is compared as typed, as it has no digits-only form.
 */
export function matchesTicketNumber(numbers: string[], typed: string): boolean {
  const q = typed.trim();
  if (!q) return false;
  const d = digitsOf(q);
  const isId = /[a-z]/i.test(q);
  return numbers.some((n) => (d.length >= MIN_MSISDN_DIGITS && digitsOf(n).includes(d)) || (isId && n.toLowerCase().includes(q.toLowerCase())));
}

/**
 * Whether a typed search matches a ticket's identifiers: its ticket #, customer ID, account numbers and QID. An identifier matches from its start (typing "TT-4000" or "28710" finds
 * it) and never from the middle, so a ticket number such as 40001 does not find a customer whose QID merely contains it. Letters and digits are compared as typed, ignoring case.
 */
export function matchesIdentifier(identifiers: (string | null | undefined)[], typed: string): boolean {
  const q = typed.trim().toLowerCase();
  if (!q) return false;
  return identifiers.some((id) => !!id && id.toLowerCase().startsWith(q));
}

/** A typed value is read as part of an MSISDN only when it holds enough digits to be one: six or more (a real number has eight after +974). */
export const MIN_MSISDN_DIGITS = 6;

/**
 * The team that escalated a ticket: the team recorded on its latest escalation, else (an escalation made before teams were recorded) the queue the ticket is in now.
 * A ticket that was never escalated has none.
 */
export function escalatedByTeam(t: { queue?: string; escalations?: { team?: string }[] }): string | undefined {
  const last = t.escalations?.[t.escalations.length - 1];
  return last ? (last.team ?? t.queue) : undefined;
}

/** The ticket queues an agent belongs to (public/config/ticket-queue-membership.json); none when the agent is not listed. */
export const queuesOfAgent = (config: { byUserId?: Record<string, string[]> } | undefined, userId: string | undefined): string[] => (userId ? (config?.byUserId?.[userId] ?? []) : []);

/** Whether a ticket is in one of the agent's queues, whether or not it is assigned to a person (My Queues). */
export const inAgentQueues = (ticket: { queue?: string }, queues: string[]): boolean => !!ticket.queue && queues.includes(ticket.queue);

// ---- The Tickets dashboard table's cells ----

/** How long the ticket has been open: "HH:MM" under a day ("01:38"), else days and hours ("4d 6h"). Blank without a creation time. */
export function ticketAge(createdAt: string | undefined, now: number): string {
  const ms = createdAt ? now - Date.parse(createdAt) : NaN;
  if (!Number.isFinite(ms) || ms < 0) return '';
  const mins = Math.floor(ms / 60000);
  if (mins < 1440) return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  return `${Math.floor(mins / 1440)}d ${Math.floor((mins % 1440) / 60)}h`;
}

/** The TNPS survey result: the score and its class ("9 · Promoter", "4 · Detractor", "8 · Passive"), or "Not received". */
export function tnpsLabel(score: number | null | undefined): string {
  if (score === null || score === undefined) return 'Not received';
  return `${score} · ${tnpsClass(score)}`;
}

/** The last thing that happened on the ticket: its latest activity's time (HH:MM) and text; nothing invented, so a ticket with no activity has none. */
export function lastAction(t: { activities?: { description: string; createdAt: string }[] }): { time: string; text: string } | undefined {
  const last = [...(t.activities ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).pop();
  return last ? { time: /T(\d\d:\d\d)/.exec(last.createdAt)?.[1] ?? '', text: last.description } : undefined;
}

/** The TNPS class of a score, which colours its badge: 9-10 Promoter, 7-8 Passive, 0-6 Detractor; undefined when no score was received. */
export const tnpsClass = (score: number | null | undefined): 'Promoter' | 'Passive' | 'Detractor' | undefined => (score === null || score === undefined ? undefined : score >= 9 ? 'Promoter' : score >= 7 ? 'Passive' : 'Detractor');

/** The ticket's follow-up: the time of its next scheduled callback (one still Scheduled, soonest first), or undefined when none is scheduled. */
export function nextCallback(t: { activities?: { callback?: { at: string; status: string } }[] }): string | undefined {
  return (t.activities ?? []).map((a) => a.callback).filter((c): c is { at: string; status: string } => !!c && c.status === 'Scheduled').map((c) => c.at).sort()[0];
}

/** How recently the line was activated: "NEW · Day 4" for the first week, "Day 28" after. Blank when unknown. */
export const activationLabel = (days: number | null | undefined): string => (days === null || days === undefined ? '' : days <= 7 ? `NEW · Day ${days}` : `Day ${days}`);

/** The business unit a segment belongs to: Enterprise is EBU, the consumer segments are CBU; any other segment (Royal, Safwa...) is shown as it is. */
const unitOf = (segment?: string | null): string | undefined => (!segment ? undefined : /^Enterprise/.test(segment) ? 'EBU' : /^Consumer/.test(segment) ? 'CBU' : segment);

/** The customer's segment as the table shows it: "CBU · Qatari" or "EBU · Large" (business unit, then the sub-type, else the nationality), whichever the records hold. */
export const segmentLabel = (segment?: string | null, nationality?: string | null, subType?: string | null): string => [unitOf(segment), subType || nationality].filter(Boolean).join(' · ');

// ---- The SLA cell: SLA duration, issue age, time remaining or exceeded ----

/** A duration as "2d 4h" (days and hours), "5h 12m" under a day, "35m" under an hour, "0m" for nothing. */
export function durationLabel(ms: number): string {
  const mins = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  return `${m}m`;
}

export interface SlaCell {
  /** The SLA the ticket was given to resolve it, from its target (24h reads "1d"). Blank when it has none. */
  duration: string;
  /** Time since the ticket was created (until it was closed, once it is). */
  age: string;
  /** Time left before the deadline, or how far past it the ticket is; undefined when no SLA clock runs (no deadline, or Closed / Cancelled). */
  remaining?: { label: 'Left' | 'Exceeded'; value: string };
  /** How urgent: breached (past the deadline), at risk (the rule's Amber), on track, or none. */
  tone: 'breached' | 'at-risk' | 'on-track' | 'none';
}

/** The three SLA figures of a ticket, calculated from its own times at `now`. */
export function slaCell(t: { createdAt?: string; closedAt?: string | null; slaDueAt?: string; slaTargetHours?: number; status: string }, now: number): SlaCell {
  const created = t.createdAt ? Date.parse(t.createdAt) : NaN;
  const due = t.slaDueAt ? Date.parse(t.slaDueAt) : NaN;
  const closedAt = t.closedAt ? Date.parse(t.closedAt) : NaN;
  const stopped = t.status === 'Closed' || t.status === 'Cancelled';
  const target = t.slaTargetHours ? t.slaTargetHours * 3600000 : Number.isFinite(created) && Number.isFinite(due) ? due - created : NaN;
  const end = stopped && Number.isFinite(closedAt) ? closedAt : now;
  const age = Number.isFinite(created) && end >= created ? durationLabel(end - created) : '';
  const duration = Number.isFinite(target) && target > 0 ? durationLabel(target) : '';
  if (stopped || !Number.isFinite(due)) return { duration, age, tone: 'none' };
  const left = due - now;
  const rag = slaRagOf({ slaDueAt: t.slaDueAt, status: t.status });
  const breached = left < 0;
  return { duration, age, remaining: { label: breached ? 'Exceeded' : 'Left', value: durationLabel(Math.abs(left)) }, tone: breached ? 'breached' : rag === 'Amber' ? 'at-risk' : 'on-track' };
}


/** The operations status of a ticket, as the summary cards group them. Prototype mapping from the ticket's own fields (the app's status list has no such values): closed tickets are Closed; a ticket waiting on a callback is Callback; otherwise a Not Solved one is Submitted; the rest go by who it waits on: GNOC / TSSI Re-assigned Network, Field Re-assigned Field, OSN Handover, anyone else In Progress. */
export type OpsStatus = 'Submitted' | 'In Progress' | 'Callback' | 'Re-Assigned Network' | 'Re-Assigned Field' | 'Handover' | 'Closed';
export function opsStatusOf(t: { status: string; pendingWith?: string | null }): OpsStatus {
  if (isClosedTicket(t.status)) return 'Closed';
  if (t.pendingWith === 'Callback') return 'Callback';
  if (t.status === 'Not Solved') return 'Submitted';
  if (t.pendingWith === 'GNOC' || t.pendingWith === 'TSSI') return 'Re-Assigned Network';
  if (t.pendingWith === 'Field') return 'Re-Assigned Field';
  if (t.pendingWith === 'OSN') return 'Handover';
  return 'In Progress';
}

export type CardTone = 'red' | 'green' | 'amber' | 'blue' | 'violet';
export interface SummaryCard {
  key: string;
  label: string;
  value: string;
  sub: string;
  tone: CardTone;
  /** The figure is a verdict, not a count: set large and in the verdict's colour. */
  verdict?: boolean;
}

/** The target for the share of tickets with a field team. */
export const FIELD_TARGET_PCT = 40;
const pct = (n: number, of: number): string => `${of === 0 ? '0.0' : ((n / of) * 100).toFixed(1)}%`;
const FIELD_TEAMS = new Set(['Field', 'OSN']);
const TECH_TEAMS = new Set(['FST Onshore', 'FST Offshore', 'GNOC', 'TSSI']);

type CardTicket = { status: string; pendingWith?: string | null; fieldVendor?: string | null; reopenCount?: number; createdAt?: string; closedAt?: string | null; slaDueAt?: string; activities?: { description: string; createdAt: string; callback?: { at: string; status: string } }[] };

/** The two rows of summary cards, counted from the tickets given (the ones the table lists): seven by operations status, then seven totals and shares. */
export function summaryCards(tickets: CardTicket[], now: number): SummaryCard[][] {
  const by = (s: OpsStatus) => tickets.filter((t) => opsStatusOf(t) === s);
  const atRisk = (t: CardTicket) => ['Red', 'Amber'].includes(slaRagOf({ slaDueAt: t.slaDueAt, status: t.status }) ?? '');
  const said = (list: CardTicket[], word: string) => list.filter((t) => (lastAction(t)?.text ?? '').includes(word)).length;
  const submitted = by('Submitted');
  const progress = by('In Progress');
  const callbacks = by('Callback');
  const network = by('Re-Assigned Network');
  const field = by('Re-Assigned Field');
  const handover = by('Handover');
  const reopened = tickets.filter((t) => (t.reopenCount ?? 0) > 0);
  const nextAt = callbacks.map((t) => nextCallback(t)).filter((x): x is string => !!x).sort()[0];
  const dueNow = progress.filter((t) => { const at = nextCallback(t); return !!at && Date.parse(at) <= now; }).length;
  const closed = tickets.filter((t) => isClosedTicket(t.status));
  const onCall = closed.filter((t) => !t.fieldVendor).length;
  const fieldAssigned = tickets.filter((t) => FIELD_TEAMS.has(t.pendingWith ?? '') || !!t.fieldVendor).length;
  const techAssigned = tickets.filter((t) => TECH_TEAMS.has(t.pendingWith ?? '')).length;
  const within24 = closed.filter((t) => t.createdAt && t.closedAt && Date.parse(t.closedAt) - Date.parse(t.createdAt) <= 24 * 3600000).length;
  const fieldShare = tickets.length === 0 ? 0 : (fieldAssigned / tickets.length) * 100;
  const within = fieldShare <= FIELD_TARGET_PCT;
  return [
    [
      { key: 'submitted', label: 'Submitted', value: String(submitted.length), sub: `${submitted.filter(atRisk).length} breach soon`, tone: 'red' },
      { key: 'progress', label: 'In Progress', value: String(progress.length), sub: `${dueNow} callback due`, tone: 'green' },
      { key: 'callback', label: 'Callback', value: String(callbacks.length), sub: nextAt ? `Next ${new Date(nextAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'None scheduled', tone: 'amber' },
      { key: 'network', label: 'Re-Assigned Network', value: String(network.length), sub: `${said(network, 'OWOI')} with OWOI ref`, tone: 'amber' },
      { key: 'field', label: 'Re-Assigned Field', value: String(field.length), sub: `${said(field, 'Visit booked')} visit booked`, tone: 'blue' },
      { key: 'handover', label: 'Handover', value: String(handover.length), sub: `${handover.filter((t) => !!t.fieldVendor).length} with a vendor`, tone: 'violet' },
      { key: 'reopened', label: 'Reopened Tickets', value: String(reopened.length), sub: `${reopened.length} of ${tickets.length} tickets`, tone: 'amber' },
    ],
    [
      { key: 'total', label: 'Total Tickets', value: String(tickets.length), sub: 'Tickets received in selected period', tone: 'green' },
      { key: 'closed', label: 'Closed Tickets', value: String(closed.length), sub: 'Closed from selected tickets', tone: 'green' },
      { key: 'onCall', label: 'Closed on Call', value: `${onCall} · ${pct(onCall, closed.length)}`, sub: 'Without field visit · % of closed', tone: 'green' },
      { key: 'fieldAssigned', label: 'Field Assigned', value: `${fieldAssigned} · ${pct(fieldAssigned, tickets.length)}`, sub: 'With a field team · % of total tickets', tone: 'green' },
      { key: 'techAssigned', label: 'Technology Assigned', value: `${techAssigned} · ${pct(techAssigned, tickets.length)}`, sub: '% of total tickets', tone: 'violet' },
      { key: 'within24', label: 'Closed Within 24 Hours', value: `${within24} · ${pct(within24, closed.length)}`, sub: 'From creation to closure · % of closed', tone: 'green' },
      { key: 'fieldKpi', label: `Field KPI ≤${FIELD_TARGET_PCT}%`, value: within ? 'WITHIN TARGET' : 'OVER TARGET', sub: `${fieldShare.toFixed(1)}% vs ${FIELD_TARGET_PCT}% target`, tone: within ? 'green' : 'red', verdict: true },
    ],
  ];
}


/** My Queues lists at most this many tickets. */
export const MY_QUEUES_LIMIT = 10;

/** The tickets My Queues lists: the most urgent MY_QUEUES_LIMIT of those in the agent's queues. Open tickets come before closed ones, then the soonest SLA due time first (no due time last), then by ticket number, so the same tickets show every time. */
export function myQueuesTop<T extends { ticketId: string; status: string; slaDueAt?: string }>(inQueues: T[], limit = MY_QUEUES_LIMIT): T[] {
  const due = (t: T): number => (t.slaDueAt ? Date.parse(t.slaDueAt) : Number.POSITIVE_INFINITY);
  return [...inQueues]
    .sort((a, b) => Number(isClosedTicket(a.status)) - Number(isClosedTicket(b.status)) || due(a) - due(b) || a.ticketId.localeCompare(b.ticketId))
    .slice(0, limit);
}
