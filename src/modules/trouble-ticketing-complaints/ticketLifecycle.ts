// One place that says which ticket action may run from which status, what it needs and where it leaves the ticket. Every status change in
// the ticket detail screen asks this first and does nothing when it refuses. The statuses are the app's own (TICKET_STATUSES); the
// Ticket Management Workflow Specification (reference/troubleshooting/WORKFLOW-SPECIFICATION.md, WF-01..WF-18) is mapped onto them,
// not added beside them (decision 2026-12-17): New = Not Solved, In Progress = Assigned with the investigation started, Escalated =
// Escalate, Resolved = Solved, resolution validated = Completed, Reopened = Not Solved with the reopen count raised. Pending Customer,
// Pending Internal Team and On Hold are a sub-status (`pending`) over an Assigned ticket in progress, never a status of their own
// (decision 2026-12-17): the status stays Assigned, active work is paused, and Resume clears it. No SLA pause is applied.
// Change Priority (WF-10) and Link Duplicate Tickets (WF-16) never change the status. A priority change does not recompute the SLA, and a
// duplicate link closes neither ticket: the specification names no approved rule for either.

import { PRIORITY_OPTIONS } from '../../data/reference/ticketReferenceData';

export type LifecycleAction =
  | 'assign'
  | 'start-investigation'
  | 'escalate'
  | 'return-to-work'
  | 'resolve'
  | 'validate-resolution'
  | 'close'
  | 'reopen'
  | 'cancel'
  | 'send-to-approval'
  | 'request-information'
  | 'put-on-hold'
  | 'resume'
  | 'change-priority'
  | 'link-duplicate';

/** The pending sub-states (WF-06/07). Request Information picks one of the first two; Put on Hold is the third. */
export const PENDING_KINDS = ['Pending Customer', 'Pending Internal Team', 'On Hold'] as const;
export type PendingKind = (typeof PENDING_KINDS)[number];
export const REQUEST_KINDS: PendingKind[] = ['Pending Customer', 'Pending Internal Team'];

export interface PendingState {
  kind: PendingKind;
  reason: string;
  dependency?: string;
  since: string;
  by: string;
}

export interface LifecycleTicket {
  status: string;
  assignedTo?: string | null;
  investigationStartedAt?: string | null;
  pending?: PendingState | null;
  ticketId?: string;
  priority?: string;
  linkedTickets?: { ticketId: string }[] | null;
}

/** A duplicate link (WF-16), written on both tickets so each shows the other. */
export interface TicketLink {
  ticketId: string;
  reason: string;
  at: string;
  by: string;
}

export interface LifecycleInput {
  reason?: string;
  resolutionCode?: string;
  hashtags?: string[];
  openActivities?: number;
  withinReopenWindow?: boolean;
  verification?: { method?: string; notes?: string; confirmed?: boolean };
  pendingKind?: string;
  dependency?: string;
  /** WF-10: the new priority. */
  priority?: string;
  /** WF-16: the other ticket, and whether it exists. */
  targetId?: string;
  targetExists?: boolean;
}

export type TransitionCheck = { ok: true; to: string; wf: string } | { ok: false; reason: string; wf: string };

/** Verification methods an agent may record when validating a resolution (WF-12). */
export const VERIFICATION_METHODS = ['Customer confirmed', 'System check'] as const;

const TERMINAL = new Set(['Closed', 'Cancelled']);
const NOT_ESCALATABLE = new Set(['Solved', 'Completed', 'Closed', 'Cancelled', 'Escalate', 'Pending Approval']);
const isOpen = (status: string) => !TERMINAL.has(status) && status !== 'Pending Approval';

interface Rule {
  wf: string;
  allowed: (t: LifecycleTicket) => string | undefined;
  needs?: (i: LifecycleInput, t: LifecycleTicket) => string | undefined;
  to: (t: LifecycleTicket, i: LifecycleInput) => string;
}

const notOpen = (t: LifecycleTicket) => (isOpen(t.status) ? undefined : `Not possible while the ticket is ${t.status}.`);
const only = (...statuses: string[]) => (t: LifecycleTicket) => (statuses.includes(t.status) ? undefined : `Only a ${statuses.join(' or ')} ticket can do this; this one is ${t.status}.`);
const keep = (t: LifecycleTicket) => t.status;
const inProgress = (t: LifecycleTicket) =>
  t.status !== 'Assigned' || !t.investigationStartedAt ? 'Only a ticket under investigation (Assigned, investigation started) can do this.'
  : t.pending ? `The ticket is already ${t.pending.kind}.`
  : undefined;
// "Active" for a priority change: not yet resolved or finished.
const INACTIVE = new Set(['Solved', 'Completed', 'Closed', 'Cancelled']);
const notPaused = (t: LifecycleTicket) => (t.pending ? `The ticket is ${t.pending.kind}: resume it first.` : undefined);

