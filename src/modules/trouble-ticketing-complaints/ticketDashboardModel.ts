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
/**
 * What a supervisor's Reassign Queue does to the owner: a ticket stays with its agent until finished, escalated or reassigned by a supervisor, so a
 * reassignment releases it - no owner, and "Assigned" goes back to "Not Solved" (the reverse of Assign to Me). Any other status is kept.
 */
export const releaseOwner = (t: { status: string }): { assignedTo: null; assignedAt: null; status: string } => ({ assignedTo: null, assignedAt: null, status: t.status === 'Assigned' ? 'Not Solved' : t.status });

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

const dayOf = (iso: string | null | undefined): string => {
  const d = (iso ?? '').slice(0, 10);
  return /^\d{4}-\d\d-\d\d$/.test(d) ? d : '';
};

/** When a finished ticket stopped being open, by day: its closedAt, else the last activity (Solved, Completed and Cancelled write one, no timestamp field). */
const endedOn = (t: CarryTicket): string => dayOf(t.closedAt) || (t.activities ?? []).map((a) => dayOf(a.createdAt)).filter(Boolean).sort().at(-1) || dayOf(t.createdAt);

export type CarryTicket = { status: string; createdAt?: string; assignedTo?: string | null; assignedAt?: string | null; closedAt?: string | null; activities?: { createdAt?: string }[] };

/**
 * Whether a ticket belongs to a date range on the Tickets dashboard: created in it, or carried over into it.
 * Carry-over: a ticket assigned to an agent stays in that agent's queue until it is finished (Solved, Completed, Closed, Cancelled - isClosedTicket),
 * so one still open at the end of a day carries into the next day, and every day after, until the day it is finished. It counts in a range when it
 * was owned before the range ended (assignedAt, else createdAt) and had not been finished before the range began. A ticket nobody owns does not carry
 * over: it waits in its team queue and is filed under the day it was raised.
 */
export function inDateRange(t: CarryTicket, from?: string, to?: string): boolean {
  if (createdWithin(t.createdAt, from, to)) return true;
  if (!from || !t.assignedTo) return false;
  const created = dayOf(t.createdAt);
  if (!created || created >= from) return false;
  if (to && (dayOf(t.assignedAt) || created) > to) return false;
  return !isClosedTicket(t.status) || endedOn(t) >= from;
}

/** How the Date filter reads its entry: a day, a month, a year, or a custom from-to range. */
export type DateView = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
export const DATE_VIEWS: { value: DateView; label: string }[] = [
  { value: 'daily', label: 'Day' },
  { value: 'weekly', label: 'Week' },
  { value: 'monthly', label: 'Month' },
  { value: 'yearly', label: 'Year' },
  { value: 'custom', label: 'Custom' },
];

/** The Date filter's entry: the view, and what each view asks for (a day, a month "YYYY-MM", a year "YYYY", or a from and to). Switching view keeps the others' entries. */
export interface DatePeriod {
  view: DateView;
  day: string;
  /** Any day of the week to read (the week runs Sunday to Saturday). */
  weekDay: string;
  month: string;
  year: string;
  from: string;
  to: string;
}
export const EMPTY_PERIOD: DatePeriod = { view: 'monthly', day: '', weekDay: '', month: '', year: '', from: '', to: '' };

const isoOf = (d: Date): string => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
const validDay = (v: string): boolean => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime()) && isoOf(new Date(`${v}T00:00:00Z`)) === v;

