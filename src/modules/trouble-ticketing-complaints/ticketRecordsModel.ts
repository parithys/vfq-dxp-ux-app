// The ticket's three records, read from what the ticket and its logs actually hold. Pure, so each is testable.
//  - activityTimeline: the operational work, newest first - the ticket's activities (milestones, logged work, callbacks), its notes, and the SMS sent to the customer.
//  - auditTrailRows: field-level changes - the dated facts on the ticket record (raised, assigned, escalated, closed, cancelled) and every audit-trail record,
//    replayed in time order so each change knows the value it replaced. Nothing is read out of free text.
//  - workflowLog: the execution steps - the process events and SLA timers the record dates, the routing it took, and every integration call logged for it
//    (osb-notifications, joined on orderId = ticketId).
// A value the records do not hold stays unknown ('—' / 'Unknown'); none is guessed.
import { isClosedTicket } from '../../lib/statusTone';

export interface RecordActivity {
  type: 'Manual' | 'Auto';
  description: string;
  createdAt: string;
  createdBy: string;
  open: boolean;
  dueAt?: string;
  activityAt?: string;
  callback?: { at: string; status: string };
}

export interface RecordTicket {
  ticketId: string;
  status: string;
  createdAt?: string;
  createdBy?: string;
  queue?: string;
  priority?: string;
  category?: string;
  ticketType?: string;
  source?: string | null;
  queryCategory?: string;
  queryIssue?: string;
  actualIssue?: string;
  ttCategory?: string | null;
  subArea?: string | null;
  slaTargetHours?: number;
  slaDueAt?: string;
  assignedTo?: string | null;
  assignedAt?: string | null;
  closedAt?: string | null;
  resolutionCode?: string | null;
  cancelReason?: string | null;
  pendingWith?: string | null;
  escalations?: { reason: string; escalatedAt: string; escalatedBy: string; team?: string }[];
  activities?: RecordActivity[];
  publicNotes?: { author: string; text: string; createdAt: string }[];
}

export interface AuditRecordLike {
  auditId: string;
  employeeUser: string;
  fieldModified: string;
  newValue: string;
  timestamp: string;
  /** Written by the app's own actions from now on; older records have none, and their previous value is replayed. */
  previousValue?: string;
  role?: string;
}

/** One integration message, as osb-notifications holds it. */
export interface IntegrationRecord {
  messageId: string;
  orderId: string;
  dbTimestamp: string;
  state: string;
  server?: string;
  node?: string;
  pipeline?: string;
  stage?: string;
  inboundService?: string;
  operation?: string;
  smsText?: string;
  attempt?: number;
  errorCode?: string;
  errorMessage?: string;
  request?: Record<string, unknown>;
  response?: Record<string, unknown>;
}

const time = (iso: string | null | undefined): number => (iso ? Date.parse(iso) : NaN);
const sameMinute = (a: string, b: string): boolean => Math.floor(time(a) / 60000) === Math.floor(time(b) / 60000);
export const isSystemActor = (actor: string): boolean => /^system\b/i.test(actor.trim());

/** Two letters for an actor's avatar: the first letters of the first two words of the name ("Omar Al-Mansoori" -> "OA"), "SY" for the system. */
export function initialsOf(actor: string): string {
  if (isSystemActor(actor)) return 'SY';
  const words = actor.replace(/\(.*?\)/g, ' ').split(/[\s.@_-]+/).filter((w) => /[a-z]/i.test(w));
  return (words.length >= 2 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2)).toUpperCase();
}

// ---- Activities -------------------------------------------------------------------------------------------------------------

export type TimelineKind = 'Milestone' | 'Activity' | 'Callback' | 'Note' | 'SMS';

export interface TimelineItem {
  id: string;
  at: string;
  kind: TimelineKind;
  actor: string;
  text: string;
  /** The activity's position on the ticket (for its Close / callback actions). */
  index?: number;
  activity?: RecordActivity;
  /** An SMS's delivery state, as the integration log records it. */
  state?: string;
}

