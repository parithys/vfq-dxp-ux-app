import { useState } from 'react';
import { Button, DateInput, Input, Select } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { formatDateTime } from '../../../lib/format';
import { FOLLOW_UP_TYPES, clearFollowUp, followUpAt, readFollowUp, saveFollowUp } from '../followUpModel';
import type { FollowUpType } from '../followUpModel';
import type { Ticket } from './ticketDetailModel';

/** Schedule a follow-up or a customer callback on a ticket: what kind, and when. Kept in this browser as a reminder; nothing is sent. */
export function FollowUpDrawer({ ticket, open, onClose }: { ticket: Ticket & { fieldVendor?: string | null }; open: boolean; onClose: () => void }) {
  const [kept, setKept] = useState(() => readFollowUp(window.localStorage, ticket.ticketId));
  const [type, setType] = useState<FollowUpType>(kept?.type ?? 'Callback');
  const [date, setDate] = useState(kept?.at.slice(0, 10) ?? '');
  const [time, setTime] = useState(kept?.at.slice(11) ?? '');
  const at = followUpAt(date, time);
  const timeBad = time !== '' && !followUpAt('2000-01-01', time);

  const set = () => {
    if (!at) return;
    saveFollowUp(window.localStorage, ticket.ticketId, { type, at });
    setKept({ type, at });
  };
  const clear = () => {
    clearFollowUp(window.localStorage, ticket.ticketId);
    setKept(null);
    setDate('');
    setTime('');
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Schedule Follow-Up"
      subtitle={`Ticket ${ticket.ticketId}`}
      footer={
        <div className="actions-end">
          <Button variant="secondary" onClick={clear} disabled={!kept && !date && !time}>Clear Reminder</Button>
          <Button onClick={set} disabled={!at}>Set Reminder</Button>
        </div>
      }
    >
      <div className="stack">
        <h3 className="caption-heading">Schedule Follow-Up or Customer Callback</h3>
        <p className="caption-secondary">Complaint reason: {ticket.actualIssue ?? '-'} · Field vendor: {ticket.fieldVendor ?? '-'}</p>
        <Select label="Action Type" value={type} onChange={(e) => setType(e.target.value as FollowUpType)} options={FOLLOW_UP_TYPES.map((t) => ({ value: t, label: t }))} />
        <div className="fields fields-2">
          <DateInput label="Date" format="iso" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label="Time (HH:MM)" required watermark="HH:MM" inputMode="numeric" maxLength={5} value={time} onChange={(e) => setTime(e.target.value)} error={timeBad ? 'Use HH:MM, 24-hour.' : undefined} />
        </div>
        {kept && <p role="status" className="notice-success">{kept.type} reminder set for {formatDateTime(kept.at)}.</p>}
        <p className="caption-muted">Saved locally in this browser. No automatic phone call, notification or backend task is created.</p>
      </div>
    </Drawer>
  );
}
