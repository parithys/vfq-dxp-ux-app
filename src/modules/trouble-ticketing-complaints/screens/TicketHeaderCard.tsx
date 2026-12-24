import { Link } from '../../../lib/router';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDateTime } from '../../../lib/format';
import { Badge, CLOCK, Card, Icon, TICKET, USERS, CLIPBOARD } from '@vfq-it-stack/dxp-ui';
import type { ReactNode } from 'react';
import { NOT_AVAILABLE } from './ticketDetailModel';
import type { Ticket } from './ticketDetailModel';
import { TicketSlaPanel } from './TicketSlaPanel';
import type { SlaStrip } from '../p4/slaTeamTimeModel';
import { surveyOf } from '../ticketDashboardModel';

interface Props {
  ticket: Ticket;
  /** The SLA position, shown as a panel at the right of the title. */
  sla: SlaStrip;
  slaMessage: string | undefined;
  /** The management facts of a submitted ticket (priority, severity, team, owner, when and how it was opened) in place of the customer and queue ones, which then have their own cards. */
  management?: boolean;
  /** What sits under the facts, on a rule of its own (the ticket's action buttons). */
  footer?: ReactNode;
}

// One row of the ticket's facts, laid out as the Overview card's: the name at the left, its value at the right, a rule between rows.
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="split-nowrap row-rule gap-2 py-2.5">
      <span className="text-muted">{label}</span>
      <span className="text-fg text-right font-medium">{children}</span>
    </div>
  );
}

export function TicketHeaderCard({ ticket, sla, slaMessage, management = false, footer }: Props) {
  // Read from the ticket on every render, so a rating that arrives later shows without reloading.
  const survey = surveyOf(ticket);
  return (
    <Card className="p-5">
      <div className="ticket-head">
        <div className="min-w-0">
          <div className="row mb-3">
            <span className="detail-icon-tile icon-tile">
              <Icon path={TICKET} className="size-[var(--size-detail-icon)]" />
            </span>
            <h1 className="title title-xl">Ticket {ticket.ticketId}</h1>
          </div>
          <div className="wrap-loose gap-2">
            <Badge variant={badgeVariantFor(ticket.status)}>
              <Icon path={CLOCK} className="icon-xs" /> {ticket.status}
            </Badge>
            {ticket.pending && (
              <Badge variant="warning" title={`${ticket.pending.reason}${ticket.pending.dependency ? ` - waiting on ${ticket.pending.dependency}` : ''}`}>
                {ticket.pending.kind}
              </Badge>
            )}
            {!management && (
              <Badge variant="outlined-red">
                <Icon path={USERS} className="icon-xs" /> {ticket.queue}
              </Badge>
            )}
          </div>
        </div>
        <TicketSlaPanel sla={sla} closedAt={ticket.closedAt} />
      </div>
      <div className="detail-grid text-[length:var(--fs-body)]">
      {management ? (
        <>
          <Fact label="Customer">{ticket.customerId ? <Link to={`/customer/${ticket.customerId}`} className="link focus-ring" aria-label={`Open customer ${ticket.customerId}`}>{ticket.customerId}</Link> : NOT_AVAILABLE}</Fact>
          <Fact label="Priority">{ticket.priority || NOT_AVAILABLE}</Fact>
          <Fact label="Severity">{ticket.severity || NOT_AVAILABLE}</Fact>
          <Fact label="Assigned Team">{ticket.queue || NOT_AVAILABLE}</Fact>
          <Fact label="Current Owner">{ticket.assignedTo ?? 'Unassigned'}</Fact>
          <Fact label="Date Opened">{ticket.createdAt ? formatDateTime(ticket.createdAt) : NOT_AVAILABLE}</Fact>
          <Fact label="Source">{ticket.source || NOT_AVAILABLE}</Fact>
          <Fact label="Service Type">{ticket.category || NOT_AVAILABLE}</Fact>
        </>
      ) : (
        <>
          <Fact label="Customer"><Link to={`/customer/${ticket.customerId}`} className="link focus-ring" aria-label={`Open customer ${ticket.customerId}`}>{ticket.customerId}</Link></Fact>
          <Fact label="Queue">{ticket.category}{ticket.area ? ` - ${ticket.area}` : ''}</Fact>
          <Fact label="Assigned To">{ticket.assignedTo ?? 'Unassigned'}</Fact>
        </>
      )}
      <Fact label="SLA / RAG">{slaMessage}</Fact>
      </div>
      {footer && <div className="card-foot">{footer}</div>}
      {/* The survey is triggered by the closure: nothing is shown for a ticket that is not Closed. */}
      {survey.state !== 'none' && (
        <div className="row-between fact-note">
          <div className="row">
            <Icon path={CLIPBOARD} className="icon-sm text-muted" />
            <span className="eyebrow">Customer Feedback Survey</span>
          </div>
          {survey.state === 'received' ? (
            <span className="row gap-2">
              <Badge variant="success">Feedback Received</Badge>
              <Badge variant={survey.score >= 9 ? 'success' : survey.score >= 7 ? 'warning' : 'danger-solid'}>{survey.label}</Badge>
            </span>
          ) : (
            <span className="row gap-2">
              <Badge variant="warning">Awaiting Feedback</Badge>
              <span className="caption-secondary">{survey.triggeredAt ? `Survey sent ${formatDateTime(survey.triggeredAt)}` : 'Survey sent on closure'}</span>
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
