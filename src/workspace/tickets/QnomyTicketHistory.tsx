import { badgeVariantFor } from '../../lib/statusTone';
import { emptyListMessage, useListFilters } from '../shared/useListFilters';
import { useRestrictedCustomers } from '../../hooks/useRestrictedCustomers';
import { useMemo, useState } from 'react';

import { mobileMatches, purposeOfVisit } from '../../engines/qnomyQueueEngine';
import { Badge, type Column, DataTable, ErrorBanner, PageHeader, TabStrip } from '@vfq-it-stack/dxp-ui';
import { useAppSelector } from '../../stores/hooks';
import { PERIODS, periodStart } from '../../modules/trouble-ticketing-complaints/ticketDashboardModel';
import type { Period } from '../../modules/trouble-ticketing-complaints/ticketDashboardModel';
import { useEntityError, useEntityLoading, useEntityRecords } from '../../services/entityHooks';

interface QTicketHistoryRecord {
  qTicketId: string;
  kioskMobileNumber: string | null;
  customerId: string | null;
  journeyCode: string | null;
  queueName: string | null;
  status: string;
  handledByUserId: string | null;
  releasedAt: string | null;
  taskType?: string | null;
}

interface CustomerLite {
  customerId: string;
  name: string;
  phone?: string;
}

// The ticket PLUS the customer facts resolved for it, computed once per row.
//
// Not a `render` callback on the DataTable column, which was the first
// version of this: DataTable's own column renderer gives `render` absolute
// priority over `linkTo` on the same column (see DataTable.tsx - `render` is
// checked first and short-circuits the link branch entirely), so a column
// defining both silently loses its link. Precomputing the name and the
// customer id it should link to - as plain fields DataTable can read directly
// off the row - is what lets the Customer Name column use `linkTo` at all.
interface DisplayRow extends QTicketHistoryRecord {
  customerName: string;
  customerLinkId?: string;
}

// One interaction (customer-activities record) in the agent's Interaction History. A field the record does not hold stays empty (shown as a dash), never guessed.
interface InteractionRecord {
  activityNumber: string;
  agentId?: string | null;
  transactionDate?: string | null;
  type?: string | null;
  interactionType?: string | null;
  comments?: string | null;
  status?: string | null;
  resolutionCode?: string | null;
  sentBy?: string | null;
  lastUpdatedBy?: string | null;
  deliveryStatus?: string | null;
  commsType?: string | null;
}

interface InteractionRow {
  activityNumber: string;
  created: string;
  type: string;
  interactionType: string;
  description: string;
  status: string;
  resolutionCode: string;
  owner: string;
  sentBy: string;
  lastUpdatedBy: string;
  deliveryStatus: string;
  commsType: string;
}

const DASH = '—';
type Section = 'tickets' | 'interactions';
const SECTIONS: { key: Section; label: string }[] = [{ key: 'tickets', label: 'Ticket History' }, { key: 'interactions', label: 'Interaction History' }];

// Local, matching eligibilityEngine.ts's own private formatDate - this
// codebase's one existing precedent for a date formatter keeps it unexported
// and per-file rather than centralised, so a second one for this page
// follows the same shape rather than introducing a new convention.
function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// A period's start is worked out from the viewer's LOCAL date parts (periodStart), the same parts the release time is DISPLAYED with, so a row never shows
// "27/09/2026" while being excluded from "Today" because a UTC comparison disagreed.

// Stable identity for "not loaded yet", so the useMemo chains below don't
// invalidate every render on a fresh `?? []` literal before the API layer's cache
// has anything to give them - the store fallback is here rather than at each
// call site because both `tickets` and `customers` need the exact same fix.
const EMPTY: never[] = [];

