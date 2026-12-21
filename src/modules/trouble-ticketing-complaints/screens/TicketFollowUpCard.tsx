import { useState } from 'react';
import { Badge, Button, Card, Textarea } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { formatDateTime } from '../../../lib/format';
import { FOLLOW_UP_NOTE_MAX, canChangeFollowUp, followUpState, readFollowUp } from '../followUpModel';
import type { Ticket } from './ticketDetailModel';
import { useCanChangeTicket } from './ticketPermissions';
import { stripCountryCode } from '../../../components/domain/msisdnPickerModel';

interface Props {
  ticket: Ticket;
  onReschedule: () => void;
  onCancel: (reason?: string) => Promise<unknown> | void;
}

/** The follow-up scheduled on the ticket: when, what for, who set it; rescheduled or cancelled from here while the ticket is still being worked. */
export function TicketFollowUpCard({ ticket, onReschedule, onCancel }: Props) {
  const canAct = useCanChangeTicket();
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState('');
  const f = readFollowUp(ticket);
  if (!f) return null;
  // oxlint-disable-next-line react/purity -- overdue is a wall-clock question, asked again on every render
  const state = followUpState(f, Date.now());
  const changeable = canAct && canChangeFollowUp(ticket.status);

  const confirmCancel = async () => {
    await onCancel(reason);
    setCancelling(false);
    setReason('');
  };

  return (
    <Card className="p-5" aria-label="Scheduled Follow-Up">
      <h2 className="title title-md mb-3">Scheduled Follow-Up</h2>
      {/* The same rows as Overview: the name at the left, its value at the right, a rule between them. */}
      <div className="detail-grid text-[length:var(--fs-body)] md:grid-cols-1">
        <div className="split-nowrap row-rule gap-2 py-2.5">
          <span className="text-muted">Due</span>
          <span className="row gap-2">
            <time className="text-fg" dateTime={f.at}>{formatDateTime(f.at)}</time>
            <Badge variant={state === 'Overdue' ? 'danger' : 'info'}>{state}</Badge>
          </span>
        </div>
        <div className="split-nowrap row-rule gap-2 py-2.5">
          <span className="text-muted">Type</span>
          <span className="text-fg">{f.type}</span>
        </div>
        <div className="split-nowrap row-rule gap-2 py-2.5">
          <span className="text-muted">Scheduled By</span>
          <span className="text-fg text-right">{f.scheduledBy}<span className="caption-secondary block">{formatDateTime(f.scheduledAt)}</span></span>
        </div>
        <div className="split-nowrap row-rule gap-2 py-2.5">
          <span className="text-muted">Note</span>
          {f.note ? <span className="text-fg text-right">{stripCountryCode(f.note)}</span> : <span className="text-muted italic">No note.</span>}
        </div>
      </div>
      {/* The actions sit at the foot of the card. */}
      {changeable && (
        <div className="card-foot wrap-loose gap-2">
          <Button variant="secondary" size="sm" onClick={onReschedule}>Reschedule</Button>
          <Button variant="secondary" size="sm" onClick={() => setCancelling(true)}>Cancel Follow-Up</Button>
        </div>
      )}
      {!canChangeFollowUp(ticket.status) && <p className="caption-secondary mt-3">The ticket is {ticket.status.toLowerCase()}, so this follow-up can no longer be changed.</p>}
      {/* Cancelling is asked for in the side drawer, like every other change to the ticket. */}
      <Drawer
        open={cancelling}
        onClose={() => setCancelling(false)}
        title="Cancel Follow-Up"
        subtitle={`Ticket ${ticket.ticketId}`}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setCancelling(false)}>Keep Follow-Up</Button>
            <Button onClick={() => void confirmCancel()}>Cancel Follow-Up</Button>
          </div>
        }
      >
        <div className="stack gap-4">
          <p className="notice-info p-3">
            Follow-up: <strong>{f.type} on {formatDateTime(f.at)}</strong>
          </p>
          <Textarea label="Reason (Optional)" maxLength={FOLLOW_UP_NOTE_MAX} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
      </Drawer>
    </Card>
  );
}
