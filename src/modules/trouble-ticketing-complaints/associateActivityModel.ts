// Associate an existing activity (an interaction) with a trouble ticket (BRSD TT-001-VEW-03.1): the agent picks, from the customer's own interactions, one that is not yet on a ticket, and it is
// attached to an ongoing ticket of the same customer. The link is written on both sides - the ticket's activities and the interaction's `ticketId` - and on the audit trail. Pure, so each rule is testable.
import { formatDateTime } from '../../lib/format';
import { isClosedTicket } from '../../lib/statusTone';
import type { InteractionRecord } from './ticketRecordsModel';

export interface AssociableTicket {
  ticketId: string;
  customerId: string;
  status: string;
  msisdns?: string[];
  activities?: { type: 'Manual' | 'Auto'; description: string; createdAt: string; createdBy: string; open: boolean; associatedId?: string }[];
}

export interface AssociationChange {
  patch: Record<string, unknown>;
  /** The update to each interaction record, by activity number. */
  interactionPatch: Record<string, Record<string, unknown>>;
  audit: { field: string; next: string }[];
}

/** An ongoing ticket takes an association: one that is not finished (not Closed, Cancelled, Solved or Completed). */
export const canAssociateActivity = (t: Pick<AssociableTicket, 'status'>): boolean => !isClosedTicket(t.status) && t.status !== 'Pending Approval';

/** The ticket already holds this interaction: raised from it, linked to it, or associated with it. */
const onTicket = (t: AssociableTicket & { interactionId?: string }, i: InteractionRecord & { ticketId?: string | null; linkedTicketId?: string | null }): boolean =>
  t.interactionId === i.activityNumber || i.ticketId === t.ticketId || i.linkedTicketId === t.ticketId || (t.activities ?? []).some((a) => a.associatedId === i.activityNumber);

/**
 * The interactions the agent may associate: this customer's own (by customer id or by one of the customer's accounts), not on any ticket yet - an interaction already linked to another
 * ticket is not offered - newest first. `accountIds` are the customer's accounts.
 */
export function associableInteractions(
  t: AssociableTicket & { interactionId?: string },
  interactions: (InteractionRecord & { ticketId?: string | null; linkedTicketId?: string | null; transactionDate?: string | null; draftCancelledAt?: string | null })[],
  accountIds: string[],
): typeof interactions {
  return interactions
    .filter((i) => (i.customerId ? i.customerId === t.customerId : !!i.accountId && accountIds.includes(i.accountId)))
    .filter((i) => !i.draftCancelledAt && !i.ticketId && !i.linkedTicketId && !onTicket(t, i))
    .sort((a, b) => String(b.transactionDate ?? '').localeCompare(String(a.transactionDate ?? '')));
}

/** What an interaction reads as in a list and on the ticket: "Inbound Call - Complaint". */
export const interactionTitle = (i: Pick<InteractionRecord, 'interactionType' | 'type'>): string => [i.interactionType, i.type].filter(Boolean).join(' - ') || 'Interaction';

/** The agent associates the chosen interactions with the ticket: one activity on the ticket for each (kept in the order they happened), the link on each interaction, and an audit entry. */
export function associateActivities(
  t: AssociableTicket,
  chosen: (InteractionRecord & { transactionDate?: string | null })[],
  by: string,
  now: number,
): AssociationChange | undefined {
  if (!canAssociateActivity(t) || chosen.length === 0) return undefined;
  const fresh = chosen.filter((c) => !(t.activities ?? []).some((a) => a.associatedId === c.activityNumber));
  if (fresh.length === 0) return undefined;
  const at = new Date(now).toISOString();
  const added = fresh.map((c) => ({
    type: 'Auto' as const,
    description: `${interactionTitle(c)} (${c.activityNumber}${c.transactionDate ? `, ${formatDateTime(c.transactionDate)}` : ''}) associated with this ticket${c.comments ? `: ${c.comments}` : '.'}`,
    createdAt: c.transactionDate && Date.parse(c.transactionDate) < now ? c.transactionDate : at,
    createdBy: by,
    open: false,
    interaction: true,
    associatedId: c.activityNumber,
  }));
  return {
    patch: { activities: [...(t.activities ?? []), ...added] },
    interactionPatch: Object.fromEntries(fresh.map((c) => [c.activityNumber, { ticketId: t.ticketId, linkedTicketId: t.ticketId }])),
    audit: fresh.map((c) => ({ field: 'Activity Associated', next: `${c.activityNumber} - ${interactionTitle(c)}` })),
  };
}
