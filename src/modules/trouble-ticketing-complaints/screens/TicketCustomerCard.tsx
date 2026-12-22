import { Badge, Card } from '@vfq-it-stack/dxp-ui';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';
import { Link } from '../../../lib/router';
import { useEntityRecords } from '../../../services/entityHooks';
import { NOT_AVAILABLE } from './ticketDetailModel';
import type { Ticket } from './ticketDetailModel';

/**
 * Who the submitted ticket is for: every number it covers (the first is the one it was raised on), the account name and the account number. The numbers and the account are the ticket's own; a ticket that
 * holds no account number shows the customer's only account, and one with several accounts says it is not available rather than naming one.
 */
export function TicketCustomerCard({ ticket, customerName }: { ticket: Ticket; customerName: string | undefined }) {
  const accounts = useEntityRecords<{ accountId: string; customerId: string }>('accounts')?.filter((a) => a.customerId === ticket.customerId);
  const accountNumber = ticket.accountId || (accounts?.length === 1 ? accounts[0].accountId : undefined);
  const msisdns = [...new Set(ticket.msisdns ?? [])];
  return (
    <Card className="ticket-section p-5" aria-label="Customer and account information">
      <h2 className="title title-md">Customer and Account Information</h2>
      <div className="stack gap-2">
        <span className="caption-secondary">MSISDN</span>
        {msisdns.length === 0 ? (
          <p className="muted-body">{NOT_AVAILABLE}</p>
        ) : (
          <ul className="cluster" aria-label="Ticket MSISDNs">
            {msisdns.map((m, i) => (
              <li key={m} className="chip-field">
                <span className="font-semibold">{toLocalMsisdn(m)}</span>
                {i === 0 && msisdns.length > 1 && <Badge variant="tag-blue">Primary</Badge>}
              </li>
            ))}
          </ul>
        )}
      </div>
      <dl className="fields fields-3 caption-secondary">
        <div>
          <dt>Account Name</dt>
          <dd className="text-fg">{customerName ?? NOT_AVAILABLE}</dd>
        </div>
        <div>
          <dt>Account Number</dt>
          <dd className="text-fg">{accountNumber ?? NOT_AVAILABLE}</dd>
        </div>
        <div>
          <dt>Customer</dt>
          <dd>
            <Link to={`/customer/${ticket.customerId}`} className="link focus-ring" aria-label={`Open customer ${ticket.customerId}`}>
              {ticket.customerId}
            </Link>
          </dd>
        </div>
      </dl>
    </Card>
  );
}
