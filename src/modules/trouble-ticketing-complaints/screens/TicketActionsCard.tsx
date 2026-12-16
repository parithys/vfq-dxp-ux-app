import { Button, Select, Card } from '@vfq-it-stack/dxp-ui';
import { TICKET_QUEUES } from '../../../data/reference/ticketReferenceData';
import { canChangeFollowUp, readFollowUp } from '../followUpModel';
import { canEscalate } from './ticketDetailModel';
import type { Activity, Ticket } from './ticketDetailModel';
import { useCanChangeTicket } from './ticketPermissions';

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
  reassignQueueSubmit: () => void;
  complete: () => void;
  closeTicket: () => void;
  /** Opens the Communication tab (the ticket's Send SMS). */
  openSms: () => void;
  /** Opens this ticket in the approval review, where it is returned or rejected (approvers only). */
  openApproval: () => void;
  canDecide: boolean;
  /** Opens the Schedule Follow-Up drawer (held by the page, which also shows the follow-up). */
  openFollowUp: () => void;
}

export function TicketActionsCard({
  ticket, terminal, pendingApproval, canResolve, canReassignQueue, openActivities, withinReopenWindow, reopenWindowDays,
  reassignQueue, setReassignQueue, setEscalateOpen, setResolveOpen, setRetentionCloseOpen, setCancelOpen, setReopenOpen,
  assignToMe, reassignQueueSubmit, complete, closeTicket, openSms, openApproval, canDecide, openFollowUp,
}: Props) {
  const canAct = useCanChangeTicket();
  if (!canAct) {
    return (
      <Card className="p-4">
        <h2 className="title title-md mb-2">Actions</h2>
        <p className="caption-muted">Your role can view this ticket but not change it.</p>
      </Card>
    );
  }
  return (
    <Card className="p-4">
      <h2 className="title title-md mb-2">Actions</h2>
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
        {pendingApproval && canDecide && (
          <>
            <Button variant="secondary" size="sm" onClick={openApproval}>Return</Button>
            <Button variant="secondary" size="sm" onClick={openApproval}>Reject</Button>
          </>
        )}
        {!ticket.assignedTo && !terminal && !pendingApproval && (
          <Button size="sm" onClick={assignToMe}>Assign to Me</Button>
        )}
        {canReassignQueue && !terminal && !pendingApproval && (
          <div className="row w-full">
            <div className="min-w-0 flex-1">
              <Select aria-label="Reassign queue" value={reassignQueue} onChange={(e) => setReassignQueue(e.target.value)} placeholder="Reassign queue…" options={TICKET_QUEUES.map((q) => ({ value: q, label: q }))} />
            </div>
            <Button variant="secondary" size="sm" onClick={reassignQueueSubmit} disabled={!reassignQueue}>Reassign</Button>
          </div>
        )}
        {canEscalate(ticket.status) && (
          <Button variant="secondary" size="sm" onClick={() => setEscalateOpen(true)}>Escalate</Button>
        )}
        {canResolve && !terminal && !pendingApproval && ticket.status !== 'Solved' && ticket.status !== 'Completed' && (
          <Button variant="secondary" size="sm" onClick={() => setResolveOpen(true)}>Resolve</Button>
        )}
        {ticket.status === 'Solved' && (
          <Button variant="secondary" size="sm" onClick={complete} disabled={openActivities.length > 0}>
            {openActivities.length > 0 ? `Complete (${openActivities.length} open)` : 'Complete'}
          </Button>
        )}
        {ticket.status === 'Completed' && ticket.category === 'Disconnection' && (
          <Button size="sm" onClick={() => setRetentionCloseOpen(true)}>Close Ticket</Button>
        )}
        {ticket.status === 'Completed' && ticket.category !== 'Disconnection' && (
          <Button size="sm" onClick={() => closeTicket()}>Close Ticket</Button>
        )}
        {ticket.status === 'Closed' && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => (withinReopenWindow ? setReopenOpen(true) : undefined)}
            disabled={!withinReopenWindow}
          >
            {withinReopenWindow ? 'Reopen' : 'Reopen (outside window)'}
          </Button>
        )}
        {ticket.status === 'Closed' && !withinReopenWindow && (
          <p className="w-full text-[length:var(--fs-caption)] text-danger">
            Outside the {reopenWindowDays}-day reopen window (RES-10) - raise a linked ticket instead.
          </p>
        )}
        {!terminal && <Button variant="secondary" size="sm" onClick={openSms}>Send SMS</Button>}
        {canChangeFollowUp(ticket.status) && <Button variant="secondary" size="sm" onClick={openFollowUp}>{readFollowUp(ticket) ? 'Reschedule Follow-up' : 'Schedule Follow-up'}</Button>}
        {!terminal && !pendingApproval && (
          <Button variant="secondary" size="sm" onClick={() => setCancelOpen(true)}>Completed</Button>
        )}
        {ticket.cancelReason && <p className="w-full text-[length:var(--fs-caption)] text-danger">Cancelled: {ticket.cancelReason}</p>}
      </div>
    </Card>
  );
}
