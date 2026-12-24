/** The Trouble Tickets workflow: a self-contained journey, separate from the trouble-ticketing-complaints module. */
export const TROUBLE_TICKET_WORKFLOW_PATH = '/trouble-tickets/new';

/** The workflow's entry URL, carrying the customer it was started for (when there is one). */
export function troubleTicketWorkflowPath(customerId?: string): string {
  return customerId ? `${TROUBLE_TICKET_WORKFLOW_PATH}?customerId=${encodeURIComponent(customerId)}` : TROUBLE_TICKET_WORKFLOW_PATH;
}

/** A ticket draft's way back in: the guide it was raised from, at its Create Ticket step, with everything entered so far kept in the draft. */
export const troubleTicketDraftPath = (customerId: string, guideId: string): string => `${troubleTicketWorkflowPath(customerId)}&guide=${encodeURIComponent(guideId)}&step=ticket`;