export function activityTimeline(ticket: RecordTicket, messages: IntegrationRecord[] = []): TimelineItem[] {
  const items: TimelineItem[] = [];
  (ticket.activities ?? []).forEach((a, index) => {
    items.push({ id: `act-${index}`, at: a.createdAt, kind: a.callback ? 'Callback' : a.type === 'Auto' ? 'Milestone' : 'Activity', actor: a.createdBy, text: a.description, index, activity: a });
  });
  (ticket.publicNotes ?? []).forEach((n, i) => items.push({ id: `note-${i}`, at: n.createdAt, kind: 'Note', actor: n.author, text: n.text }));
  for (const m of messages) if (m.orderId === ticket.ticketId && m.smsText) items.push({ id: m.messageId, at: m.dbTimestamp, kind: 'SMS', actor: 'System (OSB)', text: m.smsText, state: m.state });
  return items.sort((a, b) => time(b.at) - time(a.at) || b.id.localeCompare(a.id));
}

// ---- Audit trail ------------------------------------------------------------------------------------------------------------

export interface AuditRow {
  id: string;
  at: string;
  actor: string;
  actorType: 'User' | 'System';
  role: string;
  field: string;
  previous: string;
  next: string;
  /** Where the row comes from: the ticket record's own dated fields, or an audit-trail record. */
  source: 'Ticket record' | 'Audit trail';
}

type Change = Omit<AuditRow, 'id' | 'previous' | 'actorType' | 'role'> & { previous?: string; role?: string };

const NONE = '—';

/**
 * Field-level changes to the ticket, newest first. `nameOf` turns a stored user id into a name, `roleOf` an actor into a role (undefined when unknown).
 * A change the ticket record dates and an audit record of the same field in the same minute are one change: the audit record is kept.
 */
export function auditTrailRows(ticket: RecordTicket, records: AuditRecordLike[], roleOf: (actor: string) => string | undefined = () => undefined, nameOf: (id: string) => string = (id) => id): AuditRow[] {
  const acts = ticket.activities ?? [];
  // Who did something at a moment, when an activity of that moment says so.
  const actorAt = (at: string | null | undefined, fallback = 'Unknown'): string => (at ? acts.find((a) => sameMinute(a.createdAt, at))?.createdBy : undefined) ?? fallback;
  const derived: Change[] = [];
  const add = (at: string | null | undefined, actor: string, field: string, next: string | null | undefined) => {
    if (at && !Number.isNaN(time(at)) && next) derived.push({ at, actor, field, next, source: 'Ticket record' });
  };
  const creator = ticket.createdBy ? nameOf(ticket.createdBy) : actorAt(ticket.createdAt);
  add(ticket.createdAt, creator, 'Ticket Created', ticket.ticketId);
  add(ticket.createdAt, creator, 'Status', 'Not Solved');
  add(ticket.createdAt, creator, 'Queue', ticket.queue);
  add(ticket.createdAt, creator, 'Priority', ticket.priority);
  add(ticket.createdAt, creator, 'SLA Due', ticket.slaDueAt && ticket.slaTargetHours ? `${ticket.slaTargetHours}h target` : undefined);
  if (ticket.assignedTo && ticket.assignedAt) {
    const by = actorAt(ticket.assignedAt);
    add(ticket.assignedAt, by, 'Assigned To', ticket.assignedTo);
    add(ticket.assignedAt, by, 'Status', 'Assigned');
  }
  for (const e of ticket.escalations ?? []) {
    add(e.escalatedAt, e.escalatedBy, 'Status', 'Escalate');
    add(e.escalatedAt, e.escalatedBy, 'Escalation Reason', e.reason);
  }
  if (ticket.status === 'Closed' && ticket.closedAt) {
    const by = actorAt(ticket.closedAt);
    add(ticket.closedAt, by, 'Status', 'Closed');
    add(ticket.closedAt, by, 'Resolution Code', ticket.resolutionCode);
  }
  if (ticket.status === 'Cancelled' && ticket.cancelReason) {
    const at = [...acts].reverse().find((a) => a.description.startsWith('Cancelled'))?.createdAt;
    const by = actorAt(at);
    add(at, by, 'Status', 'Cancelled');
    add(at, by, 'Cancel Reason', ticket.cancelReason);
  }
  const fromRecords: Change[] = records.map((r) => ({ at: r.timestamp, actor: r.employeeUser, field: r.fieldModified, next: r.newValue, previous: r.previousValue, role: r.role, source: 'Audit trail' }));
  // Logged work and notes are actions on the record too (no previous value).
  const actions: Change[] = [
    ...acts.filter((a) => a.type === 'Manual').map((a) => ({ at: a.createdAt, actor: a.createdBy, field: a.callback ? 'Callback Logged' : 'Activity Logged', next: a.description, previous: NONE, source: 'Ticket record' as const })),
    ...(ticket.publicNotes ?? []).map((n) => ({ at: n.createdAt, actor: n.author, field: 'Note Added', next: n.text, previous: NONE, source: 'Ticket record' as const })),
  ];
  const kept = derived.filter((d) => !fromRecords.some((r) => r.field === d.field && sameMinute(r.at, d.at)));
  // The app's own actions already write an audit record for logged activities; keep one row for each.
  const keptActions = actions.filter((a) => !fromRecords.some((r) => sameMinute(r.at, a.at) && r.next === a.next));
  const all = [...kept, ...fromRecords, ...keptActions].sort((a, b) => time(a.at) - time(b.at));
  const current = new Map<string, string>();
  const rows = all.map((c, i): AuditRow => {
    const previous = c.previous ?? current.get(c.field) ?? NONE;
    current.set(c.field, c.next);
    const system = isSystemActor(c.actor);
    return { id: `aud-${i}`, at: c.at, actor: c.actor, actorType: system ? 'System' : 'User', role: c.role ?? (system ? 'System' : roleOf(c.actor) ?? 'Unknown'), field: c.field, previous, next: c.next, source: c.source };
  });
  return rows.reverse();
}

