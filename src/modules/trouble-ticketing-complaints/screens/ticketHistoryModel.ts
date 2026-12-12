import { ticketServiceIdentifiers } from '../networkDetailsModel';
import { sameNumber } from '../../../workspace/support/createTicketModel';

type Named = { ticketId: string; customerId?: string; createdAt?: string; msisdns?: string[]; serviceDetails?: { msisdn: string }[] };

/**
 * The other tickets of the number a ticket was raised on (its primary number): the customer's, newest first, that name that number. A ticket belongs to the services
 * it names (its MSISDNs, else its service details, else the customer's own number), so another number of the same customer is not listed.
 */
export function otherTicketsOfNumbers<T extends Named>(ticket: Named, all: T[], customerPhone: string | undefined): { numbers: string[]; others: T[] } {
  // The ticket's primary number only (the first it names): a ticket raised on several numbers is still read against the one it was started on.
  const numbers = ticketServiceIdentifiers(ticket, customerPhone).slice(0, 1);
  const others = all
    .filter((t) => t.customerId === ticket.customerId && t.ticketId !== ticket.ticketId)
    .filter((t) => ticketServiceIdentifiers(t, customerPhone).some((id) => numbers.some((n) => sameNumber(id, n))))
    .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
  return { numbers, others };
}
