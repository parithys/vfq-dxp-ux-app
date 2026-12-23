import { useMemo, useState } from 'react';
import { Badge, Button, DataTable, EmptyState, Icon, IC_LOCK, SearchField, Select } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { downloadCsv } from '../../../engines/csvExport';
import { useEntityRecords } from '../../../services/entityHooks';
import { auditTrailRows, filterAuditRows, type AuditRow, type RecordTicket } from '../ticketRecordsModel';
import type { AuditRecord } from './ticketDetailModel';

interface Props {
  ticket: RecordTicket;
  auditRecords: AuditRecord[];
  /** Whether this role may export the audit trail (BRSD AUD-01: permitted roles only). */
  canExport?: boolean;
}

interface Agent {
  userId: string;
  firstName: string;
  lastName: string;
  email?: string;
  alias?: string;
  jobTitle?: string;
}

const ACTORS = [
  { value: '', label: 'All Actors' },
  { value: 'User', label: 'Users' },
  { value: 'System', label: 'System' },
];

// BRSD AUD-01: every change to the ticket record, field by field, with the value it replaced. Read-only (nothing here edits or removes a record);
// searchable, filterable by actor and field, and exportable (AUD-01.2).
export function TicketAuditTab({ ticket, auditRecords, canExport = true }: Props) {
  const agents = useEntityRecords<Agent>('users-agents');
  const [q, setQ] = useState('');
  const [actorType, setActorType] = useState<'' | 'User' | 'System'>('');
  const [field, setField] = useState('');

  const rows = useMemo(() => {
    const list = agents ?? [];
    const byKey = new Map<string, Agent>();
    for (const a of list) for (const key of [a.userId, `${a.firstName} ${a.lastName}`, a.email, a.alias]) if (key) byKey.set(key.toLowerCase(), a);
    // A role is the one the staff directory gives the actor; an actor it does not list has no recorded role.
    const roleOf = (actor: string) => byKey.get(actor.toLowerCase())?.jobTitle;
    const nameOf = (id: string) => { const a = byKey.get(id.toLowerCase()); return a ? `${a.firstName} ${a.lastName}` : id; };
    return auditTrailRows(ticket, auditRecords, roleOf, nameOf);
  }, [ticket, auditRecords, agents]);

  const fields = useMemo(() => [...new Set(rows.map((r) => r.field))].sort(), [rows]);
  const shown = useMemo(() => filterAuditRows(rows, q, actorType, field), [rows, q, actorType, field]);
  const filtered = !!(q || actorType || field);

  if (rows.length === 0) return <EmptyState compact message="No audit events yet." />;
  return (
    <div className="stack">
      <div className="split-top gap-4">
        <p className="row gap-2 text-secondary">
          <Icon path={IC_LOCK} className="icon-sm shrink-0" />
          Read-only record of every change to this ticket, kept for its whole life.
        </p>
        {canExport && (
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0"
            onClick={() => downloadCsv(`${ticket.ticketId}-audit-trail.csv`, shown.map((r) => ({ Timestamp: formatDateTime(r.at), Actor: r.actor, 'Actor Type': r.actorType, Role: r.role, 'Field / Action': r.field, 'Previous Value': r.previous, 'New Value': r.next })))}
          >
            Export (CSV)
          </Button>
        )}
      </div>
      <div className="audit-filters">
        <SearchField aria-label="Search the audit trail" placeholder="Search by actor, role, field or value…" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} />
        <Select aria-label="Actor type" value={actorType} onChange={(e) => setActorType(e.target.value as '' | 'User' | 'System')} options={ACTORS} />
        <Select aria-label="Field or action" value={field} onChange={(e) => setField(e.target.value)} options={[{ value: '', label: 'All Fields' }, ...fields.map((f) => ({ value: f, label: f }))]} />
      </div>
      <p className="caption-secondary" aria-live="polite">{filtered ? `${shown.length} of ${rows.length} changes` : `${rows.length} changes`}</p>
      <DataTable<AuditRow>
        dense
        columns={[
          { key: 'at', header: 'Timestamp', render: (r) => <time dateTime={r.at} className="whitespace-nowrap">{formatDateTime(r.at)}</time>, sortValue: (r) => r.at },
          {
            key: 'actor',
            header: 'Actor',
            render: (r) => (
              <span className="stack items-start gap-1">
                <span>{r.actor}</span>
                <Badge variant={r.actorType === 'System' ? 'filled-neutral' : 'info'}>{r.actorType}</Badge>
              </span>
            ),
          },
          { key: 'role', header: 'Role', render: (r) => (r.role === 'Unknown' ? <span className="caption-secondary" title="No role is recorded for this actor" aria-label="Role not recorded">—</span> : r.role) },
          { key: 'field', header: 'Field / Action', strong: true },
          { key: 'previous', header: 'Previous Value', render: (r) => <span className="audit-old">{r.previous}</span> },
          { key: 'next', header: 'New Value' },
        ]}
        rows={shown}
        rowKey={(r) => r.id}
        emptyMessage="No changes match the search and filters."
        emptyAction={<Button variant="secondary" size="sm" onClick={() => { setQ(''); setActorType(''); setField(''); }}>Clear Filters</Button>}
      />
    </div>
  );
}