/** The rows a search and the two filters leave: the search matches any column (case ignored); each filter, when set, must match exactly. */
export function filterAuditRows(rows: AuditRow[], q: string, actorType: '' | 'User' | 'System', field: string): AuditRow[] {
  const s = q.trim().toLowerCase();
  return rows.filter(
    (r) => (!actorType || r.actorType === actorType) && (!field || r.field === field) && (!s || [r.actor, r.role, r.field, r.previous, r.next].some((v) => v.toLowerCase().includes(s)))
  );
}

// ---- Workflow log -----------------------------------------------------------------------------------------------------------

export type StepStatus = 'Completed' | 'Failed' | 'Retrying' | 'Pending';
export type StepLayer = 'Process' | 'Routing' | 'SLA Timer' | 'Integration';

export interface WorkflowStep {
  id: string;
  at?: string;
  layer: StepLayer;
  name: string;
  system: string;
  status: StepStatus;
  /** The step's payload: the values it ran with or returned. */
  detail: Record<string, string | number | null>;
  error?: { code: string; message: string };
}

/** How an integration message's state reads as a step status; a state the log does not define stays Pending rather than being called done. */
export function stepStatusOf(state: string): StepStatus {
  const s = state.toUpperCase();
  if (s === 'COMPLETED' || s === 'SUCCESS') return 'Completed';
  if (s === 'FAILED' || s === 'ERROR' || s === 'FAULT') return 'Failed';
  if (s === 'RETRYING' || s === 'RETRY') return 'Retrying';
  return 'Pending';
}

const flat = (o: Record<string, unknown> | undefined, prefix: string): Record<string, string | number | null> =>
  Object.fromEntries(Object.entries(o ?? {}).map(([k, v]) => [`${prefix}${k}`, v === null || typeof v === 'number' ? v : typeof v === 'string' ? v : JSON.stringify(v)]));

