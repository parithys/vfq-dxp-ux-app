import { SHOW_DEMO_CONTENT } from '../../../data/synthetic/syntheticMarker';
import type { ReactNode } from 'react';
import { Button, Select, Card } from '@vfq-it-stack/dxp-ui';
import { TICKET_QUEUES } from '../../../data/reference/ticketReferenceData';
import { canChangeFollowUp, readFollowUp } from '../followUpModel';
import { canEscalate } from './ticketDetailModel';
import { isOffered } from '../ticketLifecycle';
import type { Activity, Ticket } from './ticketDetailModel';
import { useCanChangeTicket } from './ticketPermissions';
import { CURRENT_AGENT } from './ticketDetailActions';

interface Props {
  ticket: Ticket;
  terminal: boolean;
  pendingApproval: boolean;
  canResolve: boolean;
  canReassignQueue: boolean;
  openActivities: Activity[];
  withinReopenWindow: boolean;
  /** The reopen window in days, from the configured Create Ticket rules. */
  reopenWindowDays: number;
  reassignQueue: string;
  setReassignQueue: (v: string) => void;
  setEscalateOpen: (v: boolean) => void;
  setResolveOpen: (v: boolean) => void;
  setRetentionCloseOpen: (v: boolean) => void;
  setCancelOpen: (v: boolean) => void;
  setReopenOpen: (v: boolean) => void;
  assignToMe: () => void;
  /** The assignment is being saved: the button says so and cannot be pressed again. */
  assigning?: boolean;
  /** Re-fetches the network details of one of the ticket's services (in the Network Details card). Absent: not offered here. */
  refetchNetwork?: () => void;
  reassignQueueSubmit: () => void;
  /** WF-04: the owner starts work on an Assigned ticket. */
  startInvestigation: () => void;
  /** WF-12: opens Validate Resolution for a Solved ticket. */
  openValidate: () => void;
  /** WF-09: opens Return to Work for an Escalated ticket. */
  openReturnToWork: () => void;
  /** WF-06 / WF-07: opens Request Information or Put on Hold. */
  openPending: (mode: 'request' | 'hold') => void;
  /** WF-08: opens Resume for a pending ticket. */
  openResume: () => void;
  /** WF-10: opens Change Priority (supervisors: the roles that may reassign the queue). */
  openPriority: () => void;
  /** WF-16: opens Link Duplicate Ticket (the owner, or a supervisor). */
  openLink: () => void;
  closeTicket: () => void;
  /** Opens the Communication tab (the ticket's Send SMS). */
  openSms: () => void;
  /** Opens this ticket in the approval review, where it is returned or rejected (approvers only). */
  openApproval: () => void;
  canDecide: boolean;
  /** Opens the Schedule Follow-Up drawer (held by the page, which also shows the follow-up). */
  openFollowUp: () => void;
  /** Demo only: stands in for whatever sends a ticket to approval, which the prototype has no rule for. */
  sendToApproval?: () => void;
  /** Just the buttons, in one row, for a card that holds them (no card of its own, no heading). */
  bare?: boolean;
}

