import { Badge, Card } from '@vfq-it-stack/dxp-ui';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatDate } from '../../../lib/format';
import { useNavigate } from '../../../lib/router';
import { useEntityRecords } from '../../../services/entityHooks';
import type { Ticket } from './ticketDetailModel';

// WF-16: the tickets linked to this one as duplicates. The link is written on both tickets, so each shows the other here. Shown only when
// there is a link.
export function TicketLinksCard({ ticket }: { ticket: Ticket }) {
  const navigate = useNavigate();
  const all = (useEntityRecords('trouble-tickets') ?? []) as unknown as Ticket[];
  const links = ticket.linkedTickets ?? [];
  if (links.length === 0) return null;
  return (
    <Card className="p-5" aria-label="Linked duplicate tickets">
      <h2 className="title title-md mb-3">Linked Duplicates ({links.length})</h2>
      <ul>
        {links.map((l) => {
          const other = all.find((t) => t.ticketId === l.ticketId);
          return (
            <li key={l.ticketId} className="row-rule">
              <button
                type="button"
                className="list-button list-button-stacked"
                aria-label={`View linked ticket ${l.ticketId}${other ? `, ${other.status}` : ''}`}
                onClick={() => navigate(`/trouble-ticketing-complaints/ticket-homepage?id=${encodeURIComponent(l.ticketId)}`)}
              >
                <span className="split-nowrap gap-2">
                  <span className="text-accent font-medium">{l.ticketId}</span>
                  {other && <Badge variant={badgeVariantFor(other.status)}>{other.status}</Badge>}
                </span>
                <span className="text-fg">{l.reason}</span>
                <span className="caption-secondary">Linked {formatDate(l.at)} by {l.by}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
