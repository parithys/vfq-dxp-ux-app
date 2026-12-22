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
  /** The interaction the ticket was raised from, recorded as the first entry of its timeline. */
  interaction?: boolean;
  /** The id of an existing interaction an agent associated with the ticket afterwards (BRSD TT-001-VEW-03.1). */
  associatedId?: string;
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
  /** Set when the ticket was raised from the Create Ticket form: the interaction it came from. */
  interactionId?: string;
  msisdns?: string[];
  /** What the duplicate check found when the ticket was created, and the fields it matched on. */
  duplicateCheck?: { result: string; matchedOn: string[] };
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

export type TimelineKind = 'Milestone' | 'Activity' | 'Callback' | 'Note' | 'SMS' | 'Interaction';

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
    items.push({ id: `act-${index}`, at: a.createdAt, kind: a.interaction ? 'Interaction' : a.callback ? 'Callback' : a.type === 'Auto' ? 'Milestone' : 'Activity', actor: a.createdBy, text: a.description, index, activity: a });
  });
  (ticket.publicNotes ?? []).forEach((n, i) => items.push({ id: `note-${i}`, at: n.createdAt, kind: 'Note', actor: n.author, text: n.text }));
  for (const m of messages) if (m.orderId === ticket.ticketId && m.smsText) items.push({ id: m.messageId, at: m.dbTimestamp, kind: 'SMS', actor: 'System (OSB)', text: m.smsText, state: m.state });
  return items.sort((a, b) => time(b.at) - time(a.at) || b.id.localeCompare(a.id));
}

// ---- All Activities -------------------------------------------------------------------------------------------------------

export type ActivityTicket = RecordTicket & { customerId: string; interactionId?: string };

export interface InteractionRecord {
  activityNumber: string;
  customerId?: string | null;
  accountId?: string | null;
  msisdn?: string | null;
  interactionType?: string | null;
  type?: string | null;
  comments?: string | null;
  agentId?: string | null;
  transactionDate?: string | null;
  status?: string | null;
  ticketId?: string | null;
  linkedTicketId?: string | null;
}

const DASH = '—';
export interface ActivityRow {
  id: string;
  activityNumber: string;
  type: string;
  at: string;
  status: string;
  owner: string;
  ticketId: string;
}

const KIND_TYPE: Record<string, string> = { Activity: 'General', Callback: 'Callback', Note: 'Note', SMS: 'SMS', Milestone: 'Milestone', Interaction: 'Interaction' };

/**
 * Every activity on the tickets handed in, newest first: the ticket's activities (general work, callbacks, milestones), its notes, the SMS sent to the customer and the interaction it was raised from.
 * An activity with no number of its own is numbered by its ticket and its place on it (TT-1-A2); an interaction and an SMS keep their own ids. An owner is a name where the staff directory has one.
 */
export function activityRows(tickets: ActivityTicket[], messages: IntegrationRecord[], interactions: InteractionRecord[], nameOf: (actor: string) => string): ActivityRow[] {
  const rows: ActivityRow[] = [];
  for (const t of tickets) {
    // The interaction the ticket came from: its own record when the records hold it, else the entry the ticket carries for it.
    const record = interactions.find((i) => i.activityNumber === t.interactionId || i.ticketId === t.ticketId || i.linkedTicketId === t.ticketId);
    for (const it of activityTimeline(t, messages)) {
      if (it.kind === 'Interaction' && record && !it.activity?.associatedId) continue;
      const a = it.activity;
      let activityNumber = it.id;
      let status = DASH;
      if (it.kind === 'SMS') status = stepStatusOf(it.state ?? '') === 'Completed' ? 'Closed' : stepStatusOf(it.state ?? '');
      else if (it.kind === 'Note') { activityNumber = `${t.ticketId}-N${Number(it.id.replace('note-', '')) + 1}`; status = 'Closed'; }
      else if (a) {
        activityNumber = a.associatedId ?? `${t.ticketId}-A${(it.index ?? 0) + 1}`;
        status = a.callback ? (a.callback.status === 'Scheduled' ? 'Open' : 'Closed') : a.open ? 'Open' : 'Closed';
      }
      rows.push({ id: `${t.ticketId}:${it.id}`, activityNumber, type: KIND_TYPE[it.kind] ?? it.kind, at: it.at, status, owner: nameOf(it.actor), ticketId: t.ticketId });
    }
    // An interaction associated afterwards is already listed from the ticket's own activity, under its own number.
    if (record && !(t.activities ?? []).some((x) => x.associatedId === record.activityNumber)) {
      rows.push({ id: `${t.ticketId}:${record.activityNumber}`, activityNumber: record.activityNumber, type: 'Interaction', at: record.transactionDate ?? t.createdAt ?? '', status: record.status ?? DASH, owner: record.agentId ? nameOf(record.agentId) : DASH, ticketId: t.ticketId });
    }
  }
  return rows.sort((a, b) => b.at.localeCompare(a.at) || b.activityNumber.localeCompare(a.activityNumber));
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

const DUPLICATE_FIELD_LABEL: Record<string, string> = { msisdn: 'MSISDN', serviceType: 'Service Type', area: 'Area' };

/** The steps a ticket that has not been submitted will go through: the same ones a new ticket's log has, none of them started. */
export function preSubmissionLog(ticket: Omit<RecordTicket, 'createdAt' | 'slaDueAt'>): WorkflowStep[] {
  const now = Date.now();
  const at = new Date(now).toISOString();
  return workflowLog({ ...ticket, createdAt: at, slaDueAt: new Date(now + 3600000).toISOString() }, [], now).map(({ id, layer, name, system }) => ({ id, layer, name, system, status: 'Pending', detail: { state: 'Starts once the ticket is submitted' } }));
}

/** The stage the ticket is at: the first process step still to come. A timer or a pending call is not a stage, and a finished ticket is at none. */
export const currentStepId = (steps: WorkflowStep[]): string | undefined => steps.find((s) => s.layer === 'Process' && s.status === 'Pending')?.id;

/** The ticket's execution steps in the order they ran; a step still to come (no time yet) is last. */
export function workflowLog(ticket: RecordTicket, messages: IntegrationRecord[], now: number, nameOf: (id: string) => string = (id) => id): WorkflowStep[] {
  const steps: WorkflowStep[] = [];
  const closed = isClosedTicket(ticket.status);
  const stopped = ticket.status === 'Closed' || ticket.status === 'Cancelled';
  // What the Create Ticket form did, when the ticket came from it (the records say so: the interaction it was raised from, the duplicate check it ran).
  if (ticket.createdAt && ticket.interactionId) {
    steps.push({ id: 'created-form', at: ticket.createdAt, layer: 'Process', name: 'Ticket created from Create Ticket form', system: 'CRM', status: 'Completed', detail: { channel: 'Agent UI', createdBy: ticket.createdBy ? nameOf(ticket.createdBy) : null } });
  }
  if (ticket.createdAt && ticket.duplicateCheck) {
    steps.push({ id: 'dup-check', at: ticket.createdAt, layer: 'Process', name: `Duplicate check (${ticket.duplicateCheck.matchedOn.map((f) => DUPLICATE_FIELD_LABEL[f] ?? f).join(' + ')})`, system: 'CRM', status: 'Completed', detail: { result: ticket.duplicateCheck.result, msisdns: ticket.msisdns?.length ? ticket.msisdns.join(', ') : null } });
  }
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
