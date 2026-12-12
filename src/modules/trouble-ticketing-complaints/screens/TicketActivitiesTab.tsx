import { useState } from 'react';
import { Badge, Button, DataTable, DateInput, EmptyState, Input, Modal, Select } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { CALLBACK_STATUSES } from '../ticketCallbackModel';
import type { Activity, CallbackStatus } from './ticketDetailModel';

interface Props {
  activities: Activity[];
  closeActivity: (index: number) => void;
  addManualActivity: (text: string, dueAt?: string) => Promise<unknown> | void;
  addCallback: (at: string, title?: string) => Promise<unknown> | void;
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
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const dueOk = dueTime === '' ? dueDate === '' : TIME.test(dueTime) && dueDate !== '';
  const due = dueDate && TIME.test(dueTime) ? `${dueDate}T${dueTime}` : '';
  const [again, setAgain] = useState<Row | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const validTime = TIME.test(time);

  const create = async () => {
    if (!title.trim()) return;
    if (type === 'Callback') {
      if (!due) return;
      await addCallback(due, title);
    } else {
      await addManualActivity(title, due || undefined);
    }
    setTitle('');
    setDueDate('');
    setDueTime('');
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
      <div className="wrap-loose gap-2 items-end">
        <div className="w-40">
          <Select aria-label="Activity type" value={type} onChange={(e) => setType(e.target.value as (typeof TYPES)[number])} options={TYPES.map((t) => ({ value: t, label: t }))} />
        </div>
        <div className="min-w-0 flex-1">
          <Input aria-label="Activity title" placeholder="Activity title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
      </div>
      <div className="wrap-loose gap-2 items-end">
        <DateInput aria-label="Due date" format="iso" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <div className="w-28">
          <Input aria-label="Due time (HH:MM)" placeholder="HH:MM" inputMode="numeric" maxLength={5} value={dueTime} onChange={(e) => setDueTime(e.target.value)} error={dueTime && !TIME.test(dueTime) ? 'Use HH:MM.' : undefined} />
        </div>
        <Button onClick={() => void create()} disabled={!title.trim() || !dueOk || (type === 'Callback' && !due)}>Create Activity</Button>
      </div>
      {rows.length === 0 ? (
        <EmptyState compact message="No activities logged yet." />
      ) : (
        <DataTable<Row>
          columns={[
            { key: 'created', header: 'Created', render: (r) => formatDateTime(r.activity.createdAt), sortValue: (r) => r.activity.createdAt },
            { key: 'type', header: 'Type', render: (r) => (r.activity.callback ? 'Callback' : r.activity.type === 'Auto' ? 'Auto' : 'General'), sortValue: (r) => (r.activity.callback ? 'Callback' : r.activity.type) },
            { key: 'activity', header: 'Activity', render: (r) => r.activity.description, sortValue: (r) => r.activity.description },
            { key: 'due', header: 'Due', render: (r) => { const d = r.activity.callback?.at ?? r.activity.dueAt; return d ? formatDateTime(d) : '–'; }, sortValue: (r) => r.activity.callback?.at ?? r.activity.dueAt ?? '' },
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
