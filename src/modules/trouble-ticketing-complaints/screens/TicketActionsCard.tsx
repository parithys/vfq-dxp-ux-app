import { Button, Select, Card } from '@vfq-it-stack/dxp-ui';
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
}

export function TicketActionsCard({
  ticket, terminal, pendingApproval, canResolve, canReassignQueue, openActivities, withinReopenWindow, reopenWindowDays,
  reassignQueue, setReassignQueue, setEscalateOpen, setResolveOpen, setRetentionCloseOpen, setCancelOpen, setReopenOpen,
  assignToMe, reassignQueueSubmit, complete, closeTicket, openSms, openApproval, canDecide,
}: Props) {
  const canAct = useCanChangeTicket();
  if (!canAct) {
    return (
      <Card className="p-5">
        <h2 className="title title-md mb-3">Actions</h2>
        <p className="caption-muted">Your role can view this ticket but not change it.</p>
      </Card>
    );
  }
  return (
    <Card className="p-5">
      <h2 className="title title-md mb-3">Actions</h2>
      <div className="stack gap-2">
        {pendingApproval && (
          <Card className="card-surface p-3 text-secondary">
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
            <Button variant="secondary" className="w-full justify-center" onClick={openApproval}>Return</Button>
            <Button variant="secondary" className="w-full justify-center" onClick={openApproval}>Reject</Button>
          </>
        )}
        {!ticket.assignedTo && !terminal && !pendingApproval && (
          <Button className="w-full justify-center" onClick={assignToMe}>Assign to Me</Button>
        )}
        {canReassignQueue && !terminal && !pendingApproval && (
          <div className="stack gap-2">
            <Select aria-label="Reassign queue" value={reassignQueue} onChange={(e) => setReassignQueue(e.target.value)} placeholder="Reassign queue…" options={['FL Agents', 'Complaints Team'].map((q) => ({ value: q, label: q }))} />
            <Button variant="secondary" className="w-full justify-center" onClick={reassignQueueSubmit} disabled={!reassignQueue}>Reassign</Button>
          </div>
        )}
        {canEscalate(ticket.status) && (
          <Button variant="secondary" className="w-full justify-center" onClick={() => setEscalateOpen(true)}>Escalate</Button>
        )}
        {canResolve && !terminal && !pendingApproval && ticket.status !== 'Solved' && ticket.status !== 'Completed' && (
          <Button variant="secondary" className="w-full justify-center" onClick={() => setResolveOpen(true)}>Resolve</Button>
        )}
        {ticket.status === 'Solved' && (
          <Button variant="secondary" className="w-full justify-center" onClick={complete} disabled={openActivities.length > 0}>
            {openActivities.length > 0 ? `Complete (${openActivities.length} open)` : 'Complete'}
          </Button>
        )}
        {ticket.status === 'Completed' && ticket.category === 'Disconnection' && (
          <Button className="w-full justify-center" onClick={() => setRetentionCloseOpen(true)}>Close Ticket</Button>
        )}
        {ticket.status === 'Completed' && ticket.category !== 'Disconnection' && (
          <Button className="w-full justify-center" onClick={() => closeTicket()}>Close Ticket</Button>
        )}
        {ticket.status === 'Closed' && (
          <Button
            variant="secondary"
            className="w-full justify-center"
            onClick={() => (withinReopenWindow ? setReopenOpen(true) : undefined)}
            disabled={!withinReopenWindow}
          >
            {withinReopenWindow ? 'Reopen' : 'Reopen (outside window)'}
          </Button>
        )}
        {ticket.status === 'Closed' && !withinReopenWindow && (
          <p className="text-[length:var(--fs-caption)] text-danger">
            Outside the {reopenWindowDays}-day reopen window (RES-10) - raise a linked ticket instead.
          </p>
        )}
        {!terminal && <Button variant="secondary" className="w-full justify-center" onClick={openSms}>Send SMS</Button>}
        {!terminal && !pendingApproval && (
          <Button variant="secondary" className="w-full justify-center" onClick={() => setCancelOpen(true)}>Cancel ticket</Button>
        )}
        {ticket.cancelReason && <p className="text-[length:var(--fs-caption)] text-danger">Cancelled: {ticket.cancelReason}</p>}
      </div>
    </Card>
  );
}
