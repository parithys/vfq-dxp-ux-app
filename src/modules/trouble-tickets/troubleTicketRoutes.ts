/** The Trouble Tickets workflow: a self-contained journey, separate from the trouble-ticketing-complaints module. */
export const TROUBLE_TICKET_WORKFLOW_PATH = '/trouble-tickets/new';

/** The workflow's entry URL, carrying the customer it was started for (when there is one). */
export function troubleTicketWorkflowPath(customerId?: string): string {
  return customerId ? `${TROUBLE_TICKET_WORKFLOW_PATH}?customerId=${encodeURIComponent(customerId)}` : TROUBLE_TICKET_WORKFLOW_PATH;
}
