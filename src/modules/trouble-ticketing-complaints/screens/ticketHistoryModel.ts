import { ticketServiceIdentifiers } from '../networkDetailsModel';
import { sameNumber } from '../../../workspace/support/createTicketModel';

type Named = { ticketId: string; customerId?: string; createdAt?: string; msisdns?: string[]; serviceDetails?: { msisdn: string }[] };

/**
 * The other tickets of the number(s) a ticket was raised on: the customer's, newest first, that name at least one of the same numbers. A ticket belongs to the services
 * it names (its MSISDNs, else its service details, else the customer's own number), so another number of the same customer is not listed.
 */
export function otherTicketsOfNumbers<T extends Named>(ticket: Named, all: T[], customerPhone: string | undefined): { numbers: string[]; others: T[] } {
  const numbers = ticketServiceIdentifiers(ticket, customerPhone);
  const others = all
    .filter((t) => t.customerId === ticket.customerId && t.ticketId !== ticket.ticketId)
    .filter((t) => ticketServiceIdentifiers(t, customerPhone).some((id) => numbers.some((n) => sameNumber(id, n))))
    .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
  return { numbers, others };
}
