import { useState } from 'react';
import { Badge, Button, Card, CLOCK, Icon, Modal, Textarea } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { FOLLOW_UP_NOTE_MAX, canChangeFollowUp, followUpState, readFollowUp } from '../followUpModel';
import type { Ticket } from './ticketDetailModel';
import { useCanChangeTicket } from './ticketPermissions';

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
      <div className="row-between gap-3 mb-3">
        <div className="row">
          <span className="detail-icon-tile icon-tile"><Icon path={CLOCK} className="icon-sm" /></span>
          <h2 className="title title-md">Scheduled Follow-Up</h2>
        </div>
        {changeable && (
          <div className="row gap-2">
            <Button variant="secondary" size="sm" onClick={onReschedule}>Reschedule</Button>
            <Button variant="secondary" size="sm" onClick={() => setCancelling(true)}>Cancel Follow-Up</Button>
          </div>
        )}
      </div>
      <div className="fact-grid">
        <div className="fact-row">
          <span className="eyebrow">Due</span>
          <span className="row gap-2 body-text font-semibold">
            <time dateTime={f.at}>{formatDateTime(f.at)}</time>
            <Badge variant={state === 'Overdue' ? 'danger' : 'info'}>{state}</Badge>
          </span>
        </div>
        <div className="fact-row">
          <span className="eyebrow">Type</span>
          <span className="body-text font-semibold">{f.type}</span>
        </div>
        <div className="fact-row">
          <span className="eyebrow">Scheduled By</span>
          <span className="body-text font-semibold">{f.scheduledBy}<span className="caption-secondary block">{formatDateTime(f.scheduledAt)}</span></span>
        </div>
      </div>
      <div className="fact-row mt-3">
        <span className="eyebrow">Note</span>
        <span className="body-text">{f.note ?? <span className="caption-secondary">No note.</span>}</span>
      </div>
      {!canChangeFollowUp(ticket.status) && <p className="caption-secondary mt-3">The ticket is {ticket.status.toLowerCase()}, so this follow-up can no longer be changed.</p>}
      <Modal
        open={cancelling}
        onClose={() => setCancelling(false)}
        title="Cancel Follow-Up"
        subtitle={`${f.type} on ${formatDateTime(f.at)}`}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setCancelling(false)}>Keep Follow-Up</Button>
            <Button onClick={() => void confirmCancel()}>Cancel Follow-Up</Button>
          </div>
        }
      >
        <Textarea label="Reason (Optional)" maxLength={FOLLOW_UP_NOTE_MAX} value={reason} onChange={(e) => setReason(e.target.value)} />
      </Modal>
    </Card>
  );
}
