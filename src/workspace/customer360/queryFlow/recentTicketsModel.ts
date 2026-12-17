import { slaRagOf } from '../../../modules/trouble-ticketing-complaints/ticketDashboardModel';

/** One row of the Preview's Recent Tickets table: what the ticket's own record says, with nothing filled in for a value it does not have. */
export interface RecentTicketRow {
  ticketId: string;
  /** The ticket's issue (Actual Issue), else its category. */
  subject?: string;
  /** What the agent wrote under Actual Issue when raising the ticket, cut to ACTUAL_ISSUE_MAX characters; absent when none was written. */
  actualIssueDetails?: string;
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
/** The most characters of the Actual Issue text a list shows. */
export const ACTUAL_ISSUE_MAX = 200;
/** The Actual Issue the agent wrote on the ticket (its issue-specific field of that name), cut to the limit with an ellipsis; none when there is none. */
export function actualIssueDetailsOf(t: Rec): string | undefined {
  const fields = (t.issueFields as { label?: string; value?: string }[] | undefined) ?? [];
  const v = fields.find((f) => f.label === 'Actual Issue' && f.value?.trim())?.value?.trim().replace(/\s+/g, ' ');
  return v ? (v.length > ACTUAL_ISSUE_MAX ? `${v.slice(0, ACTUAL_ISSUE_MAX - 1).trimEnd()}…` : v) : undefined;
}
const SLA_LABEL = { Red: 'Breached', Amber: 'At risk', Green: 'On track' } as const;

export function recentTicketRow(t: Rec): RecentTicketRow {
  const created = text(t.createdAt);
  const touches = [...((t.activities as Rec[] | undefined) ?? []), ...((t.publicNotes as Rec[] | undefined) ?? [])].map((x) => text(x.createdAt)).filter((x): x is string => !!x && (!created || x > created));
  const rag = slaRagOf({ slaDueAt: text(t.slaDueAt) ?? null, status: String(t.status ?? '') } as Parameters<typeof slaRagOf>[0]);
  return {
    ticketId: String(t.ticketId),
    subject: text(t.actualIssue) ?? text(t.category),
    actualIssueDetails: actualIssueDetailsOf(t),
    assignedTo: text(t.assignedTo),
    queue: text(t.queue),
    priority: text(t.priority),
    createdAt: created,
    lastUpdatedAt: touches.sort().pop(),
    sla: rag ? SLA_LABEL[rag] : undefined,
    status: String(t.status ?? ''),
  };
}