/** The created-date range (ISO, both ends inclusive) the entry makes; an empty entry (or an invalid one) makes no range. */
export function periodRange(p: DatePeriod): { from: string; to: string } {
  if (p.view === 'daily') return validDay(p.day) ? { from: p.day, to: p.day } : { from: '', to: '' };
  if (p.view === 'weekly') {
    if (!validDay(p.weekDay)) return { from: '', to: '' };
    const d = new Date(`${p.weekDay}T00:00:00Z`);
    const start = new Date(d.getTime() - d.getUTCDay() * 86400000);
    return { from: isoOf(start), to: isoOf(new Date(start.getTime() + 6 * 86400000)) };
  }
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
    { ...EMPTY_PERIOD, view: 'weekly', weekDay: from },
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
export const businessUnitOf = (segment?: string | null): string | undefined => (!segment ? undefined : /^Enterprise/.test(segment) ? 'EBU' : /^Consumer/.test(segment) ? 'CBU' : segment);

/** The customer's segment as the table shows it: "CBU · Qatari" or "EBU · Large" (business unit, then the sub-type, else the nationality), whichever the records hold. */
export const segmentLabel = (segment?: string | null, nationality?: string | null, subType?: string | null): string => [businessUnitOf(segment), subType || nationality].filter(Boolean).join(' · ');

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

export type CardTone = 'red' | 'green' | 'amber' | 'blue' | 'violet' | 'teal' | 'pink';

/** One of the seven workflow stages of the At a Glance panel. */
export interface GlanceStage {
  key: 'submitted' | 'progress' | 'callback' | 'network' | 'field' | 'handover' | 'reopened';
  label: string;
  value: number;
  /** The line under the figure. */
  sub: string;
  /** The small status pill under it. */
  pill: string;
  /** How many of its open tickets are overdue or due within URGENT_WITHIN_HOURS: the hatched part of its segment. */
  urgent: number;
  /** Its open tickets by age: under 4 hours, 4 to 24 hours, over 24 hours (AGE_BUCKET_HOURS). */
  ages: [number, number, number];
  tone: CardTone;
}

/** One of the five measures along the bottom of the panel. */
export interface GlanceMeasure {
  key: 'closed' | 'fieldResolution' | 'technology' | 'within24';
  label: string;
  /** The figure, and - for the shares - the percentage that follows it ("10 / 27.0%"). */
  value: number;
  percent: number;
  /** The percentage as shown ("27.0%"). */
  percentLabel: string;
  sub: string;
  tone: CardTone;
}

export interface TicketGlance {
  /** "December 2026": the month the panel reads. */
  monthLabel: string;
  total: number;
  /** The tickets the distribution bar divides: the seven stages' own counts added (a ticket can be in two, a reopened one included). */
  stageTotal: number;
  /** The line under the total. */
  totalNote: string;
  /** The total told apart, each a list of its own: still open, open and past their SLA, reopened. */
  split: { key: 'open' | 'overdue' | 'reopened'; label: string; value: number }[];
  /** Tickets created on each of the last twelve days, the oldest first (the little bar chart). */
  perDay: number[];
  stages: GlanceStage[];
  measures: GlanceMeasure[];
  fieldKpi: { within: boolean; share: number; target: number; shareLabel: string };
}

/** The target for the share of tickets with a field team. */
export const FIELD_TARGET_PCT = 40;
const pct = (n: number, of: number): number => (of === 0 ? 0 : (n / of) * 100);
const pctLabel = (n: number, of: number): string => `${pct(n, of).toFixed(1)}%`;
const FIELD_TEAMS = new Set(['Field', 'OSN']);
const TECH_TEAMS = new Set(['FST Onshore', 'FST Offshore', 'GNOC', 'TSSI']);
const DAY_MS = 86400000;
/** A ticket is urgent when its SLA is past or falls due within this many hours. */
export const URGENT_WITHIN_HOURS = 2;
/** The age buckets of the age mix, in hours: under the first, up to the second, over it. */
export const AGE_BUCKET_HOURS: readonly [number, number] = [4, 24];
/** The calendar day of a moment in Qatar (UTC+3), as "YYYY-MM-DD". */
const qatarDay = (ts: number): string => new Date(ts + 3 * 3600000).toISOString().slice(0, 10);

type GlanceTicket = { status: string; assignedTo?: string | null; pendingWith?: string | null; fieldVendor?: string | null; reopenCount?: number; createdAt?: string; closedAt?: string | null; slaDueAt?: string; activities?: { description: string; createdAt: string; callback?: { at: string; status: string } }[] };

/** The panel's tickets by group: the month's tickets, each workflow stage, and what the measures count. One definition, so a figure and the list it opens always agree. */
export type GlanceKey = 'total' | 'open' | 'overdue' | GlanceStage['key'] | GlanceMeasure['key'] | 'fieldKpi';

/** The period the At a Glance figures cover: today, this week (Sunday to Saturday) or this month, by the day a ticket was created (Qatar time). */
export type GlancePeriod = 'today' | 'week' | 'month' | 'all';
export const GLANCE_PERIODS: { key: Exclude<GlancePeriod, 'all'>; label: string }[] = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'month', label: 'This Month' },
];
/** Whether a day ("YYYY-MM-DD") is in the period that `now` falls in. */
export function dayInPeriod(day: string, now: number, period: GlancePeriod): boolean {
  const today = qatarDay(now);
  if (period === 'all') return true;
  if (period === 'today') return day === today;
  if (period === 'month') return day.slice(0, 7) === today.slice(0, 7);
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay();
  const start = qatarDay(Date.parse(`${today}T00:00:00Z`) - dow * DAY_MS - 3 * 3600000 + 3 * 3600000);
  const end = qatarDay(Date.parse(`${start}T00:00:00Z`) + 6 * DAY_MS);
  return day >= start && day <= end;
}

