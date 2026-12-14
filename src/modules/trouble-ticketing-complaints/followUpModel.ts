// A follow-up or customer-callback reminder an agent sets on a ticket. It is a personal reminder kept in this browser (localStorage), as the screen says: no phone call, notification or
// back-end task is created. Pure helpers (the storage is passed in) so each rule is testable.

export const FOLLOW_UP_TYPES = ['Callback', 'Follow-up'] as const;
export type FollowUpType = (typeof FOLLOW_UP_TYPES)[number];

export interface FollowUp {
  type: FollowUpType;
  /** Local date and time, "YYYY-MM-DDTHH:MM". */
  at: string;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d\d-\d\d$/;

/** The date and the time the agent entered, as one moment; none until both are valid. */
export function followUpAt(date: string, time: string): string {
  return DAY.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && TIME.test(time) ? `${date}T${time}` : '';
}

export const followUpKey = (ticketId: string): string => `vfq.ticket-follow-up.${ticketId}`;

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** The reminder kept for a ticket; none when nothing is kept or what is kept is not a reminder (storage is the user's, so it is checked, not trusted). */
export function readFollowUp(store: Store, ticketId: string): FollowUp | null {
  try {
    const v = JSON.parse(store.getItem(followUpKey(ticketId)) ?? 'null') as Partial<FollowUp> | null;
    return v && (FOLLOW_UP_TYPES as readonly string[]).includes(v.type ?? '') && typeof v.at === 'string' && followUpAt(v.at.slice(0, 10), v.at.slice(11)) ? (v as FollowUp) : null;
  } catch {
    return null;
  }
}

export function saveFollowUp(store: Store, ticketId: string, value: FollowUp): void {
  store.setItem(followUpKey(ticketId), JSON.stringify(value));
}

export function clearFollowUp(store: Store, ticketId: string): void {
  store.removeItem(followUpKey(ticketId));
}
