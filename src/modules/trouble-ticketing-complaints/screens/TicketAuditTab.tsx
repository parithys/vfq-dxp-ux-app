import { useMemo } from 'react';
import { DataTable, EmptyState, Button } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { downloadCsv } from '../../../engines/csvExport';
import type { Activity, AuditRecord } from './ticketDetailModel';

interface Props {
  activities: Activity[];
  auditRecords: AuditRecord[];
  ticketId: string;
}

interface Row {
  id: string;
  at: string;
  by: string;
  change: string;
  recorded: boolean;
}

// Every change and automatic update on the ticket (its activities), plus every audit-trail record; "Recorded" marks the ones also written to the audit trail
// (an audit record with the same timestamp). BRSD AUD-01.2: the trail can be exported.
export function TicketAuditTab({ activities, auditRecords, ticketId }: Props) {
  const rows = useMemo<Row[]>(() => {
    const stamps = new Set(auditRecords.map((a) => new Date(a.timestamp).getTime()));
    const fromActivities = activities.map((a, i) => ({ id: `act-${i}`, at: a.createdAt, by: a.createdBy, change: a.description, recorded: stamps.has(new Date(a.createdAt).getTime()) }));
    const covered = new Set(activities.map((a) => new Date(a.createdAt).getTime()));
    const fromAudit = auditRecords
      .filter((a) => !covered.has(new Date(a.timestamp).getTime()))
      .map((a) => ({ id: a.auditId, at: a.timestamp, by: a.employeeUser, change: `${a.fieldModified} → ${a.newValue}`, recorded: true }));
    return [...fromActivities, ...fromAudit].sort((x, y) => y.at.localeCompare(x.at));
  }, [activities, auditRecords]);

  if (rows.length === 0) return <EmptyState compact message="No audit events yet." />;
  return (
    <div className="stack">
      {/* The explanation and the export on one row. */}
      <div className="split-top gap-4">
        <p className="text-secondary">Every change and automatic update is logged for the life of the ticket and also written to the audit trail.</p>
        <Button variant="secondary" size="sm" className="shrink-0" onClick={() => downloadCsv(`${ticketId}-audit-trail.csv`, rows.map((r) => ({ When: formatDateTime(r.at), By: r.by, Change: r.change, Audit: r.recorded ? 'Recorded' : '-' })))}>
          Export (CSV)
        </Button>
      </div>
      <DataTable<Row>
        columns={[
          { key: 'at', header: 'When', render: (r) => formatDateTime(r.at) },
          { key: 'by', header: 'By' },
          { key: 'change', header: 'Change' },
          { key: 'recorded', header: 'Audit', render: (r) => (r.recorded ? 'Recorded' : '–'), sortValue: (r) => (r.recorded ? 1 : 0) },
        ]}
        rows={rows}
        rowKey={(r) => r.id}
      />
    </div>
  );
}
