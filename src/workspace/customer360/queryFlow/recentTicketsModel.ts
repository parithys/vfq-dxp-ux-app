import { slaRagOf } from '../../../modules/trouble-ticketing-complaints/ticketDashboardModel';

/** One row of the Preview's Recent Tickets table: what the ticket's own record says, with nothing filled in for a value it does not have. */
export interface RecentTicketRow {
  ticketId: string;
  /** The ticket's issue (Actual Issue), else its category. */
  subject?: string;
  assignedTo?: string;
  queue?: string;
  priority?: string;
  createdAt?: string;
  /** The latest activity or public note after the ticket was created; absent for a ticket nothing has happened on since. */
  lastUpdatedAt?: string;
  /** The SLA clock's state (BR-349); absent when the ticket has no SLA target or its clock has stopped. */
  sla?: 'Breached' | 'At risk' | 'On track';
  status: string;
}

type Rec = Record<string, unknown>;
const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));
const SLA_LABEL = { Red: 'Breached', Amber: 'At risk', Green: 'On track' } as const;

export function recentTicketRow(t: Rec): RecentTicketRow {
  const created = text(t.createdAt);
  const touches = [...((t.activities as Rec[] | undefined) ?? []), ...((t.publicNotes as Rec[] | undefined) ?? [])].map((x) => text(x.createdAt)).filter((x): x is string => !!x && (!created || x > created));
  const rag = slaRagOf({ slaDueAt: text(t.slaDueAt) ?? null, status: String(t.status ?? '') } as Parameters<typeof slaRagOf>[0]);
  return {
    ticketId: String(t.ticketId),
    subject: text(t.actualIssue) ?? text(t.category),
    assignedTo: text(t.assignedTo),
    queue: text(t.queue),
    priority: text(t.priority),
    createdAt: created,
    lastUpdatedAt: touches.sort().pop(),
    sla: rag ? SLA_LABEL[rag] : undefined,
    status: String(t.status ?? ''),
  };
}
