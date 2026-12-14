import { Link } from '../../../lib/router';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDateTime } from '../../../lib/format';
import { Badge, CHECK_CIRCLE, CLOCK, Card, Icon, TICKET, USERS, CLIPBOARD } from '@vfq-it-stack/dxp-ui';
import type { ReactNode } from 'react';
import type { Ticket } from './ticketDetailModel';
import { surveyOf } from '../ticketDashboardModel';

interface Props {
  ticket: Ticket;
  ragVariant: 'filled-neutral' | 'danger' | 'warning' | 'success';
  ragLabel: string;
  slaMessage: string | undefined;
}

// One labelled fact: its caption over its value.
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="fact-row">
      <span className="eyebrow">{label}</span>
      <span className="body-text font-semibold">{children}</span>
    </div>
  );
}

export function TicketHeaderCard({ ticket, ragVariant, ragLabel, slaMessage }: Props) {
  // Read from the ticket on every render, so a rating that arrives later shows without reloading.
  const survey = surveyOf(ticket);
  return (
    <Card className="p-5">
      <div className="row mb-3">
        <span className="detail-icon-tile icon-tile">
          <Icon path={TICKET} className="size-[var(--size-detail-icon)]" />
        </span>
        <h1 className="title title-xl">Ticket {ticket.ticketId}</h1>
      </div>
      <div className="wrap-loose gap-2 mb-3">
        <Badge variant={badgeVariantFor(ticket.status)}>
          <Icon path={CLOCK} className="icon-xs" /> {ticket.status}
        </Badge>
        <Badge variant={ragVariant}>
          <Icon path={CHECK_CIRCLE} className="icon-xs" /> SLA: {ragLabel}
        </Badge>
        <Badge variant="outlined-red">
          <Icon path={USERS} className="icon-xs" /> {ticket.queue}
        </Badge>
      </div>
      <div className="fact-grid">
      <Fact label="Customer"><Link to={`/customer/${ticket.customerId}`} className="link focus-ring" aria-label={`Open customer ${ticket.customerId}`}>{ticket.customerId}</Link></Fact>
      <Fact label="Queue">{ticket.category}{ticket.area ? ` - ${ticket.area}` : ''}</Fact>
      <Fact label="Assigned To">{ticket.assignedTo ?? 'Unassigned'}</Fact>
      <Fact label="SLA / RAG">{slaMessage}</Fact>
      </div>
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
