import type { EscalationLevel, TicketDetailRules } from './ticketDetailRules';

// The automatic escalation sequence of a ticket (BRSD ESC-01): the level its SLA position has reached, when the next one is due, a pause the agent set and when it ends, and the manual escalation that
// stops the automation. Pure: nothing here writes.

export type PauseUnit = 'Hours' | 'Days';

export interface EscalationPause {
  startedAt: string;
  until: string;
  amount: number;
  unit: PauseUnit;
  reason?: string;
  by: string;
}

export interface EscalationTicket {
  createdAt?: string;
  slaDueAt?: string;
  status: string;
  escalations?: { escalatedAt: string; escalatedBy: string }[];
  escalationPauses?: EscalationPause[];
}

const HOUR = 3600000;
export const pauseMs = (amount: number, unit: PauseUnit): number => amount * (unit === 'Days' ? 24 * HOUR : HOUR);

/** What stops a pause being set. */
export function validatePause(input: { amount: number; unit: PauseUnit }, ticket: EscalationTicket, rules: Pick<TicketDetailRules, 'escalation'>, now: Date): string | undefined {
  if (!Number.isFinite(input.amount) || input.amount <= 0) return 'Enter a duration greater than zero.';
  if (pauseMs(input.amount, input.unit) > rules.escalation.pauseMaxDays * 24 * HOUR) return `A pause is at most ${rules.escalation.pauseMaxDays} days.`;
  if (isPaused(ticket, now)) return 'Automatic escalation is already paused.';
  if (manualEscalation(ticket)) return 'A manual escalation has already stopped automatic escalation.';
  return undefined;
}

export const newPause = (input: { amount: number; unit: PauseUnit; reason?: string }, by: string, now: Date): EscalationPause => ({
  startedAt: now.toISOString(),
  until: new Date(now.getTime() + pauseMs(input.amount, input.unit)).toISOString(),
  amount: input.amount,
  unit: input.unit,
  ...(input.reason?.trim() ? { reason: input.reason.trim() } : {}),
  by,
});

/** A person (not the SLA sweep) escalated the ticket: the automatic sequence stops (ESC-01.9). */
export const manualEscalation = (t: Pick<EscalationTicket, 'escalations'>): boolean => (t.escalations ?? []).some((e) => !/^system/i.test(e.escalatedBy));

export const activePause = (t: Pick<EscalationTicket, 'escalationPauses'>, now: Date): EscalationPause | undefined =>
  (t.escalationPauses ?? []).find((p) => Date.parse(p.startedAt) <= now.getTime() && now.getTime() < Date.parse(p.until));
export const isPaused = (t: Pick<EscalationTicket, 'escalationPauses'>, now: Date): boolean => !!activePause(t, now);

/** The time the ticket spent paused up to `now`. */
const pausedSoFar = (t: Pick<EscalationTicket, 'escalationPauses'>, now: Date): number =>
  (t.escalationPauses ?? []).reduce((sum, p) => sum + Math.max(0, Math.min(now.getTime(), Date.parse(p.until)) - Date.parse(p.startedAt)), 0);

export interface EscalationState {
  /** Whether the automatic sequence is stopped, and why. */
  stopped?: 'manual' | 'closed';
  paused?: { until: string; remainingMs: number };
  /** The SLA time that counts toward escalation: elapsed time without the paused time. */
  elapsedMs?: number;
  percent?: number;
  /** The highest level the SLA position has reached, 0 for none. */
  reachedLevel: number;
  next?: EscalationLevel & { dueAt: string };
}

const CLOSED = new Set(['Solved', 'Completed', 'Closed', 'Cancelled']);

export function escalationState(t: EscalationTicket, now: Date, rules: Pick<TicketDetailRules, 'escalation'>): EscalationState {
  const levels = [...rules.escalation.levels].sort((a, b) => a.atPercentOfSla - b.atPercentOfSla);
  const created = t.createdAt ? Date.parse(t.createdAt) : NaN;
  const due = t.slaDueAt ? Date.parse(t.slaDueAt) : NaN;
  const pause = activePause(t, now);
  const base: EscalationState = { reachedLevel: 0, ...(pause ? { paused: { until: pause.until, remainingMs: Date.parse(pause.until) - now.getTime() } } : {}) };
  if (CLOSED.has(t.status)) return { ...base, stopped: 'closed' };
  if (manualEscalation(t)) return { ...base, stopped: 'manual' };
  if (Number.isNaN(created) || Number.isNaN(due) || due <= created) return base;
  const sla = due - created;
  const elapsed = Math.max(0, now.getTime() - created - pausedSoFar(t, now));
  const percent = (elapsed / sla) * 100;
  const reached = levels.filter((l) => percent >= l.atPercentOfSla);
  const next = levels.find((l) => percent < l.atPercentOfSla);
  // The next level falls due after the time still to run (plus the rest of an active pause): the sequence resumes from the stage it had reached, not from the start.
  const wait = next ? (next.atPercentOfSla / 100) * sla - elapsed + (pause ? base.paused!.remainingMs : 0) : undefined;
  return { ...base, elapsedMs: elapsed, percent, reachedLevel: reached.length ? reached[reached.length - 1].level : 0, ...(next && wait !== undefined ? { next: { ...next, dueAt: new Date(now.getTime() + wait).toISOString() } } : {}) };
}
