import { useMemo, useState } from 'react';
import { Badge, Button, DataTable, DateInput, Modal, PageHeader, Select, TabStrip } from '@vfq-it-stack/dxp-ui';
import { useNavigate, useSearchParams } from '../../../lib/router';
import { formatDateTime } from '../../../lib/format';
import { useEntityOps, useEntityRecords } from '../../../services/entityHooks';
import { useAction } from '../../../stores/hooks';
import { notificationActions } from '../../../stores/notificationSlice';
import { useRestrictedCustomers } from '../../../hooks/useRestrictedCustomers';
import { FOLLOW_UP_VIEWS, followUpRows, newCallbackActivity, timeOptions } from '../ticketCallbackModel';
import type { FollowUpRow, FollowUpView } from '../ticketCallbackModel';
import type { Activity } from './ticketDetailModel';
import { AllActivitiesTab } from './AllActivitiesTab';
import type { ActivityTicket } from './AllActivitiesTab';

const CURRENT_AGENT = 'Current Agent';
const DETAIL = '/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications';

interface Ticket {
  ticketId: string;
  customerId: string;
  category: string;
  assignedTo?: string | null;
  activities?: Activity[];
}

type PageTab = 'follow-ups' | 'activities';
const PAGE_TABS: { key: PageTab; label: string }[] = [{ key: 'follow-ups', label: 'Callbacks & Follow-Ups' }, { key: 'activities', label: 'All Activities' }];

/** My Callback / Follow-Up: the agent's to-dos and callbacks (Done, Pending, Missed) across their tickets, each opening its ticket. */
export function FollowUpsPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const records = useEntityRecords('trouble-tickets');
  const all = useMemo(() => (records ?? []) as unknown as Ticket[], [records]);
  const guard = useRestrictedCustomers();
  const mine = useMemo(() => guard.filter(all, (t) => t.customerId).visible.filter((t) => t.assignedTo === CURRENT_AGENT), [guard, all]);
  const customerRecords = useEntityRecords('customers');
  const rows = useMemo(() => {
    const nameOf = new Map(((customerRecords ?? []) as unknown as { customerId: string; name?: string }[]).map((c) => [c.customerId, c.name]));
    return followUpRows(mine).map((r) => ({ ...r, customerName: nameOf.get(r.customerId) ?? r.customerId }));
  }, [mine, customerRecords]);
  const tab: PageTab = params.get('tab') === 'activities' ? 'activities' : 'follow-ups';
  const raw = params.get('view');
  const view: FollowUpView | 'all' = FOLLOW_UP_VIEWS.some((v) => v.key === raw) ? (raw as FollowUpView) : 'all';
  const shown = view === 'all' ? rows : rows.filter((r) => r.view === view);
  // Request Another Callback: a new Scheduled callback on the same ticket, at the date and time the agent gives.
  const { updateRecord, createRecord } = useEntityOps();
  const pushToast = useAction(notificationActions.pushToast);
  const [again, setAgain] = useState<FollowUpRow | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
  const requestAgain = async () => {
    const t = mine.find((x) => x.ticketId === again?.ticketId);
    if (!t || !date || !validTime) return;
    const at = new Date(`${date}T${time}`).toISOString();
    await updateRecord('trouble-tickets', 'ticketId', t.ticketId, { activities: [...(t.activities ?? []), newCallbackActivity(at, 'Scheduled', CURRENT_AGENT)] });
    await createRecord('audit-trail', { auditId: `AUD-TT-${Date.now().toString().slice(-6)}`, recordType: 'Ticket', recordId: t.ticketId, employeeUser: CURRENT_AGENT, fieldModified: 'Callback', newValue: `Scheduled - ${date} ${time}`, timestamp: new Date().toISOString() });
    pushToast('success', `Callback scheduled on ${t.ticketId}.`);
    setAgain(null);
    setDate('');
    setTime('');
  };

  return (
    <div className="p-8">
      <PageHeader bleed level={1} title="My Callback / Follow-Up" description="Your to-dos and callbacks across the tickets assigned to you." />
      <TabStrip items={PAGE_TABS} active={tab} onChange={(k) => setParams(k === 'follow-ups' ? {} : { tab: k })} label="Follow-Up Sections" />
      {tab === 'activities' ? <AllActivitiesTab tickets={mine as unknown as ActivityTicket[]} currentAgent={CURRENT_AGENT} /> : (
      <>
      <TabStrip
        variant="filter"
        label="Follow-Up Views"
        items={[{ key: 'all' as const, label: `All (${rows.length})` }, ...FOLLOW_UP_VIEWS.map((v) => ({ key: v.key, label: `${v.label} (${rows.filter((r) => r.view === v.key).length})` }))]}
        active={view}
        onChange={(k) => setParams(k === 'all' ? {} : { view: k })}
      />
      <div className="pt-4">
      <DataTable<FollowUpRow & { id: string; customerName: string }>
        columns={[
          { key: 'ticketId', header: 'Ticket #', linkTo: (r) => `${DETAIL}?id=${encodeURIComponent(r.ticketId)}` },
          { key: 'customerName', header: 'Customer Name', linkTo: (r) => `/customer/${r.customerId}` },
          { key: 'category', header: 'Category' },
          { key: 'type', header: 'Type', render: (r) => (r.view === 'todo' ? 'To Do' : 'Callback'), sortValue: (r) => (r.view === 'todo' ? 'To Do' : 'Callback') },
          { key: 'description', header: 'Description' },
          { key: 'at', header: 'Date', render: (r) => formatDateTime(r.at) },
          { key: 'status', header: 'Status', render: (r) => <Badge variant={r.view === 'done' ? 'success' : r.view === 'missed' ? 'danger' : 'warning'}>{r.status}</Badge> },
          { key: 'action', header: 'Action', sortable: false, render: (r: FollowUpRow) => (r.view === 'todo' ? null : <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); setAgain(r); }}>Request Another Callback</Button>) },
        ]}
        rows={shown.map((r) => ({ ...r, id: r.key }))}
        rowKey={(r) => r.key}
        onRowClick={(r) => navigate(`${DETAIL}?id=${encodeURIComponent(r.ticketId)}`)}
        emptyMessage={`No ${view === 'all' ? '' : `${FOLLOW_UP_VIEWS.find((v) => v.key === view)?.label.toLowerCase()} `}items.`}
      />
      </div>
      </>
      )}
      <Modal
        open={!!again}
        onClose={() => setAgain(null)}
        title="Request Another Callback"
        subtitle={again ? `${again.ticketId} · ${again.description}` : undefined}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setAgain(null)}>Cancel</Button>
            <Button onClick={() => void requestAgain()} disabled={!date || !validTime}>Schedule Callback</Button>
          </div>
        }
      >
        <div className="fields fields-2 time-pick-room">
          <DateInput label="Callback Date" format="iso" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Select label="Callback Time (24-Hour)" required tintedPanel value={time} onChange={(e) => setTime(e.target.value)} options={timeOptions()} />
        </div>
      </Modal>
    </div>
  );
}
