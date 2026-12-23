import { isOffered } from '../trouble-ticketing-complaints/ticketLifecycle';

// What the agent may do about a ticket the duplicate check found (BRSD ASC-01, P3 11.2). The ticket's own lifecycle rules decide: Reopen and Escalate are the P4 ticket page's actions, opened there;
// this only says whether each is on offer, and why not.

export type DuplicateAction = 'open' | 'reopen' | 'edit' | 'escalate';
export interface ActionState {
  available: boolean;
  reason?: string;
}

export interface DuplicateTicket {
  status: string;
  closedAt?: string | null;
  assignedTo?: string | null;
}

const MS_DAY = 86400000;

export function duplicateActions(t: DuplicateTicket, ctx: { canChange: boolean; isOwner: boolean; reopenWindowDays: number; now: number }): Record<DuplicateAction, ActionState> {
  const no = (reason: string): ActionState => ({ available: false, reason });
  const yes: ActionState = { available: true };
  const terminal = t.status === 'Closed' || t.status === 'Cancelled';
  const closedAt = t.closedAt ? Date.parse(t.closedAt) : NaN;
  const withinWindow = !Number.isNaN(closedAt) && ctx.now - closedAt <= ctx.reopenWindowDays * MS_DAY;
  return {
    open: yes,
    reopen: !ctx.canChange ? no('Your role cannot change tickets.')
      : t.status !== 'Closed' ? no(`Only a Closed ticket can be reopened; this one is ${t.status}.`)
      : !withinWindow ? no(`It was closed more than ${ctx.reopenWindowDays} days ago.`)
      : isOffered({ status: t.status }, 'reopen') ? yes : no('The ticket cannot be reopened.'),
    edit: !ctx.canChange ? no('Your role cannot change tickets.')
      : terminal ? no(`A ${t.status} ticket cannot be edited.`)
      : !ctx.isOwner ? no(t.assignedTo ? `Only the owner (${t.assignedTo}) can edit it.` : 'The ticket has no owner yet.')
      : yes,
    escalate: !ctx.canChange ? no('Your role cannot change tickets.')
      : isOffered({ status: t.status }, 'escalate') ? yes : no(`A ${t.status} ticket cannot be escalated.`),
  };
}