/** The ticket's execution steps in the order they ran; a step still to come (no time yet) is last. */
export function workflowLog(ticket: RecordTicket, messages: IntegrationRecord[], now: number): WorkflowStep[] {
  const steps: WorkflowStep[] = [];
  const closed = isClosedTicket(ticket.status);
  const stopped = ticket.status === 'Closed' || ticket.status === 'Cancelled';
  if (ticket.createdAt) {
    steps.push({ id: 'start', at: ticket.createdAt, layer: 'Process', name: 'Start event: ticket raised', system: 'BPMN engine', status: 'Completed', detail: { ticketId: ticket.ticketId, ticketType: ticket.ticketType ?? null, source: ticket.source ?? null, createdBy: ticket.createdBy ?? null } });
    steps.push({ id: 'route', at: ticket.createdAt, layer: 'Routing', name: `Routing rule: ${ticket.queryCategory ?? ticket.category ?? 'ticket'} to ${ticket.queue ?? 'queue'}`, system: 'Routing rules', status: 'Completed', detail: { queryCategory: ticket.queryCategory ?? null, queryIssue: ticket.queryIssue ?? ticket.actualIssue ?? null, category: ticket.category ?? null, ttCategory: ticket.ttCategory ?? null, subArea: ticket.subArea ?? null, queue: ticket.queue ?? null, priority: ticket.priority ?? null } });
  }
  if (ticket.createdAt && ticket.slaDueAt) {
    steps.push({ id: 'sla-start', at: ticket.createdAt, layer: 'SLA Timer', name: 'SLA timer started (BR-349)', system: 'SLA engine', status: 'Completed', detail: { targetHours: ticket.slaTargetHours ?? null, dueAt: ticket.slaDueAt } });
  }
  if (ticket.assignedTo && ticket.assignedAt) {
    steps.push({ id: 'assign', at: ticket.assignedAt, layer: 'Process', name: `User task: assigned to ${ticket.assignedTo}`, system: 'BPMN engine', status: 'Completed', detail: { assignee: ticket.assignedTo, queue: ticket.queue ?? null } });
  } else if (!closed) {
    steps.push({ id: 'assign', layer: 'Process', name: `User task: waiting in ${ticket.queue ?? 'its queue'} for an agent`, system: 'BPMN engine', status: 'Pending', detail: { queue: ticket.queue ?? null } });
  }
  if (ticket.slaDueAt) {
    const due = time(ticket.slaDueAt);
    const endedAt = stopped ? time(ticket.closedAt ?? [...(ticket.activities ?? [])].reverse()[0]?.createdAt) : NaN;
    if (stopped && !Number.isNaN(endedAt) && endedAt < due) steps.push({ id: 'sla-due', at: ticket.closedAt ?? undefined, layer: 'SLA Timer', name: 'SLA timer stopped: met', system: 'SLA engine', status: 'Completed', detail: { dueAt: ticket.slaDueAt, outcome: 'Met' } });
    else if (due <= now) steps.push({ id: 'sla-due', at: ticket.slaDueAt, layer: 'SLA Timer', name: 'SLA deadline reached: breached', system: 'SLA engine', status: 'Completed', detail: { dueAt: ticket.slaDueAt, outcome: 'Breached' } });
    else steps.push({ id: 'sla-due', layer: 'SLA Timer', name: 'SLA deadline timer', system: 'SLA engine', status: 'Pending', detail: { dueAt: ticket.slaDueAt } });
  }
  (ticket.escalations ?? []).forEach((e, i) => {
    const auto = isSystemActor(e.escalatedBy);
    steps.push({ id: `esc-${i}`, at: e.escalatedAt, layer: 'Process', name: auto ? 'Boundary timer: auto-escalation' : 'Escalation by agent', system: 'BPMN engine', status: 'Completed', detail: { reason: e.reason, team: e.team ?? null, escalatedBy: e.escalatedBy } });
  });
  for (const m of messages.filter((x) => x.orderId === ticket.ticketId)) {
    steps.push({
      id: m.messageId,
      at: m.dbTimestamp,
      layer: 'Integration',
      name: `${m.inboundService ?? 'Service'}.${m.operation ?? 'call'}`,
      system: [m.pipeline, m.stage].filter(Boolean).join(' / ') || 'Integration',
      status: stepStatusOf(m.state),
      detail: { messageId: m.messageId, state: m.state, attempt: m.attempt ?? 1, server: m.server ?? null, node: m.node ?? null, ...(m.smsText ? { smsText: m.smsText } : {}), ...flat(m.request, 'request.'), ...flat(m.response, 'response.') },
      ...(m.errorCode || m.errorMessage ? { error: { code: m.errorCode ?? 'ERROR', message: m.errorMessage ?? '' } } : {}),
    });
  }
  if (ticket.status === 'Closed' && ticket.closedAt) steps.push({ id: 'end', at: ticket.closedAt, layer: 'Process', name: 'End event: ticket closed', system: 'BPMN engine', status: 'Completed', detail: { resolutionCode: ticket.resolutionCode ?? null } });
  else if (ticket.status === 'Cancelled') steps.push({ id: 'end', at: [...(ticket.activities ?? [])].reverse().find((a) => a.description.startsWith('Cancelled'))?.createdAt, layer: 'Process', name: 'End event: ticket cancelled', system: 'BPMN engine', status: 'Completed', detail: { cancelReason: ticket.cancelReason ?? null } });
  else steps.push({ id: 'end', layer: 'Process', name: closed ? `Closure step after ${ticket.status}` : 'Resolution and closure', system: 'BPMN engine', status: 'Pending', detail: { status: ticket.status } });
  const order = (s: WorkflowStep) => (s.at ? time(s.at) : Number.POSITIVE_INFINITY);
  return steps.map((s, i) => ({ s, i })).sort((a, b) => order(a.s) - order(b.s) || a.i - b.i).map((x) => x.s);
}
