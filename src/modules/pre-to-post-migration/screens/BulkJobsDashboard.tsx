import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDateTime } from '../../../lib/format';
import { Badge, DataTable, ErrorBanner, PageHeader } from '@vfq-it-stack/dxp-ui';
import { emptyListMessage, useListFilters } from '../../../workspace/shared/useListFilters';
import { useEntityError, useEntityRecords, useKindPending } from '../../../services/entityHooks';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

interface BulkJob {
  bulkOrderId: string;
  jobType?: string;
  method?: string;
  msisdn?: string;
  orderIdReference?: string;
  promotionId?: string;
  billLimit?: number;
  overallStatus: string;
  updatedAt?: string;
}

// SCR-183: Bulk Jobs / Bulk Processing screen (TM Bulk Batch List Applet) -
// backend orchestration-status screen shared with the Enterprise/IoT bulk
// adjustment screens (Pattern 17); BR-273: Pre2Post migration orders progress
// asynchronously to Complete via this job queue (job type "PreToPost").
export function BulkJobsDashboard() {
  const jobs = (useEntityRecords('bulk-activation-orders') ?? []) as unknown as BulkJob[];
  const loading = useKindPending('bulk-activation-orders'); // true until the list has arrived, so the table never flashes "empty" first
  const loadError = useEntityError('bulk-activation-orders');
  const list = useListFilters(jobs, {
    searchText: (j) => [j.bulkOrderId, j.jobType, j.method, j.msisdn, j.orderIdReference, j.promotionId, j.overallStatus].filter(Boolean).join(' '),
    placeholder: 'Search by job #, MSISDN, reference or promotion',
    filters: [
      { key: 'type', label: 'Job Type', value: (j) => j.jobType ?? j.method },
      { key: 'status', label: 'Status', value: (j) => j.overallStatus },
    ],
  });

  return (
    <div className="p-8">
      <PageHeader title={<>Bulk Jobs</>} description={<>TM Bulk Batch List Applet - backend bulk processing job status.</>} />
      <ErrorBanner message={loadError} />
      {list.toolbar}
      <DataTable<BulkJob>
        columns={[
          { key: 'bulkOrderId', header: 'Job #' },
          { key: 'jobType', header: 'Job Type', render: (r) => r.jobType ?? r.method ?? '-' },
          { key: 'msisdn', header: 'MSISDN / Reference', render: (r) => (r.msisdn ? toLocalMsisdn(r.msisdn) : r.orderIdReference ?? '-') },
          { key: 'promotionId', header: 'Promotion' },
          { key: 'overallStatus', header: 'Status', render: (r) => <Badge variant={badgeVariantFor(r.overallStatus)}>{r.overallStatus}</Badge> },
          { key: 'updatedAt', header: 'Updated', render: (r) => (r.updatedAt ? formatDateTime(r.updatedAt) : '-') },
        ]}
        rows={list.rows}
        rowKey={(r) => r.bulkOrderId}
        emptyMessage={emptyListMessage(list.narrowed, 'No bulk jobs.')}
        loading={loading}
      />
    </div>
  );
}