function glanceGroups<T extends GlanceTicket>(all: T[], now: number, period: GlancePeriod = 'month') {
  const tickets = all.filter((t) => (t.createdAt ? dayInPeriod(qatarDay(Date.parse(t.createdAt)), now, period) : false));
  const by = (st: OpsStatus) => tickets.filter((t) => opsStatusOf(t) === st);
  const closed = tickets.filter((t) => isClosedTicket(t.status));
  const fieldAssigned = tickets.filter((t) => FIELD_TEAMS.has(t.pendingWith ?? '') || !!t.fieldVendor);
  return {
    total: tickets,
    submitted: by('Submitted'),
    progress: by('In Progress'),
    callback: by('Callback'),
    network: by('Re-Assigned Network'),
    field: by('Re-Assigned Field'),
    handover: by('Handover'),
    reopened: tickets.filter((t) => (t.reopenCount ?? 0) > 0),
    open: tickets.filter((t) => !isClosedTicket(t.status)),
    overdue: tickets.filter((t) => !isClosedTicket(t.status) && !!t.slaDueAt && Date.parse(t.slaDueAt) <= now),
    closed,
    onCall: closed.filter((t) => !t.fieldVendor),
    fieldResolution: fieldAssigned,
    technology: tickets.filter((t) => TECH_TEAMS.has(t.pendingWith ?? '')),
    within24: closed.filter((t) => t.createdAt && t.closedAt && Date.parse(t.closedAt) - Date.parse(t.createdAt) <= DAY_MS),
  };
}

/** The tickets a figure of the panel counts, for listing them: the same groups ticketGlance counts. The Field KPI is the field-assigned share, so it lists those. */
export function glanceMembers<T extends GlanceTicket>(all: T[], now: number, key: GlanceKey, period: GlancePeriod = 'month'): T[] {
  const g = glanceGroups(all, now, period);
  return key === 'fieldKpi' ? g.fieldResolution : g[key];
}

/**
 * The At a Glance panel, counted from the tickets given, for the month of `now`: the tickets created in it are the total, grouped into seven workflow stages (by operations
 * status, see opsStatusOf), then the measures along the bottom. The bar chart reads the last twelve days of all the tickets given.
 */
