import { useState } from 'react';
import { Button, CARD_IDLE, CARD_SELECTED, DateInput, Select, SelectedTick, Textarea } from '@vfq-it-stack/dxp-ui';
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
        <div className="stack gap-2" role="radiogroup" aria-label="Action Type">
          <span className="text-[length:var(--fs-label)] text-fg">Action Type</span>
          <div className="wrap-loose gap-2">
            {FOLLOW_UP_TYPES.map((t) => {
              const on = t === type;
              return (
                <button key={t} type="button" role="radio" aria-checked={on} onClick={() => setType(t)} className={`option-card px-5 py-3 text-left ${on ? CARD_SELECTED : CARD_IDLE}`}>
                  {on && <SelectedTick />}
                  <span className={on ? 'font-semibold text-fg' : 'text-fg'}>{t}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="fields fields-2">
          <DateInput label="Date" format="iso" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Select label="Time (24-Hour)" required tintedPanel value={time} onChange={(e) => setTime(e.target.value)} options={timeOptions(kept ? start.time : undefined)} />
        </div>
        {tried && problem && <p role="alert" className="notice-danger">{problem}</p>}
        <Textarea label="Note (Optional)" placeholder="Why the follow-up, or what to check…" maxLength={FOLLOW_UP_NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} />
      </form>
    </Drawer>
  );
}
