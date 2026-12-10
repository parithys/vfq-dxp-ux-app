import { useMemo } from 'react';
import { Badge, Card } from '@vfq-it-stack/dxp-ui';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDate } from '../../../lib/format';
import { useNavigate } from '../../../lib/router';
import { useEntityRecords } from '../../../services/entityHooks';
import type { Ticket } from './ticketDetailModel';

interface Props {
  ticket: Ticket;
}

// The customer's other tickets, newest first, so an agent can read the history and open one without going back to the Tickets Dashboard.
// The status is each ticket's own (a Badge in the status's tone); nothing is grouped or reclassified here.
export function TicketCustomerHistoryCard({ ticket }: Props) {
  const navigate = useNavigate();
  const all = useEntityRecords('trouble-tickets');
  const others = useMemo(
    () =>
      ((all ?? []) as unknown as Ticket[])
        .filter((t) => t.customerId === ticket.customerId && t.ticketId !== ticket.ticketId)
        .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? ''))),
    [all, ticket.customerId, ticket.ticketId],
  );

  return (
    <Card className="p-5" aria-label="Other tickets for this customer">
      <h2 className="title title-md mb-3">Other Tickets ({others.length})</h2>
      {others.length === 0 ? (
        <p className="muted-body">No other tickets for this customer.</p>
      ) : (
        <ul>
          {others.map((t) => (
            <li key={t.ticketId} className="row-rule">
              <button
                type="button"
                className="list-button list-button-stacked"
                aria-label={`View ticket ${t.ticketId}, ${t.status}`}
                onClick={() => navigate(`/trouble-ticketing-complaints/ticket-homepage?id=${encodeURIComponent(t.ticketId)}`)}
              >
                <span className="split-nowrap gap-2">
                  <span className="text-accent font-medium">{t.ticketId}</span>
                  <Badge variant={badgeVariantFor(t.status)}>{t.status}</Badge>
                </span>
                <span className="text-fg">{t.actualIssue ?? t.category}</span>
                {t.createdAt && <span className="caption-secondary">Created {formatDate(t.createdAt)}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
