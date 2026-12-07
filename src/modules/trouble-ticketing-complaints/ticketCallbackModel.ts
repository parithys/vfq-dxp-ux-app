// Callback activities on a trouble ticket (BRSD TT-001-VEW-05; counts for TT-001-VEW-06.7). Pure, so each rule is testable.
// VEW-05 names the statuses "Done, Scheduled, Attempted, Missed, etc."; those four are the ones used. "etc." lists no others, so none are invented.
import type { Activity, Callback, CallbackStatus } from './screens/ticketDetailModel';

export const CALLBACK_STATUSES: readonly CallbackStatus[] = ['Scheduled', 'Done', 'Attempted', 'Missed'];

const describe = (c: Callback): string => `Callback ${c.status} - ${c.at}`;

/** VEW-05.1 / 05.3: a new callback activity with its date, time and status. A Scheduled callback is an open activity; any other status is a closed one. */
export function newCallbackActivity(at: string, status: CallbackStatus, createdBy: string, now = new Date().toISOString()): Activity {
  const callback: Callback = { at, status };
  return { type: 'Manual', description: describe(callback), createdAt: now, createdBy, open: status === 'Scheduled', callback };
}

/** VEW-05.2: the agent's action on the callback is recorded in the activity itself. */
export function withCallbackStatus(activity: Activity, status: CallbackStatus): Activity {
  if (!activity.callback) return activity;
  const callback: Callback = { ...activity.callback, status };
  return { ...activity, callback, description: describe(callback), open: status === 'Scheduled' };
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