export function ticketGlance(all: GlanceTicket[], now: number, monthLabel: string, period: GlancePeriod = 'month'): TicketGlance {
  const g = glanceGroups(all, now, period);
  const tickets = g.total;
  const today = qatarDay(now);
  const createdToday = (t: GlanceTicket) => !!t.createdAt && qatarDay(Date.parse(t.createdAt)) === today;
  const said = (list: GlanceTicket[], word: string) => list.filter((t) => (lastAction(t)?.text ?? '').includes(word)).length;
  const { submitted, progress, callback: callbacks, network, field, handover, reopened, closed } = g;
  const nextAt = callbacks.map((t) => nextCallback(t)).filter((x): x is string => !!x).sort()[0];
  const dueNow = progress.filter((t) => { const at = nextCallback(t); return !!at && Date.parse(at) <= now; }).length;
  const total = tickets.length;
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const onCall = g.onCall.length;
  const fieldAssigned = g.fieldResolution.length;
  const techAssigned = g.technology.length;
  const within24 = g.within24.length;
  const fieldShare = pct(fieldAssigned, total);
  const state = (n: number, word: string) => (n > 0 ? word : 'None');
  // Urgency and age read the open tickets of a stage (a closed ticket has no clock running).
  const open = (list: GlanceTicket[]) => list.filter((t) => !isClosedTicket(t.status));
  const urgentOf = (list: GlanceTicket[]) => open(list).filter((t) => !!t.slaDueAt && Date.parse(t.slaDueAt) - now <= URGENT_WITHIN_HOURS * 3600000).length;
  const agesOf = (list: GlanceTicket[]): [number, number, number] => {
    const out: [number, number, number] = [0, 0, 0];
    for (const t of open(list)) {
      const hours = t.createdAt ? (now - Date.parse(t.createdAt)) / 3600000 : NaN;
      if (!Number.isFinite(hours)) continue;
      out[hours < AGE_BUCKET_HOURS[0] ? 0 : hours <= AGE_BUCKET_HOURS[1] ? 1 : 2] += 1;
    }
    return out;
  };
  const extras = (list: GlanceTicket[]) => ({ urgent: urgentOf(list), ages: agesOf(list) });
  const stages: GlanceStage[] = [
    { key: 'submitted', label: 'Submitted', value: submitted.length, sub: `${submitted.filter((t) => !('assignedTo' in t) || !(t as { assignedTo?: string | null }).assignedTo).length} unassigned`, pill: `${submitted.filter(createdToday).length} today`, ...extras(submitted), tone: 'red' },
    { key: 'progress', label: 'In Progress', value: progress.length, sub: plural(dueNow, 'callback due', 'callbacks due'), pill: `+${progress.filter(createdToday).length} today`, ...extras(progress), tone: 'green' },
    { key: 'callback', label: 'Callback', value: callbacks.length, sub: nextAt ? `Next ${new Date(nextAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}` : 'None scheduled', pill: state(callbacks.length, 'Pending'), ...extras(callbacks), tone: 'amber' },
    { key: 'network', label: 'Network Assigned', value: network.length, sub: `${said(network, 'OWOI')} with OWOI ref.`, pill: state(network.length, 'Active'), ...extras(network), tone: 'blue' },
    { key: 'field', label: 'Field Assigned', value: field.length, sub: `${said(field, 'Visit booked')} visit booked`, pill: state(field.length, 'Active'), ...extras(field), tone: 'teal' },
    { key: 'handover', label: 'Handover', value: handover.length, sub: `${handover.filter((t) => !!t.fieldVendor).length} with a vendor`, pill: state(handover.length, 'In queue'), ...extras(handover), tone: 'violet' },
    { key: 'reopened', label: 'Reopened', value: reopened.length, sub: `${reopened.length} of ${total} tickets`, pill: pctLabel(reopened.length, total), ...extras(reopened), tone: 'pink' },
  ];
  const onCallAll = closed.length > 0 && onCall === closed.length;
  const measures: GlanceMeasure[] = [
    {
      key: 'closed', label: 'Closed Tickets', value: closed.length, percent: pct(onCall, closed.length), percentLabel: pctLabel(onCall, closed.length), tone: 'green',
      sub: closed.length === 0 ? 'No closed tickets yet' : onCallAll ? (closed.length === 1 ? 'Resolved on the first call' : closed.length === 2 ? 'Both resolved on the first call' : 'All resolved on the first call') : `${onCall} of ${closed.length} resolved on the first call`,
    },
    { key: 'fieldResolution', label: 'Field Resolution', value: fieldAssigned, percent: fieldShare, percentLabel: pctLabel(fieldAssigned, total), sub: 'Of all tickets · field assigned', tone: 'blue' },
    { key: 'technology', label: 'Technology Assigned', value: techAssigned, percent: pct(techAssigned, total), percentLabel: pctLabel(techAssigned, total), sub: 'Of all tickets · technical team', tone: 'violet' },
    { key: 'within24', label: 'Closed Within 24 Hours', value: within24, percent: pct(within24, closed.length), percentLabel: pctLabel(within24, closed.length), sub: 'From creation to resolution', tone: 'green' },
  ];
  const perDay = Array.from({ length: 12 }, (_, i) => {
    const day = qatarDay(now - (11 - i) * DAY_MS);
    return all.filter((t) => !!t.createdAt && qatarDay(Date.parse(t.createdAt)) === day).length;
  });
  return { monthLabel, total, stageTotal: stages.reduce((n, st) => n + st.value, 0), totalNote: 'Created by or Assigned to You', split: [{ key: 'open' as const, label: 'Open', value: g.open.length }, { key: 'overdue' as const, label: 'Overdue', value: g.overdue.length }, { key: 'reopened' as const, label: 'Reopened', value: reopened.length }], perDay, stages, measures, fieldKpi: { within: fieldShare <= FIELD_TARGET_PCT, share: fieldShare, target: FIELD_TARGET_PCT, shareLabel: `${fieldShare.toFixed(1)}%` } };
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


/** The Customer Feedback Survey of a ticket: none until the ticket is Closed (the survey is triggered by the closure); then Awaiting Feedback, or Feedback Received with the customer's score. */
export type SurveyState = { state: 'none' } | { state: 'awaiting'; triggeredAt?: string } | { state: 'received'; score: number; label: string; triggeredAt?: string };
export function surveyOf(t: { status: string; closedAt?: string | null; tnps?: number | null }): SurveyState {
  if (t.status !== 'Closed') return { state: 'none' };
  const triggeredAt = t.closedAt ?? undefined;
  return typeof t.tnps === 'number' ? { state: 'received', score: t.tnps, label: tnpsLabel(t.tnps), triggeredAt } : { state: 'awaiting', triggeredAt };
}
