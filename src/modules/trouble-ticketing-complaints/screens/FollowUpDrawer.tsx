import { useState } from 'react';
import { Button, DateInput, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { FOLLOW_UP_NOTE_MAX, FOLLOW_UP_TYPES, followUpAt, followUpProblem, readFollowUp } from '../followUpModel';
import type { FollowUpType } from '../followUpModel';
import { timeOptions } from '../ticketCallbackModel';
import type { Ticket } from './ticketDetailModel';

const pad = (n: number) => String(n).padStart(2, '0');
// The held follow-up's date and time as the agent's local "YYYY-MM-DD" and "HH:MM".
const localParts = (iso: string) => {
  const d = new Date(iso);
  return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
};

interface Props {
  ticket: Ticket & { fieldVendor?: string | null };
  open: boolean;
  onClose: () => void;
  onSave: (input: { type: FollowUpType; at: string; note?: string }) => Promise<unknown> | void;
}

/** Schedule a follow-up or a customer callback on the ticket (what kind, a future date and time, and an optional note), or reschedule the one it holds. */
export function FollowUpDrawer({ ticket, open, onClose, onSave }: Props) {
  const kept = readFollowUp(ticket);
  const start = kept ? localParts(kept.at) : { date: '', time: '' };
  const [type, setType] = useState<FollowUpType>(kept?.type ?? 'Callback');
  const [date, setDate] = useState(start.date);
  const [time, setTime] = useState(start.time);
  const [note, setNote] = useState(kept?.note ?? '');
  const [tried, setTried] = useState(false);
  const at = followUpAt(date, time);
  // oxlint-disable-next-line react/purity -- "in the future" is a wall-clock question, asked again on every render
  const problem = followUpProblem(at, Date.now());

  const save = async () => {
    setTried(true);
    if (problem) return;
    await onSave({ type, at, note });
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={kept ? 'Reschedule Follow-Up' : 'Schedule Follow-Up'}
      subtitle={`Ticket ${ticket.ticketId}`}
      footer={
        <div className="actions-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => void save()} disabled={!at}>{kept ? 'Reschedule' : 'Schedule Follow-Up'}</Button>
        </div>
      }
    >
      <form className="stack" aria-label="Follow-up" onSubmit={(e) => { e.preventDefault(); void save(); }}>
        <p className="caption-secondary">Complaint reason: {ticket.actualIssue ?? '-'} · Field vendor: {ticket.fieldVendor ?? '-'}</p>
        <Select label="Action Type" value={type} onChange={(e) => setType(e.target.value as FollowUpType)} options={FOLLOW_UP_TYPES.map((t) => ({ value: t, label: t }))} />
        <div className="fields fields-2">
          <DateInput label="Date" format="iso" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Select label="Time (24-Hour)" required tintedPanel value={time} onChange={(e) => setTime(e.target.value)} options={timeOptions(kept ? start.time : undefined)} />
        </div>
        {tried && problem && <p role="alert" className="notice-danger">{problem}</p>}
        <Textarea label="Note (Optional)" placeholder="Why the follow-up, or what to check…" maxLength={FOLLOW_UP_NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} />
        <p className="caption-muted">Shown on the ticket and written to its activity history and audit trail.</p>
      </form>
    </Drawer>
  );
}
