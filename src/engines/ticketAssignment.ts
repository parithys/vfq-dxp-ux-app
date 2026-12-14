// ASG-08 "Receive assignment": what the bell tells an agent about the trouble tickets assigned to them. Derived from the shared ticket records, like the
// order updates in navigation/useWorkflowInbox.ts - nothing is stored per agent, so a role switch shows that role's own view of the same tickets.

/** How the ticket records name the signed-in agent as assignee (the app's assignment actions stamp it; there is no per-user roster). */
export const SIGNED_IN_ASSIGNEE = 'Current Agent';

export interface AssignableTicket {
  ticketId: string;
  customerId?: string;
  status: string;
  assignedTo?: string | null;
  assignedAt?: string | null;
  priority?: string;
  actualIssue?: string;
  category?: string;
}

/** The tickets assigned to the agent that they have not moved on yet (status "Assigned"), newest assignment first. */
export const ticketsAssignedTo = (tickets: AssignableTicket[], assignee: string): AssignableTicket[] =>
  tickets
    .filter((t) => t.assignedTo === assignee && t.status === 'Assigned')
    .sort((a, b) => String(b.assignedAt ?? '').localeCompare(String(a.assignedAt ?? '')));
