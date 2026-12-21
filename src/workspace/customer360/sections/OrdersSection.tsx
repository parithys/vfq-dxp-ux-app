import { badgeVariantFor } from '../../../lib/statusTone';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';
import { emptyListMessage, recordText, recordValue, useListFilters } from '../../shared/useListFilters';
import { useNavigate } from '../../../lib/router';
import { DataTable, Badge } from '@vfq-it-stack/dxp-ui';
import { useAppSelector } from '../../../stores/hooks';
import { withoutHiddenDrafts } from '../../../modules/order-management/draftVisibility';
import type { Customer360Data } from '../../../engines/customer360Engine';

// Same underlying `orders` records the cross-customer Orders workspace
// shows, filtered to this customer by customer360Engine - not a separate
// data source, so there's nothing to keep in sync.
export function OrdersSection({ data }: { data: Customer360Data }) {
  const navigate = useNavigate();
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const list = useListFilters(withoutHiddenDrafts(data.orders as { status: string }[], personaId) as typeof data.orders, {
    searchText: (r) => recordText(r, ['orderId', 'orderType', 'msisdn', 'status']),
    placeholder: 'Search by order #, type or MSISDN',
    filters: [
      { key: 'type', label: 'Order Type', value: (r) => recordValue(r, 'orderType') },
      { key: 'status', label: 'Status', value: (r) => recordValue(r, 'status') },
    ],
  });
  return (
    <>
    {list.toolbar}
    <DataTable
      rows={list.rows}
      rowKey={(r) => String(r.orderId)}
      emptyMessage={emptyListMessage(list.narrowed, 'No orders on file for this customer.')}
      onRowClick={(r) => navigate(`/order-management/order-approval-detail-attachments-order-details-activities-a?id=${r.orderId}`)}
      columns={[
        { key: 'orderId', header: 'Order #' },
        { key: 'orderType', header: 'Type' },
        { key: 'msisdn', header: 'MSISDN', render: (r) => (r.msisdn ? toLocalMsisdn(String(r.msisdn)) : '-') },
        { key: 'totalQAR', header: 'Total (QAR)' },
        {
          key: 'status',
          header: 'Status',
          render: (r) => <Badge variant={badgeVariantFor(String(r.status))}>{String(r.status)}</Badge>,
        },
      ]}
    />
    </>
  );
}
