import { useMemo } from 'react';
import { Badge, DataTable } from '@vfq-it-stack/dxp-ui';
import type { Column } from '@vfq-it-stack/dxp-ui';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDateTime } from '../../../lib/format';
import { emptyListMessage, useListFilters } from '../../../workspace/shared/useListFilters';
import { useEntityRecords } from '../../../services/entityHooks';
import { useAppSelector } from '../../../stores/hooks';
import { activityRows, type ActivityRow, type ActivityTicket, type IntegrationRecord, type InteractionRecord } from '../ticketRecordsModel';

export type { ActivityTicket };
const DETAIL = '/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications';
const DASH = '—';

/** All Activities: one list of everything done on the agent's tickets, with search and Type and Status filters. */
export function AllActivitiesTab({ tickets, currentAgent }: { tickets: ActivityTicket[]; currentAgent: string }) {
  const messages = (useEntityRecords('osb-notifications') ?? []) as unknown as IntegrationRecord[];
  const interactions = (useEntityRecords('customer-activities') ?? []) as unknown as InteractionRecord[];
  const agents = (useEntityRecords('users-agents') ?? []) as unknown as { userId: string; firstName: string; lastName: string }[];
  const me = useAppSelector((s) => s.auth.profile?.name);
  const rows = useMemo(() => {
    const byId = new Map(agents.map((a) => [a.userId.toLowerCase(), `${a.firstName} ${a.lastName}`]));
    // "Current Agent" is how the app records the signed-in agent on a ticket; it is shown as that agent's name.
    const nameOf = (actor: string) => (actor === currentAgent ? (me ?? actor) : (byId.get(actor.toLowerCase()) ?? actor));
    return activityRows(tickets, messages, interactions, nameOf);
  }, [tickets, messages, interactions, agents, me, currentAgent]);
  const list = useListFilters(rows, {
    searchText: (r) => [r.activityNumber, r.type, r.status, r.owner, r.ticketId].join(' '),
    placeholder: 'Search by activity number, type, owner or ticket',
    searchLeft: true,
    fillSearch: true,
    filters: [
      { key: 'type', label: 'Type', value: (r) => r.type },
      { key: 'status', label: 'Status', value: (r) => (r.status === DASH ? undefined : r.status) },
    ],
  });
  const columns: Column<ActivityRow>[] = [
    { key: 'activityNumber', header: 'Activity #' },
    { key: 'ticketId', header: 'Ticket #', linkTo: (r) => `${DETAIL}?id=${encodeURIComponent(r.ticketId)}` },
    { key: 'type', header: 'Type' },
    { key: 'at', header: 'Created', render: (r) => (r.at ? formatDateTime(r.at) : DASH), sortValue: (r) => r.at },
    { key: 'status', header: 'Status', render: (r) => (r.status === DASH ? DASH : <Badge variant={badgeVariantFor(r.status)}>{r.status}</Badge>), sortValue: (r) => r.status },
    { key: 'owner', header: 'Owner' },
  ];
  return (
    <div className="pt-4">
      {list.toolbar}
      <DataTable<ActivityRow> columns={columns} rows={list.rows} rowKey={(r) => r.id} emptyMessage={emptyListMessage(list.narrowed, 'No activities on your tickets yet.')} />
    </div>
  );
}
