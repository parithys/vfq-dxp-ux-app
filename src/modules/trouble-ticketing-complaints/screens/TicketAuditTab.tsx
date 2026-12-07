import { formatDateTime } from '../../../lib/format';
import { Button, EmptyState } from '@vfq-it-stack/dxp-ui';
import { downloadCsv } from '../../../engines/csvExport';
import type { AuditRecord } from './ticketDetailModel';

interface Props {
  canSeeAudit: boolean;
  auditRecords: AuditRecord[];
  ticketId: string;
}

// BRSD AUD-01.2: the agent who may see the audit trail can also export it.
export function TicketAuditTab({ canSeeAudit, auditRecords, ticketId }: Props) {
  return canSeeAudit ? (
    <div className="space-y-2">
      {auditRecords.length === 0 && <EmptyState compact message="No audit events yet." />}
      {auditRecords.length > 0 && (
        <div className="actions-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => downloadCsv(`${ticketId}-audit-trail.csv`, auditRecords.map((a) => ({ Field: a.fieldModified, 'New Value': a.newValue, User: a.employeeUser, Timestamp: a.timestamp })))}
          >
            Export (CSV)
          </Button>
        </div>
      )}
      {auditRecords.map((a) => (
        <div key={a.auditId} className="text-[length:var(--fs-caption)] row-rule pb-1">
          <span className="text-fg">{a.fieldModified} → {a.newValue}</span>
          <span className="block text-muted">{a.employeeUser} · {formatDateTime(a.timestamp)}</span>
        </div>
      ))}
    </div>
  ) : (
    <p className="text-secondary">Audit trail is role-restricted from this persona.</p>
  );
}
