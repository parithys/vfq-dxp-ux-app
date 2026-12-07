import { formatDateTime } from '../../../lib/format';
import { useState } from 'react';
import { EmptyState, Badge, Button, DateInput, Input, Select } from '@vfq-it-stack/dxp-ui';
import { CALLBACK_STATUSES } from '../ticketCallbackModel';
import type { Activity, CallbackStatus } from './ticketDetailModel';

interface Props {
  activities: Activity[];
  closeActivity: (index: number) => void;
  activityText: string;
  setActivityText: (v: string) => void;
  addManualActivity: () => void;
  callbackAt: string;
  setCallbackAt: (v: string) => void;
  callbackStatus: CallbackStatus;
  setCallbackStatus: (v: CallbackStatus) => void;
  addCallback: () => void;
  setCallbackStatusOf: (index: number, status: CallbackStatus) => void;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export function TicketActivitiesTab({ activities, closeActivity, activityText, setActivityText, addManualActivity, callbackAt, setCallbackAt, callbackStatus, setCallbackStatus, addCallback, setCallbackStatusOf }: Props) {
  // The callback's date (the design system's date field) and time (HH:MM) are held here and handed up as one local date-time once both are valid.
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const combine = (d: string, t: string) => setCallbackAt(d && TIME.test(t) ? `${d}T${t}` : '');
  return (
      <div className="space-y-3">
        {activities.length === 0 && <EmptyState compact message="No activities logged yet." />}
        {activities.map((a, i) => (
          <div key={i} className="row-between row-rule pb-2">
            <div>
              <span className="body-text">{a.description}</span>
              <span className="block caption-muted">{a.callback ? 'Callback' : a.type} · {a.createdBy} · {formatDateTime(a.createdAt)}</span>
            </div>
            {a.callback ? (
              <div className="w-40">
                <Select aria-label={`Callback status for activity ${i + 1}`} value={a.callback.status} onChange={(e) => setCallbackStatusOf(i, e.target.value as CallbackStatus)} options={CALLBACK_STATUSES.map((s) => ({ value: s, label: s }))} />
              </div>
            ) : a.open ? (
              <Button variant="secondary" size="sm" onClick={() => closeActivity(i)}>Close</Button>
            ) : (
              <Badge variant="filled-neutral">Closed</Badge>
            )}
          </div>
        ))}
        <div className="flex gap-2 pt-2">
          <Input aria-label="Log a manual activity" placeholder="Log a manual activity…" value={activityText} onChange={(e) => setActivityText(e.target.value)} className="flex-1" />
          <Button variant="secondary" onClick={addManualActivity} disabled={!activityText.trim()}>Add</Button>
        </div>
        <div className="pt-2">
          <h3 className="caption-heading mb-1">Record a Callback</h3>
          <div className="wrap-loose gap-2 items-end">
            <DateInput label="Callback Date" format="iso" value={date} onChange={(e) => { setDate(e.target.value); combine(e.target.value, time); }} />
            <Input label="Callback Time (HH:MM)" placeholder="14:30" inputMode="numeric" maxLength={5} value={time} onChange={(e) => { setTime(e.target.value); combine(date, e.target.value); }} error={time && !TIME.test(time) ? 'Use the 24-hour format, e.g. 14:30.' : undefined} />
            <div className="w-40">
              <Select label="Status" value={callbackStatus} onChange={(e) => setCallbackStatus(e.target.value as CallbackStatus)} options={CALLBACK_STATUSES.map((s) => ({ value: s, label: s }))} />
            </div>
            <Button variant="secondary" onClick={() => { addCallback(); setDate(''); setTime(''); }} disabled={!callbackAt}>Add Callback</Button>
          </div>
        </div>
      </div>
  );
}
