import { useMemo } from 'react';
import { Badge, Card } from '@vfq-it-stack/dxp-ui';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDate } from '../../../lib/format';
import { useNavigate } from '../../../lib/router';
import { useEntityRecords } from '../../../services/entityHooks';
import { otherTicketsOfNumbers } from './ticketHistoryModel';
import type { Ticket } from './ticketDetailModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

interface Props {
  ticket: Ticket;
}

// The other tickets of the number(s) this ticket was raised on, newest first, so an agent can read the history and open one without going back to the Tickets Dashboard.
// A ticket belongs to the services it names (its MSISDNs, else its service details, else the customer's own number - the rule the Preview's Recent Tickets use), so another
// number of the same customer is not listed. The status is each ticket's own (a Badge in the status's tone); nothing is grouped or reclassified here.

// The prototype lists only the most recent few: the card is a pointer to the history, not the history.
const MAX_SHOWN = 5;

export function TicketCustomerHistoryCard({ ticket }: Props) {
  const navigate = useNavigate();
  const all = useEntityRecords('trouble-tickets');
  const customers = useEntityRecords<{ customerId: string; phone?: string }>('customers');
  const phone = customers?.find((c) => c.customerId === ticket.customerId)?.phone;
  const { numbers, others } = useMemo(() => otherTicketsOfNumbers(ticket, (all ?? []) as unknown as Ticket[], phone), [all, ticket, phone]);

  return (
    <Card className="p-5" aria-label="Other tickets for this number">
      <h2 className="title title-md">Other Tickets ({others.length})</h2>
      {numbers.length > 0 && <p className="caption-secondary mb-3">For {toLocalMsisdn(numbers[0])}{others.length > MAX_SHOWN ? ` · The ${MAX_SHOWN} most recent` : ''}</p>}
      {others.length === 0 ? (
        <p className="muted-body">No other tickets for this number.</p>
      ) : (
        <ul>
          {others.slice(0, MAX_SHOWN).map((t) => (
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
