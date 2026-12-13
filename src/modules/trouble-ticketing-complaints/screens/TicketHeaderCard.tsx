import { Link } from '../../../lib/router';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDateTime } from '../../../lib/format';
import { BELL, Badge, CHECK_CIRCLE, CLOCK, Card, Icon, TICKET, USERS, CLIPBOARD } from '@vfq-it-stack/dxp-ui';
import type { ReactNode } from 'react';
import type { OsbNotification, Ticket } from './ticketDetailModel';

interface Props {
  ticket: Ticket;
  ragVariant: 'filled-neutral' | 'danger' | 'warning' | 'success';
  ragLabel: string;
  notesCount: number;
  slaMessage: string | undefined;
  surveyNotifications: OsbNotification[];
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

export function TicketHeaderCard({ ticket, ragVariant, ragLabel, notesCount, slaMessage, surveyNotifications }: Props) {
  return (
    <Card className="p-5">
      <div className="row mb-3">
        <span className="detail-icon-tile icon-tile">
          <Icon path={TICKET} className="size-[var(--size-detail-icon)]" />
        </span>
        <h1 className="title title-xl">Ticket {ticket.ticketId}</h1>
        <span className="ml-auto row gap-1 text-fg-2" title="Notifications">
          <Icon path={BELL} className="icon-sm" /> <span className="text-[length:var(--fs-caption)]">{notesCount}</span>
        </span>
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
      <div className="row-between fact-note">
        <div className="row">
          <Icon path={CLIPBOARD} className="icon-sm text-muted" />
          <span className="eyebrow">Customer Feedback Survey</span>
        </div>
        {surveyNotifications.length > 0 ? (
          <span className="body-text">Triggered on {formatDateTime(surveyNotifications[surveyNotifications.length - 1].dbTimestamp)}</span>
        ) : (
          <span className="italic text-muted">Not Yet Triggered</span>
        )}
      </div>
    </Card>
  );
}
