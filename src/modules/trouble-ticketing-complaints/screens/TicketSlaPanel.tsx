import { Badge } from '@vfq-it-stack/dxp-ui';
import type { BadgeVariant } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import type { Rag, SlaStrip } from '../p4/slaTeamTimeModel';
import { formatSpan } from './ticketDetailModel';

const RAG_BADGE: Record<Rag, BadgeVariant> = { Green: 'success', Amber: 'warning', Red: 'danger', Breached: 'danger', 'Not applicable': 'filled-neutral' };

/** The one figure that matters now: the time left, how late the ticket is, or that its clock no longer counts. */
function headlineOf(sla: SlaStrip): string {
  if (sla.breached && sla.overdueMs !== undefined) return `${formatSpan(sla.overdueMs)} overdue`;
  if (sla.rag !== 'Not applicable' && sla.remainingMs !== undefined) return `${formatSpan(sla.remainingMs)} remaining`;
  return sla.durationHours !== undefined ? `${sla.durationHours}h target` : 'No SLA target';
}

/** The ticket's SLA position at a glance, beside its title; the SLA & Team Time tab has the detail. The bar is drawn only while the SLA is running. */
export function TicketSlaPanel({ sla, closedAt }: { sla: SlaStrip; closedAt?: string | null }) {
  const running = sla.rag !== 'Not applicable';
  const percent = running && sla.percent !== undefined ? Math.min(100, Math.round(sla.percent)) : undefined;
  // A finished ticket with no recorded end (a cancelled one) has no time taken to show: it would go on counting.
  const elapsed = sla.elapsedMs !== undefined && (running || closedAt) ? formatSpan(sla.elapsedMs) : undefined;
  const target = running && sla.durationHours !== undefined ? ` of ${sla.durationHours}h` : '';
  return (
    <section className="sla-panel" aria-label="SLA summary" data-rag={sla.rag}>
      <div className="row-between gap-3">
        <h2 className="caption-heading">SLA</h2>
        <Badge variant={RAG_BADGE[sla.rag]}>{sla.rag === 'Not applicable' ? 'Not Applicable' : sla.rag}</Badge>
      </div>
      <p className="title title-md">{headlineOf(sla)}</p>
      {percent !== undefined && (
        <div className="meter-track" role="progressbar" aria-label="SLA time used" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <div className="sla-panel-fill" style={{ width: `${percent}%` }} />
        </div>
      )}
      <div className="row-between flex-wrap gap-x-3 caption-secondary">
        {elapsed && <span>{elapsed}{target} elapsed</span>}
        {sla.dueAt && <span>Due {formatDateTime(sla.dueAt)}</span>}
      </div>
    </section>
  );
}
