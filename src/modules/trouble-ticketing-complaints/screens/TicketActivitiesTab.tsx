import { useState } from 'react';
import { Badge, Button, DataTable, DateInput, EmptyState, Input, Label, Modal, Select } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { CALLBACK_STATUSES } from '../ticketCallbackModel';
import type { Activity, CallbackStatus } from './ticketDetailModel';

interface Props {
  activities: Activity[];
  closeActivity: (index: number) => void;
  addManualActivity: (text: string, dueAt?: string, activityAt?: string) => Promise<unknown> | void;
  addCallback: (at: string, title?: string, status?: CallbackStatus, dueAt?: string) => Promise<unknown> | void;
  setCallbackStatusOf: (index: number, status: CallbackStatus) => void;
}

interface Row {
  index: number;
  activity: Activity;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const TYPES = ['General', 'Callback'] as const;

// BRSD TT-001-VEW-03/04/05: create an activity under the ticket, view every activity on it, and for a callback record its status and ask for another one.
export function TicketActivitiesTab({ activities, closeActivity, addManualActivity, addCallback, setCallbackStatusOf }: Props) {
  const [type, setType] = useState<(typeof TYPES)[number]>('General');
  const [title, setTitle] = useState('');
  const [actDate, setActDate] = useState('');
  const [actTime, setActTime] = useState('');
  const [dueDate, setDueDate] = useState('');
  // The activity's own date and time (required); the due date is optional and ends that day.
  const activityAt = actDate && TIME.test(actTime) ? `${actDate}T${actTime}` : '';
  const due = dueDate ? `${dueDate}T23:59` : '';
  const [again, setAgain] = useState<Row | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const validTime = TIME.test(time);

  const canCreate = !!title.trim() && !!activityAt;
  const dirty = !!(title || actDate || actTime || dueDate);
  const reset = () => { setTitle(''); setActDate(''); setActTime(''); setDueDate(''); };

  const create = async () => {
    if (!canCreate) return;
    if (type === 'Callback') await addCallback(activityAt, title, undefined, due || undefined);
    else await addManualActivity(title, due || undefined, activityAt);
    reset();
  };

  const scheduleAgain = async () => {
    if (!again || !date || !validTime) return;
    await addCallback(`${date}T${time}`, again.activity.description);
    setAgain(null);
    setDate('');
    setTime('');
  };

  const rows: Row[] = activities.map((activity, index) => ({ index, activity })).sort((a, b) => b.activity.createdAt.localeCompare(a.activity.createdAt));

  return (
    <div className="stack">
      {/* One form, labelled field by field: what it is, what it is called, and (a callback must have one) when it is due. */}
      <form className="activity-form" aria-label="Create Activity" onSubmit={(e) => { e.preventDefault(); if (canCreate) void create(); }}>
        <h3 className="caption-heading">Create Activity</h3>
        <div className="activity-form-main">
          <Select label="Type" required value={type} onChange={(e) => setType(e.target.value as (typeof TYPES)[number])} options={TYPES.map((t) => ({ value: t, label: t }))} />
          <Input label="Activity" required watermark="Enter activity details..." value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="fields fields-2">
          {/* The activity's date and its time are one required answer, so they share one label. */}
          <div className="stack gap-1" role="group" aria-labelledby="activity-when-label">
            <Label id="activity-when-label" className="text-[length:var(--fs-label)] text-fg">Date &amp; Time<span className="text-[var(--field-border-error)]" aria-hidden="true"> *</span></Label>
            <div className="row gap-2">
              <div className="min-w-0 flex-1"><DateInput aria-label="Activity date" format="iso" required value={actDate} onChange={(e) => setActDate(e.target.value)} /></div>
              <div className="w-24"><Input aria-label="Activity time (HH:MM)" required watermark="HH:MM" inputMode="numeric" maxLength={5} value={actTime} onChange={(e) => setActTime(e.target.value)} error={actTime && !TIME.test(actTime) ? 'Use HH:MM.' : undefined} /></div>
            </div>
          </div>
          <DateInput label="Due (Optional)" format="iso" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="actions-end">
          {dirty && <Button type="button" variant="secondary" onClick={reset}>Clear</Button>}
          <Button type="submit" disabled={!canCreate}>Create Activity</Button>
        </div>
      </form>
      {rows.length === 0 ? (
        <EmptyState compact message="No activities logged yet." />
      ) : (
        <DataTable<Row>
          columns={[
            { key: 'created', header: 'Created', render: (r) => formatDateTime(r.activity.createdAt), sortValue: (r) => r.activity.createdAt },
            { key: 'type', header: 'Type', render: (r) => (r.activity.callback ? 'Callback' : r.activity.type === 'Auto' ? 'Auto' : 'General'), sortValue: (r) => (r.activity.callback ? 'Callback' : r.activity.type) },
            { key: 'activity', header: 'Activity', render: (r) => r.activity.description, sortValue: (r) => r.activity.description },
            { key: 'when', header: 'Date & Time', render: (r) => { const d = r.activity.activityAt ?? r.activity.callback?.at; return d ? formatDateTime(d) : '–'; }, sortValue: (r) => r.activity.activityAt ?? r.activity.callback?.at ?? '' },
            { key: 'due', header: 'Due', render: (r) => (r.activity.dueAt ? formatDateTime(r.activity.dueAt) : '–'), sortValue: (r) => r.activity.dueAt ?? '' },
            {
              key: 'status',
              header: 'Status',
              sortable: false,
              render: (r) =>
                r.activity.callback ? (
                  <div className="row">
                    <div className="w-40">
                      <Select aria-label={`Callback status for ${r.activity.description}`} value={r.activity.callback.status} onChange={(e) => setCallbackStatusOf(r.index, e.target.value as CallbackStatus)} options={CALLBACK_STATUSES.map((s) => ({ value: s, label: s }))} />
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => setAgain(r)}>Another Callback</Button>
                  </div>
                ) : r.activity.open ? (
                  <Button variant="secondary" size="sm" onClick={() => closeActivity(r.index)}>Close</Button>
                ) : (
                  <Badge variant="filled-neutral">Closed</Badge>
                ),
            },
          ]}
          rows={rows}
          rowKey={(r) => String(r.index)}
        />
      )}
      <Modal
        open={!!again}
        onClose={() => setAgain(null)}
        title="Another Callback"
        subtitle={again?.activity.description}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setAgain(null)}>Cancel</Button>
            <Button onClick={() => void scheduleAgain()} disabled={!date || !validTime}>Schedule Callback</Button>
          </div>
        }
      >
        <div className="fields fields-2">
          <DateInput label="Callback Date" format="iso" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Input label="Callback Time (HH:MM)" required placeholder="14:30" inputMode="numeric" maxLength={5} value={time} onChange={(e) => setTime(e.target.value)} error={time && !validTime ? 'Use 24-hour HH:MM.' : undefined} />
        </div>
      </Modal>
    </div>
  );
}