export function TicketActionsCard({
  ticket, terminal, pendingApproval, canResolve, canReassignQueue, openActivities, withinReopenWindow, reopenWindowDays,
  reassignQueue, setReassignQueue, setEscalateOpen, setResolveOpen, setRetentionCloseOpen, setCancelOpen, setReopenOpen,
  assignToMe, assigning = false, refetchNetwork, reassignQueueSubmit, startInvestigation, openValidate, openReturnToWork, openPending, openResume, openPriority, openLink, closeTicket, openSms, openApproval, canDecide, openFollowUp, sendToApproval, bare = false,
}: Props) {
  const canAct = useCanChangeTicket();
  if (!canAct) {
    return bare ? (
      <p className="caption-muted">Your role can view this ticket but not change it.</p>
    ) : (
      <Card className="p-4">
        <h2 className="title title-md mb-2">Actions</h2>
        <p className="caption-muted">Your role can view this ticket but not change it.</p>
      </Card>
    );
  }
  // Each action the ticket offers, with how much it matters now. The most important one that moves the ticket on comes first and is the primary button; the rest follow in order.
  // rank: lower is more important; lead: whether it may be the primary one (a reassignment, an escalation, a follow-up or a cancellation never leads).
  const actions: { key: string; rank: number; lead: boolean; render: (primary: boolean) => ReactNode }[] = [];
  const add = (key: string, rank: number, lead: boolean, render: (primary: boolean) => ReactNode) => actions.push({ key, rank, lead, render });
  const btn = (label: ReactNode, onClick: () => void, primary: boolean, disabled = false) => (
    <Button key={String(label)} variant={primary ? 'default' : 'secondary'} size="sm" onClick={onClick} disabled={disabled}>{label}</Button>
  );
  const open = !terminal && !pendingApproval;
  if (!ticket.assignedTo && open) add('assign', 1, true, (p) => btn(assigning ? 'Assigning…' : 'Assign to Me', assignToMe, p, assigning));
  if (refetchNetwork && !terminal) add('network', 2, false, (p) => btn('Re-fetch Network', refetchNetwork, p));
  if (isOffered(ticket, 'start-investigation') && ticket.assignedTo === CURRENT_AGENT) add('investigate', 1, true, (p) => btn('Start Investigation', startInvestigation, p));
  if (isOffered(ticket, 'resume')) add('resume', 2, true, (p) => btn(`Resume (${ticket.pending?.kind})`, openResume, p));
  if (isOffered(ticket, 'request-information')) add('request-information', 8, false, (p) => btn('Request Information', () => openPending('request'), p));
  if (isOffered(ticket, 'put-on-hold')) add('hold', 9, false, (p) => btn('Put on Hold', () => openPending('hold'), p));
  if (isOffered(ticket, 'return-to-work')) add('return-to-work', 2, true, (p) => btn('Return to Work', openReturnToWork, p));
  if (isOffered(ticket, 'validate-resolution')) add('validate', 2, true, (p) => btn(openActivities.length > 0 ? `Validate Resolution (${openActivities.length} open)` : 'Validate Resolution', openValidate, p));
  if (ticket.status === 'Completed') add('close', 3, true, (p) => btn('Close Ticket', () => (ticket.category === 'Disconnection' ? setRetentionCloseOpen(true) : closeTicket()), p));
  if (ticket.status === 'Closed') add('reopen', withinReopenWindow ? 4 : 20, withinReopenWindow, (p) => btn(withinReopenWindow ? 'Reopen' : 'Reopen (outside window)', () => (withinReopenWindow ? setReopenOpen(true) : undefined), p, !withinReopenWindow));
  if (pendingApproval && canDecide) {
    add('return', 5, true, (p) => btn('Return', openApproval, p));
    add('reject', 6, false, (p) => btn('Reject', openApproval, p));
  }
  if (canResolve && isOffered(ticket, 'resolve')) add('resolve', 7, true, (p) => btn('Resolve', () => setResolveOpen(true), p));
  if (canReassignQueue && open) {
    add('reassign', 10, false, () => (
      <div key="reassign" className={bare ? 'row' : 'row w-full'}>
        <div className={bare ? 'w-48' : 'min-w-0 flex-1'}>
          <Select aria-label="Reassign queue" value={reassignQueue} onChange={(e) => setReassignQueue(e.target.value)} placeholder="Reassign queue…" options={TICKET_QUEUES.map((q) => ({ value: q, label: q }))} />
        </div>
        <Button variant="secondary" size="sm" onClick={reassignQueueSubmit} disabled={!reassignQueue}>Reassign</Button>
      </div>
    ));
  }
  if (canReassignQueue && isOffered(ticket, 'change-priority')) add('priority', 16, false, (p) => btn('Change Priority', openPriority, p));
  if ((canReassignQueue || ticket.assignedTo === CURRENT_AGENT) && ticket.status !== 'Cancelled') add('link', 17, false, (p) => btn('Link Duplicate', openLink, p));
  if (canEscalate(ticket.status)) add('escalate', 11, false, (p) => btn('Escalate', () => setEscalateOpen(true), p));
  if (!terminal) add('sms', 12, true, (p) => btn('Send SMS', openSms, p));
  // A follow-up already scheduled is rescheduled or cancelled from its own card; only scheduling one is offered here.
  if (canChangeFollowUp(ticket.status) && !readFollowUp(ticket)) add('follow-up', 13, false, (p) => btn('Schedule Follow-up', openFollowUp, p));
  if (sendToApproval && SHOW_DEMO_CONTENT && isOffered(ticket, 'send-to-approval')) add('approval-test', 15, false, (p) => btn('Send to Approval (Test)', sendToApproval, p));
  if (open) add('cancel', 14, false, (p) => btn('Cancel Ticket', () => setCancelOpen(true), p));
  const ordered = [...actions].sort((a, b) => a.rank - b.rank);
  const lead = ordered.find((a) => a.lead);
  const shown = lead ? [lead, ...ordered.filter((a) => a !== lead)] : ordered;
  const buttons = (
    <div className="wrap-loose gap-2">
      {pendingApproval && (
        <Card className="card-surface w-full p-3 text-secondary">
          Pending approval decision - see the Approval Queue.
          {ticket.approvalDecision && (
            <p className="mt-1 text-[length:var(--fs-caption)]">
              Last decision: {ticket.approvalDecision}{ticket.approvalNotes ? ` - ${ticket.approvalNotes}` : ''}
            </p>
          )}
        </Card>
      )}
      {shown.map((a) => a.render(a === lead))}
      {ticket.status === 'Closed' && !withinReopenWindow && (
        <p className="w-full text-[length:var(--fs-caption)] text-danger">
          Outside the {reopenWindowDays}-day reopen window (RES-10) - raise a linked ticket instead.
        </p>
      )}
      {ticket.cancelReason && <p className="w-full text-[length:var(--fs-caption)] text-danger">Cancelled: {ticket.cancelReason}</p>}
    </div>
  );
  return bare ? (
    buttons
  ) : (
    <Card className="p-4">
      <h2 className="title title-md mb-2">Actions</h2>
      {buttons}
    </Card>
  );
}