export const LIFECYCLE: Record<LifecycleAction, Rule> = {
  assign: { wf: 'WF-02', allowed: notOpen, to: (t) => (t.status === 'Not Solved' ? 'Assigned' : t.status) },
  'start-investigation': {
    wf: 'WF-04',
    allowed: (t) =>
      t.status !== 'Assigned' ? `Only an Assigned ticket can be investigated; this one is ${t.status}.`
      : !t.assignedTo ? 'Assign the ticket before starting the investigation.'
      : t.investigationStartedAt ? 'The investigation has already started.'
      : undefined,
    to: keep,
  },
  escalate: {
    wf: 'WF-09',
    allowed: (t) => (NOT_ESCALATABLE.has(t.status) ? `A ${t.status} ticket cannot be escalated.` : undefined),
    needs: (i) => (i.reason?.trim() ? undefined : 'An escalation needs a reason.'),
    to: () => 'Escalate',
  },
  'return-to-work': {
    wf: 'WF-09',
    allowed: only('Escalate'),
    needs: (i) => (i.reason?.trim() ? undefined : 'Say what the escalation produced before returning the ticket to work.'),
    to: (t) => (t.assignedTo ? 'Assigned' : 'Not Solved'),
  },
  resolve: {
    wf: 'WF-11',
    allowed: (t) => notOpen(t) ?? notPaused(t) ?? (t.status === 'Solved' || t.status === 'Completed' ? `The ticket is already ${t.status}.` : undefined),
    needs: (i) => (!i.resolutionCode ? 'A resolution needs a resolution code.' : !i.hashtags?.length ? 'A resolution needs at least one hashtag.' : undefined),
    to: () => 'Solved',
  },
  'validate-resolution': {
    wf: 'WF-12',
    allowed: only('Solved'),
    needs: (i) =>
      !i.verification?.method ? 'Say how the resolution was verified.'
      : !i.verification.notes?.trim() ? 'Record what the verification found.'
      : i.verification.confirmed === undefined ? 'Say whether the resolution was confirmed.'
      : i.verification.confirmed && (i.openActivities ?? 0) > 0 ? `Close the ${i.openActivities} open activities first.`
      : undefined,
    // A resolution that was not confirmed stays Solved, recorded, for the owner to act on: no approved rule says where it should go.
    to: (t, i) => (i.verification?.confirmed ? 'Completed' : t.status),
  },
  close: { wf: 'WF-13', allowed: only('Completed'), to: () => 'Closed' },
  reopen: {
    wf: 'WF-14',
    allowed: only('Closed'),
    needs: (i) => (!i.withinReopenWindow ? 'The reopen window has passed.' : !i.reason?.trim() ? 'A reopen needs a reason.' : undefined),
    to: () => 'Not Solved',
  },
  cancel: { wf: 'WF-15', allowed: notOpen, needs: (i) => (i.reason ? undefined : 'A cancellation needs a reason.'), to: () => 'Cancelled' },
  'send-to-approval': { wf: 'WF-15', allowed: (t) => notOpen(t) ?? notPaused(t), to: () => 'Pending Approval' },
  'request-information': {
    wf: 'WF-06',
    allowed: inProgress,
    needs: (i) => (!REQUEST_KINDS.includes(i.pendingKind as PendingKind) ? 'Say who the information is needed from.' : !i.reason?.trim() ? 'Say what information is needed.' : undefined),
    to: keep,
  },
  'put-on-hold': {
    wf: 'WF-07',
    allowed: inProgress,
    needs: (i) => (!i.reason?.trim() ? 'A hold needs a reason.' : !i.dependency?.trim() ? 'Say what the ticket is waiting on.' : undefined),
    to: keep,
  },
  resume: {
    wf: 'WF-08',
    allowed: (t) => (t.pending ? undefined : 'The ticket is not pending.'),
    needs: (i) => (i.reason?.trim() ? undefined : 'Record what was received or resolved before resuming.'),
    to: keep,
  },
  'change-priority': {
    wf: 'WF-10',
    allowed: (t) => (INACTIVE.has(t.status) ? `The priority of a ${t.status} ticket cannot change.` : undefined),
    needs: (i, t) =>
      !(PRIORITY_OPTIONS as readonly string[]).includes(i.priority ?? '') ? 'Choose a priority.'
      : i.priority === t.priority ? `The ticket is already ${t.priority}.`
      : !i.reason?.trim() ? 'Give the reason for the change.'
      : undefined,
    to: keep,
  },
  'link-duplicate': {
    wf: 'WF-16',
    allowed: () => undefined,
    needs: (i, t) => {
      const target = i.targetId?.trim();
      return !target ? 'Choose the ticket to link.'
        : target === t.ticketId ? 'A ticket cannot be linked to itself.'
        : !i.targetExists ? `Ticket ${target} does not exist.`
        : t.linkedTickets?.some((l) => l.ticketId === target) ? `Already linked to ${target}.`
        : !i.reason?.trim() ? 'Give the reason for the link.'
        : undefined;
    },
    to: keep,
  },
};

/** Whether `action` may run on `ticket` with `input`, and the status it leaves. Pure: it never changes the ticket. */
export function checkTransition(ticket: LifecycleTicket, action: LifecycleAction, input: LifecycleInput = {}): TransitionCheck {
  const rule = LIFECYCLE[action];
  const refused = rule.allowed(ticket) ?? rule.needs?.(input, ticket);
  return refused ? { ok: false, reason: refused, wf: rule.wf } : { ok: true, to: rule.to(ticket, input), wf: rule.wf };
}

/** Whether the action is offered at all for the ticket's current state (input not yet given). */
export const isOffered = (ticket: LifecycleTicket, action: LifecycleAction): boolean => !LIFECYCLE[action].allowed(ticket);
