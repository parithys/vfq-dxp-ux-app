import type { TicketDetailRules } from './ticketDetailRules';

// The ticket's SLA position (duration, target, elapsed, remaining, RAG, breach), its SLA cycles (a reopen starts a new one, the earlier ones kept), and the time each team held it. The team and
// cycle history is read from the ticket's audit trail; a ticket with no audit entries for a change has no recorded change, and is shown with the one team or cycle it has.

export interface SlaTicket {
  createdAt?: string;
  slaDueAt?: string;
  slaTargetHours?: number;
  closedAt?: string | null;
  status: string;
  queue: string;
}

export interface AuditEntry {
  fieldModified: string;
  newValue: string;
  previousValue?: string;
  timestamp: string;
  employeeUser?: string;
}

export type Rag = 'Green' | 'Amber' | 'Red' | 'Breached' | 'Not applicable';

const DONE = new Set(['Solved', 'Completed', 'Closed', 'Cancelled']);

export interface SlaStrip {
  durationHours?: number;
  startedAt?: string;
  dueAt?: string;
  elapsedMs?: number;
  remainingMs?: number;
  percent?: number;
  rag: Rag;
  breached: boolean;
  overdueMs?: number;
  /** The SLA clock is stopped (no approved rule pauses it in this prototype). */
  paused: false;
}

export function slaStrip(t: SlaTicket, now: Date, rules: Pick<TicketDetailRules, 'sla'>): SlaStrip {
  const start = t.createdAt ? Date.parse(t.createdAt) : NaN;
  const due = t.slaDueAt ? Date.parse(t.slaDueAt) : NaN;
  const closed = t.closedAt ? Date.parse(t.closedAt) : NaN;
  const done = DONE.has(t.status);
  const end = !Number.isNaN(closed) ? closed : now.getTime();
  const elapsedMs = Number.isNaN(start) ? undefined : Math.max(0, end - start);
  const remainingMs = Number.isNaN(due) ? undefined : due - end;
  const sla = !Number.isNaN(start) && !Number.isNaN(due) ? due - start : undefined;
  const percent = elapsedMs !== undefined && sla ? (elapsedMs / sla) * 100 : undefined;
  const breached = !done && remainingMs !== undefined && remainingMs < 0;
  const rag: Rag = done || percent === undefined ? 'Not applicable' : breached ? 'Breached' : percent >= rules.sla.redAtPercent ? 'Red' : percent >= rules.sla.amberAtPercent ? 'Amber' : 'Green';
  return { durationHours: t.slaTargetHours, startedAt: t.createdAt, dueAt: t.slaDueAt, elapsedMs, remainingMs, percent, rag, breached, ...(breached && remainingMs !== undefined ? { overdueMs: -remainingMs } : {}), paused: false };
}

export interface SlaCycle {
  cycle: number;
  from: string;
  to: string | null;
  /** Why the cycle started: the ticket's creation, or a reopen. */
  start: 'Created' | 'Reopened';
}

const byTime = (a: AuditEntry, b: AuditEntry) => a.timestamp.localeCompare(b.timestamp);

/** A cycle ends when the ticket is solved or closed and a reopen starts the next; every earlier cycle is kept. */
export function slaCycles(t: Pick<SlaTicket, 'createdAt' | 'closedAt'>, audit: AuditEntry[]): SlaCycle[] {
  if (!t.createdAt) return [];
  const events = audit.filter((a) => a.fieldModified === 'Status').sort(byTime);
  const cycles: SlaCycle[] = [{ cycle: 1, from: t.createdAt, to: null, start: 'Created' }];
  for (const e of events) {
    const open = cycles[cycles.length - 1];
    if (/reopened/i.test(e.newValue)) {
      if (open.to) cycles.push({ cycle: open.cycle + 1, from: e.timestamp, to: null, start: 'Reopened' });
    } else if (!open.to && /^(Solved|Completed|Closed)$/.test(e.newValue)) open.to = e.timestamp;
  }
  const last = cycles[cycles.length - 1];
  if (!last.to && t.closedAt && cycles.length === 1) last.to = t.closedAt;
  return cycles;
}

export interface TeamSegment {
  team: string;
  from: string;
  to: string | null;
  durationMs: number;
  /** How the team got the ticket. */
  how: 'Created in this queue' | 'Reassigned' | 'Initial queue (earlier history not recorded)';
}

/** The time each team held the ticket, from the Queue entries of the audit trail; open until the ticket is closed, or still running. */
export function teamSegments(t: Pick<SlaTicket, 'createdAt' | 'closedAt' | 'queue'>, audit: AuditEntry[], now: Date): TeamSegment[] {
  if (!t.createdAt) return [];
  const moves = audit.filter((a) => a.fieldModified === 'Queue').sort(byTime);
  const end = t.closedAt ?? null;
  const endMs = end ? Date.parse(end) : now.getTime();
  const starts: { team: string; from: string; how: TeamSegment['how'] }[] = moves.length
    ? [{ team: moves[0].previousValue || 'Initial queue', from: t.createdAt, how: moves[0].previousValue ? 'Created in this queue' : 'Initial queue (earlier history not recorded)' }, ...moves.map((m) => ({ team: m.newValue, from: m.timestamp, how: 'Reassigned' as const }))]
    : [{ team: t.queue, from: t.createdAt, how: 'Created in this queue' }];
  return starts.map((s, i) => {
    const to = i + 1 < starts.length ? starts[i + 1].from : end;
    return { team: s.team, from: s.from, to, durationMs: Math.max(0, (to ? Date.parse(to) : endMs) - Date.parse(s.from)), how: s.how };
  });
}

/** The total across teams: moving between teams does not reset the SLA. */
export const totalTeamTime = (segments: TeamSegment[]): number => segments.reduce((sum, s) => sum + s.durationMs, 0);

/** Time per team, one row each (a team that held the ticket twice is summed). */
export function timeByTeam(segments: TeamSegment[]): { team: string; durationMs: number }[] {
  const by = new Map<string, number>();
  for (const s of segments) by.set(s.team, (by.get(s.team) ?? 0) + s.durationMs);
  return [...by].map(([team, durationMs]) => ({ team, durationMs }));
}
