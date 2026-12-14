import { COMMON_CONTACT_FEATURE } from '../../engines/navigationEngine';
import { canUseFeature } from '../../engines/personaEngine';

/**
 * A Draft is an order saved part-way through a connection journey, so only a role that may create connections (the grant the journey's route requires) has any to resume.
 * A role without it (the Manager/Approver) is not shown Drafts in its Orders lists or Status filter.
 */
export const canSeeDraftOrders = (personaId: string): boolean => canUseFeature(personaId, COMMON_CONTACT_FEATURE);

export const withoutHiddenDrafts = <T extends { status: string }>(orders: readonly T[], personaId: string): T[] =>
  canSeeDraftOrders(personaId) ? [...orders] : orders.filter((o) => o.status !== 'Draft');

/** The status an order holds while it waits on an approver. */
export const AWAITING_APPROVAL = 'Submitted for Approval';

/** The orders the signed-in agent SUBMITTED - nobody else's, whatever the role. A Draft is not a submitted order: it lives on the Draft Orders page only. Nobody signed in owns nothing. */
const ownOrdersFor = <T extends { status: string; createdBy?: string }>(orders: readonly T[], _personaId: string, userId: string | undefined): T[] =>
  orders.filter((o) => userId !== undefined && o.createdBy === userId && o.status !== 'Draft');

/**
 * My Orders: the agent's own submitted orders (never Drafts), except those still waiting on an approver - they are listed under Pending Approval, and "Submitted for Approval" is not a status of this list.
 * One definition for the Orders list, its filters, the dashboard count and every screen that says "my orders".
 */
export const myOrdersFor = <T extends { status: string; createdBy?: string }>(orders: readonly T[], personaId: string, userId: string | undefined): T[] =>
  ownOrdersFor(orders, personaId, userId).filter((o) => o.status !== AWAITING_APPROVAL);

/** Pending Approval: the agent's own orders that are awaiting a decision from another authorised role. */
export const pendingApprovalOf = <T extends { status: string; createdBy?: string }>(orders: readonly T[], personaId: string, userId: string | undefined): T[] =>
  ownOrdersFor(orders, personaId, userId).filter((o) => o.status === AWAITING_APPROVAL);
