// Callback activities on a trouble ticket (BRSD TT-001-VEW-05; counts for TT-001-VEW-06.7). Pure, so each rule is testable.
// VEW-05 names the statuses "Done, Scheduled, Attempted, Missed, etc."; those four are the ones used. "etc." lists no others, so none are invented.
import type { Activity, Callback, CallbackStatus } from './screens/ticketDetailModel';
import { canChangeFollowUp, readFollowUp } from './followUpModel';

/** The step of every time dropdown on a ticket (activity time, callback time, follow-up time): the 24-hour day in 15-minute steps. */
export const TIME_STEP_MIN = 15;
const hhmm = (min: number): string => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
/**
 * The time dropdown's options, 00:00 to 23:45. A time already held that is not on a step (one typed before the dropdown, such as 14:37) is listed too,
 * in its place, so an existing value still shows and is never silently changed.
 */
export function timeOptions(current?: string): { value: string; label: string }[] {
  const times = Array.from({ length: (24 * 60) / TIME_STEP_MIN }, (_, i) => hhmm(i * TIME_STEP_MIN));
  if (current && /^([01]\d|2[0-3]):[0-5]\d$/.test(current) && !times.includes(current)) times.push(current);
  return times.sort().map((t) => ({ value: t, label: t }));
}

export const CALLBACK_STATUSES: readonly CallbackStatus[] = ['Scheduled', 'Done', 'Attempted', 'Missed'];

const describe = (c: Callback): string => `Callback ${c.status} - ${c.at}`;

/** VEW-05.1 / 05.3: a new callback activity with its date, time and status. A Scheduled callback is an open activity; any other status is a closed one. */
export function newCallbackActivity(at: string, status: CallbackStatus, createdBy: string, now = new Date().toISOString(), title?: string): Activity {
  const callback: Callback = { at, status };
  return { type: 'Manual', description: title?.trim() || describe(callback), createdAt: now, createdBy, open: status === 'Scheduled', callback };
}

/** VEW-05.2: the agent's action on the callback is recorded in the activity itself. */
export function withCallbackStatus(activity: Activity, status: CallbackStatus): Activity {
  if (!activity.callback) return activity;
  const callback: Callback = { ...activity.callback, status };
  // A generated description follows the status; a title the agent typed is kept.
  const description = activity.description === describe(activity.callback) ? describe(callback) : activity.description;
  return { ...activity, callback, description, open: status === 'Scheduled' };
}

export interface CallbackCounts {
  done: number;
  pending: number;
  missed: number;
}

/** VEW-06.7: callbacks done, pending (Scheduled) and missed, across the tickets handed in. Attempted is its own recorded status and is not any of the three. */
export function callbackCounts(tickets: { activities?: Pick<Activity, 'callback'>[] }[]): CallbackCounts {
  const all = tickets.flatMap((t) => t.activities ?? []).flatMap((a) => (a.callback ? [a.callback.status] : []));
  return { done: all.filter((s) => s === 'Done').length, pending: all.filter((s) => s === 'Scheduled').length, missed: all.filter((s) => s === 'Missed').length };
}

export type FollowUpView = 'todo' | 'done' | 'pending' | 'missed';
export const FOLLOW_UP_VIEWS: { key: FollowUpView; label: string }[] = [
  { key: 'todo', label: 'To Do' },
  { key: 'done', label: 'Done' },
  { key: 'pending', label: 'Pending' },
  { key: 'missed', label: 'Missed' },
];

export interface FollowUpRow {
  key: string;
  ticketId: string;
  customerId: string;
  category: string;
  description: string;
  /** The callback's date and time; a to-do has none of its own (the activity's creation time). */
  at: string;
  view: FollowUpView;
  status: string;
}

/**
 * The agent's follow-ups across the tickets handed in: callbacks by status (Done, Pending = Scheduled, Missed) and the to-dos, which are the ticket's own open
 * activities that are not callbacks. A callback Attempted is its own status and is in none of the views, as in callbackCounts.
 */
export function followUpRows(tickets: { ticketId: string; customerId: string; category: string; status?: string; followUp?: unknown; activities?: Activity[] }[]): FollowUpRow[] {
  return tickets.flatMap((t) => [
    // The follow-up scheduled on the ticket (Schedule Follow-Up) is pending until it is cancelled or the ticket can no longer change.
    ...((): FollowUpRow[] => {
      const f = readFollowUp(t);
      return f && canChangeFollowUp(t.status ?? '') ? [{ key: `${t.ticketId}-follow-up`, ticketId: t.ticketId, customerId: t.customerId, category: t.category, description: `Scheduled ${f.type.toLowerCase()}${f.note ? `: ${f.note}` : ''}`, at: f.at, view: 'pending', status: 'Pending' }] : [];
    })(),
    ...(t.activities ?? []).flatMap((a, i): FollowUpRow[] => {
      const base = { key: `${t.ticketId}-${i}`, ticketId: t.ticketId, customerId: t.customerId, category: t.category, description: a.description };
      if (a.callback) {
        const view: FollowUpView | undefined = a.callback.status === 'Done' ? 'done' : a.callback.status === 'Scheduled' ? 'pending' : a.callback.status === 'Missed' ? 'missed' : undefined;
        return view ? [{ ...base, at: a.callback.at, view, status: a.callback.status === 'Scheduled' ? 'Pending' : a.callback.status }] : [];
      }
      return a.open ? [{ ...base, at: a.createdAt, view: 'todo', status: 'Open' }] : [];
    }),
  ]);
}