// The Qnomy Ticket History page - what the "Customers Served" counter in the
// top bar links to (PersonaSwitcher.tsx). That pill answered "how many", with
// nowhere to go to see WHICH ones; this is that destination.
//
// A direct top-level route (see router.tsx), not a registered product-line
// screen - the same family as /tasks and /profile, reached from a header
// control rather than the sidebar or a journey card. See
// feature-catalogue.json's workspace.qnomy-ticket-history entry, which
// carries no screenIds for the same reason those two don't.
//
// Scoped to the LOGGED-IN AGENT, not the active persona - a role can be
// switched mid-session without the person behind it changing, and it is the
// agent's own servicing history this page shows. See SessionReferenceNumbers'
// handleFinish/handleAbandon for where handledByUserId is written; it is
// never cleared once set, unlike agentInDxpSessionId, which still nulls on
// release because it answers a different, session-scoped question.
export function QnomyTicketHistory() {
  const staffUserId = useAppSelector((s) => s.auth.profile?.userId) ?? null;
  const tickets = (useEntityRecords('qtickets') ?? EMPTY) as unknown as QTicketHistoryRecord[];
  const customers = (useEntityRecords('customers') ?? EMPTY) as unknown as CustomerLite[];
  const loading = useEntityLoading('qtickets');
  const loadError = useEntityError('qtickets');

  const [view, setView] = useState<Period>('day');
  const [section, setSection] = useState<Section>('tickets');
  const activities = (useEntityRecords('customer-activities') ?? EMPTY) as unknown as InteractionRecord[];
  const agents = (useEntityRecords('users-agents') ?? EMPTY) as unknown as { userId: string; firstName: string; lastName: string }[];

  // MY released tickets only - Waiting/Fed-to-Agent rows have no releasedAt
  // yet (they are the live queue, not history) and a ticket someone ELSE
  // handled has a different handledByUserId. Newest release first: the
  // agent's most recent interaction is what they are most likely checking on.
  //
  // Customer name/link resolved HERE, once per ticket, rather than in a
  // column `render` - see DisplayRow's own note on why that matters for
  // `linkTo`. "Unknown Customer", not "Not on file": every row here already
  // went through a real interaction (it was released, not merely queued), so
  // the only reason a number resolves to nobody is that it was never a
  // Vodafone number - the same fallback the assignment toast uses for the
  // identical case (SessionReferenceNumbers' ticketToastRows).
  const mine = useMemo<DisplayRow[]>(
    () =>
      tickets
        .filter((t) => t.handledByUserId === staffUserId && t.releasedAt)
        .sort((a, b) => String(b.releasedAt).localeCompare(String(a.releasedAt)))
        .map((t) => {
          const matched = t.kioskMobileNumber ? customers.find((c) => mobileMatches(t.kioskMobileNumber, c.phone)) : undefined;
          return { ...t, customerName: matched?.name ?? 'Unknown Customer', customerLinkId: matched?.customerId };
        }),
    [tickets, customers, staffUserId]
  );
  // A ticket whose customer is in a protected segment this role may not see is left out (and counted), never drawn: nothing is shown until the
  // customers are known.
  const guard = useRestrictedCustomers();
  const { visible: myHistory } = useMemo(() => guard.filter(mine, (t) => t.customerLinkId), [guard, mine]);

  const [now] = useState(() => new Date());
  // One list per calendar period (Today, This Week, This Month, This Quarter, This Year); each INCLUDES the shorter ones, so the periods nest.
  const rowsByPeriod = useMemo(
    () =>
      Object.fromEntries(
        PERIODS.map((p) => [p.key, myHistory.filter((t) => new Date(t.releasedAt!).getTime() >= periodStart(p.key, now) && new Date(t.releasedAt!).getTime() <= now.getTime())])
      ) as Record<Period, DisplayRow[]>,
    [myHistory, now]
  );

  // Search and filters over the period that is open.
  const list = useListFilters(rowsByPeriod[view], {
    searchText: (t) => [t.qTicketId, t.customerName, purposeOfVisit(t), t.status, t.queueName].filter(Boolean).join(' '),
    placeholder: 'Search by ticket number, customer or task type',
    searchLeft: true,
    fillSearch: true,
    filters: [
      { key: 'task', label: 'Task Type', value: (t) => purposeOfVisit(t) },
      { key: 'status', label: 'Ticket Status', value: (t) => t.status },
    ],
  });

  // MY interactions: the ones the signed-in agent handled, newest first. Owner is the agent's name from the staff directory (their id when it is not listed).
  const interactions = useMemo<InteractionRow[]>(() => {
    const owner = agents.find((a) => a.userId === staffUserId);
    const ownerName = owner ? `${owner.firstName} ${owner.lastName}` : (staffUserId ?? DASH);
    return activities
      .filter((a) => staffUserId && a.agentId === staffUserId)
      .sort((a, b) => String(b.transactionDate ?? '').localeCompare(String(a.transactionDate ?? '')))
      .map((a) => ({
        activityNumber: a.activityNumber,
        created: a.transactionDate ?? '',
        type: a.type ?? 'Interaction',
        interactionType: a.interactionType ?? DASH,
        description: a.comments ?? DASH,
        status: a.status ?? DASH,
        resolutionCode: a.resolutionCode ?? DASH,
        owner: ownerName,
        sentBy: a.sentBy ?? DASH,
        lastUpdatedBy: a.lastUpdatedBy ?? DASH,
        deliveryStatus: a.deliveryStatus ?? DASH,
        commsType: a.commsType ?? DASH,
      }));
  }, [activities, agents, staffUserId]);
  const interactionList = useListFilters(interactions, {
    searchText: (r) => [r.activityNumber, r.type, r.interactionType, r.description, r.status, r.resolutionCode, r.owner].join(' '),
    placeholder: 'Search by activity number, type or description',
    searchLeft: true,
    fillSearch: true,
    filters: [
      { key: 'interactionType', label: 'Interaction Type', value: (r) => (r.interactionType === DASH ? undefined : r.interactionType) },
      { key: 'status', label: 'Status', value: (r) => (r.status === DASH ? undefined : r.status) },
    ],
  });
  const interactionColumns: Column<InteractionRow>[] = [
    { key: 'created', header: 'Created', render: (r) => (r.created ? `${formatDate(r.created)} ${formatTime(r.created)}` : DASH), sortValue: (r) => r.created },
    { key: 'activityNumber', header: 'Activity #' },
    { key: 'type', header: 'Type' },
    { key: 'interactionType', header: 'Interaction Type' },
    { key: 'description', header: 'Description' },
    { key: 'status', header: 'Status', render: (r) => (r.status === DASH ? DASH : <Badge variant={badgeVariantFor(r.status)}>{r.status}</Badge>), sortValue: (r) => r.status },
    { key: 'resolutionCode', header: 'Resolution Code' },
    { key: 'owner', header: 'Owner' },
    { key: 'sentBy', header: 'Sent By' },
    { key: 'lastUpdatedBy', header: 'Last Updated by' },
    { key: 'deliveryStatus', header: 'Delivery Status' },
    { key: 'commsType', header: 'Type of Comms' },
  ];

  const columns: Column<DisplayRow>[] = [
    { key: 'qTicketId', header: 'Ticket Number' },
    {
      key: 'customerName',
      header: 'Customer Name',
      // No `render` on this one - see DisplayRow's note. Plain field +
      // linkTo is what lets DataTable's own Link branch fire.
      linkTo: (t) => (t.customerLinkId ? `/customer/${t.customerLinkId}` : undefined),
    },
    {
      key: 'taskType',
      header: 'Interaction / Task Type',
      render: (t) => purposeOfVisit(t),
      sortValue: (t) => purposeOfVisit(t),
    },
    { key: 'date', header: 'Date', render: (t) => formatDate(t.releasedAt!), sortValue: (t) => t.releasedAt ?? '' },
    { key: 'time', header: 'Time', render: (t) => formatTime(t.releasedAt!), sortValue: (t) => t.releasedAt ?? '' },
    {
      key: 'status',
      header: 'Ticket Status',
      render: (t) => <Badge variant={badgeVariantFor(t.status)}>{t.status}</Badge>,
    },
  ];

  const table = (rows: DisplayRow[], emptyMessage: string) => (
    <DataTable<DisplayRow>
      columns={columns}
      rows={rows}
      rowKey={(t) => t.qTicketId}
      emptyMessage={emptyMessage}
      loading={loading || !guard.ready}
    />
  );

  // Today / Last 30 Days narrows the same ticket list, so it is a filter: the pill switcher, not the tab strip.
  const views = PERIODS.map((p) => ({ key: p.key, label: `${p.label} (${rowsByPeriod[p.key].length})` }));

  return (
    <div className="p-8">
      <PageHeader title={<>My Ticket History</>} description={<>
        Qnomy queue tickets you have completed or abandoned. Defaults to today; switch to a longer period for the
        fuller record.
      </>} />
      <ErrorBanner message={loadError} />
      <TabStrip items={SECTIONS} active={section} onChange={setSection} label="History" />
      {section === 'tickets' ? (
        <>
          <TabStrip variant="filter" items={views} active={view} onChange={setView} label="Ticket Period" />
          <div className="pt-4">
            {list.toolbar}
            {table(list.rows, emptyListMessage(list.narrowed, `No tickets handled ${PERIODS.find((p) => p.key === view)?.label.toLowerCase()} yet.`))}
          </div>
        </>
      ) : (
        <div className="pt-4">
          {interactionList.toolbar}
          <DataTable<InteractionRow>
            columns={interactionColumns}
            rows={interactionList.rows}
            rowKey={(r) => r.activityNumber}
            emptyMessage={emptyListMessage(interactionList.narrowed, 'No interactions handled yet.')}
          />
        </div>
      )}
    </div>
  );
}
