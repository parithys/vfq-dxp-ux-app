// The follow-up an agent schedules on a ticket: what kind, when (a future date and time) and, optionally, why. It is held on the ticket record (`followUp`),
// so everyone who opens the ticket sees it, and each change - scheduled, rescheduled, cancelled - is written to the ticket's activities and audit trail.
// It can be changed only while the ticket is still being worked (not once it is closed, cancelled, solved or completed). Pure helpers, so each rule is testable.
import { formatDateTime } from '../../lib/format';
import { isClosedTicket } from '../../lib/statusTone';

export const FOLLOW_UP_TYPES = ['Callback', 'Follow-up'] as const;
export type FollowUpType = (typeof FOLLOW_UP_TYPES)[number];
export const FOLLOW_UP_NOTE_MAX = 500;

export interface FollowUp {
  type: FollowUpType;
  /** When it is due (ISO). */
  at: string;
  note?: string;
  scheduledBy: string;
  /** When it was scheduled or last rescheduled (ISO). */
  scheduledAt: string;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d\d-\d\d$/;

/** The date and the time the agent entered, as one local moment ("YYYY-MM-DDTHH:MM"); none until both are valid. */
export function followUpAt(date: string, time: string): string {
  return DAY.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && TIME.test(time) ? `${date}T${time}` : '';
}

/** The ticket's follow-up; none when it has none or what it holds is not one (the record is checked, not trusted). */
export function readFollowUp(ticket: { followUp?: unknown }): FollowUp | null {
  const v = ticket.followUp as Partial<FollowUp> | null | undefined;
  if (!v || typeof v !== 'object') return null;
  const ok = (FOLLOW_UP_TYPES as readonly string[]).includes(v.type ?? '') && typeof v.at === 'string' && !Number.isNaN(Date.parse(v.at)) && typeof v.scheduledBy === 'string' && typeof v.scheduledAt === 'string';
  return ok ? (v as FollowUp) : null;
}

/** A follow-up can be scheduled, rescheduled or cancelled only while the ticket is being worked: not once it is finished, nor while it waits on an approval decision. */
export const canChangeFollowUp = (status: string): boolean => !isClosedTicket(status) && status !== 'Pending Approval';

/** Upcoming until its time, Overdue after it. */
export const followUpState = (f: FollowUp, now: number): 'Upcoming' | 'Overdue' => (Date.parse(f.at) > now ? 'Upcoming' : 'Overdue');

/** Why a date and time cannot be saved, or none when it can: it must be complete and in the future. */
export function followUpProblem(local: string, now: number): string | undefined {
  if (!local) return 'Choose a date and a time.';
  if (Date.parse(local) <= now) return 'Choose a date and time in the future.';
  return undefined;
}

const describe = (f: FollowUp) => `${f.type} on ${formatDateTime(f.at)}`;

export interface FollowUpChange {
  followUp: FollowUp | null;
  /** The ticket's activity-history line. */
  activity: string;
  /** The audit-trail entry: the field, the value it replaced and the new one. */
  audit: { field: 'Follow-Up'; previous: string; next: string };
}

/** Schedule a follow-up, or reschedule the one the ticket holds. `at` is the local date and time the agent chose. */
export function scheduleFollowUp(current: FollowUp | null, input: { type: FollowUpType; at: string; note?: string }, actor: string, now: Date): FollowUpChange {
  const note = input.note?.trim().slice(0, FOLLOW_UP_NOTE_MAX) || undefined;
  const next: FollowUp = { type: input.type, at: new Date(input.at).toISOString(), ...(note ? { note } : {}), scheduledBy: actor, scheduledAt: now.toISOString() };
  const verb = current ? `Follow-up rescheduled from ${formatDateTime(current.at)} to ${formatDateTime(next.at)}` : `Follow-up scheduled: ${describe(next)}`;
  return {
    followUp: next,
    activity: `${verb}${current && current.type !== next.type ? ` (${next.type})` : ''}${note ? ` - ${note}` : ''}.`,
    audit: { field: 'Follow-Up', previous: current ? describe(current) : '—', next: describe(next) },
  };
}

/** Cancel the follow-up the ticket holds, with the agent's reason when one is given. */
export function cancelFollowUp(current: FollowUp, reason?: string): FollowUpChange {
  const why = reason?.trim().slice(0, FOLLOW_UP_NOTE_MAX);
  return {
    followUp: null,
    activity: `Follow-up cancelled (was ${describe(current)})${why ? ` - ${why}` : ''}.`,
    audit: { field: 'Follow-Up', previous: describe(current), next: 'Cancelled' },
  };
}
