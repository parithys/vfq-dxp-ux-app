import type { FollowUp } from '../followUpModel';
import { isOffered, type PendingState, type TicketLink } from '../ticketLifecycle';
import type { Appointment } from '../appointmentModel';
import type { NetworkCapture } from '../networkDetailsModel';
import type { GuideEvidence } from '../../../components/patterns/guideEvidenceModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

interface PublicNote {
  author: string;
  text: string;
  createdAt: string;
}

export type CallbackStatus = 'Scheduled' | 'Done' | 'Attempted' | 'Missed';

/** A callback activity's date and time (ISO) and the agent's action on it (BRSD VEW-05). */
export interface Callback {
  at: string;
  status: CallbackStatus;
}

export interface Activity {
  type: 'Manual' | 'Auto';
  description: string;
  createdAt: string;
  createdBy: string;
  open: boolean;
  /** When a general activity is due (the callback's own date is on `callback.at`). */
  dueAt?: string;
  /** When the activity takes place or took place (the agent's date and time); a callback's own is on `callback.at`. */
  activityAt?: string;
  callback?: Callback;
  /** The interaction the ticket was raised from (the first entry of its timeline). */
  interaction?: boolean;
  /** The id of an existing interaction associated with the ticket (associateActivityModel.ts). */
  associatedId?: string;
}

export interface Escalation {
  reason: string;
  /** Optional free-text sub-reason (BRSD ASC-01.4). */
  subReason?: string;
  escalatedAt: string;
  escalatedBy: string;
  /** The team (queue) the ticket sat in when it was escalated. */
  team?: string;
}

export interface Attachment {
  name: string;
  size: number;
  uploadedAt: string;
  /** The key of the file's content in the document store (kept in memory for viewing; only the metadata goes with the ticket). Absent on a seeded attachment. */
  fileId?: string;
  /** The scan result recorded when the file was taken in (the prototype has no scanner: every file is recorded as passed). Absent on a seeded attachment. */
  scan?: 'Passed';
}

export interface Ticket {
  /** P4: the simulated ITSM incidents (one open at a time), the escalation pauses, the Resolution form and the survey the resolution triggered. */
  itsmIncidents?: import('../p4/itsmModel').ItsmIncident[];
  escalationPauses?: import('../p4/escalationScheduleModel').EscalationPause[];
  resolutionDetails?: import('../p4/resolutionFeedbackModel').ResolutionForm | null;
  survey?: import('../p4/resolutionFeedbackModel').Survey | null;
  ticketId: string;
  customerId: string;
  status: string;
  category: string;
  area?: string;
  actualIssue?: string;
  queue: string;
  priority: string;
  createdAt?: string;
  assignedTo?: string | null;
  assignedAt?: string | null;
  slaTargetHours?: number;
  slaDueAt?: string;
  resolutionCode?: string | null;
  l3Reference?: string | null;
  escalations?: Escalation[];
  activities?: Activity[];
  attachments?: Attachment[];
  reopenCount?: number;
  /** WF-04: when the owner started work (the status stays Assigned). */
  investigationStartedAt?: string | null;
  /** WF-06/07: the pending sub-status over an Assigned ticket (Pending Customer, Pending Internal Team, On Hold); null once resumed. */
  pending?: PendingState | null;
  /** WF-12: how the resolution was verified, and whether it was confirmed. */
  resolutionValidation?: { method: string; notes: string; confirmed: boolean; at: string; by: string } | null;
  /** WF-16: the tickets marked as duplicates of this one; each link is written on both tickets. */
  linkedTickets?: TicketLink[] | null;
  closedAt?: string | null;
  /** The customer's TNPS survey score (0-10); null or absent until the customer answers. */
  tnps?: number | null;
  cancelReason?: string | null;
  publicNotes?: PublicNote[];
  hashtags?: string[];
  assignedApproverId?: string | null;
  approvalDecision?: 'Approved' | 'Rejected' | 'Returned' | null;
  approvalReasonCode?: string | null;
  approvalNotes?: string | null;
  approvalDecidedAt?: string | null;
  retentionResolutionCode?: string | null;
  // What Create Ticket captured from the query and the interaction (absent on a ticket raised another way).
  ticketType?: string;
  source?: string;
  ttCategory?: string;
  subArea?: string;
  severity?: string;
  queryCategory?: string;
  queryIssue?: string;
  interactionType?: string;
  topic?: string;
  subTopic?: string;
  interactionId?: string;
  msisdns?: string[];
  /** The account(s) the ticket was raised on. */
  accountId?: string;
  /** What was done in the troubleshooting guide the ticket was raised from. */
  troubleshooting?: GuideEvidence;
  /** What the network systems returned for the ticket's services, every saved fetch kept (BRSD VEW-02 / CRE-09). */
  networkDetails?: NetworkCapture[];
  /** The follow-up scheduled on the ticket (followUpModel.ts); null once cancelled. */
  followUp?: FollowUp | null;
  /** The technician (WFM) appointment on the ticket (appointmentModel.ts). */
  appointment?: Appointment | null;
  createdBy?: string;
  description?: string;
  /** The issue-specific fields Create Ticket captured (location, device and network, the issue's template, comments), in order. */
  issueFields?: { group: string; label: string; value: string }[];
}

/** A value the ticket does not hold: said so, never filled in. */
export const NOT_AVAILABLE = 'Not Available';

/** The ticket's Area without the Sub Area some tickets store joined to it ("Roaming - Data"). */
const areaOnly = (t: Ticket) => (t.subArea && t.area?.endsWith(` - ${t.subArea}`) ? t.area.slice(0, -(t.subArea.length + 3)) : t.area);

/** The classification the ticket was submitted with, read from the ticket and never worked out again. */
export const issueClassificationRows = (t: Ticket): { label: string; value: string }[] =>
  ([['Actual Issue', t.actualIssue], ['TT Category', t.ttCategory], ['Area', areaOnly(t)], ['Sub-Area', t.subArea]] as const).map(([label, value]) => ({ label, value: value?.trim() || NOT_AVAILABLE }));

/** The rows of `ticketInformationRows` that the header, the customer card and the classification above already show. */
export const SHOWN_ELSEWHERE: ReadonlySet<string> = new Set(['Service Type', 'Source', 'TT Category', 'Area', 'Sub Area', 'Severity', 'Service MSISDNs']);

/** The issue-specific fields grouped as they were entered, each empty value read "-"; none for a ticket raised without them. */
export function issueFieldGroupsOf(t: Pick<Ticket, 'issueFields'>): { title: string; rows: { label: string; value: string }[] }[] {
  const out: { title: string; rows: { label: string; value: string }[] }[] = [];
  for (const f of t.issueFields ?? []) {
    const row = { label: f.label, value: f.value?.trim() ? f.value : '-' };
    const last = out[out.length - 1];
    if (last && last.title === f.group) last.rows.push(row);
    else out.push({ title: f.group, rows: [row] });
  }
  return out;
}

/**
 * The fields Create Ticket filled from the query and the interaction, as the ticket stores them, for the ticket's own page. Only a ticket that carries the
 * query or its interaction has them (a ticket raised another way shows none, rather than a column of dashes); a value missing on such a ticket reads "-".
 * The ticket stores Area with its Sub Area joined ("Roaming - Data"), so the Area shown is without that suffix.
 */
export function ticketInformationRows(t: Ticket): { label: string; value: string }[] {
  if (!t.queryIssue && !t.interactionId) return [];
  const rows: [string, string | undefined][] = [
    ['Ticket Type', t.ticketType],
    ['Service Type', t.category],
    ['Source', t.source],
    ['TT Category', t.ttCategory],
    ['Area', areaOnly(t)],
    ['Sub Area', t.subArea],
    ['Severity', t.severity],
    ['Query Category', t.queryCategory],
    ['Query Issue', t.queryIssue],
    ['Interaction Type', t.interactionType],
    ['Topic', t.topic],
    ['Sub-Topic', t.subTopic],
    ['Linked Activity', t.interactionId],
    ['Service MSISDNs', t.msisdns?.map(toLocalMsisdn).join(', ')],
    ['Created By', t.createdBy],
    ['Ticket Description', t.description],
  ];
  return rows.map(([label, value]) => ({ label, value: value?.trim() ? value : '-' }));
}

export interface AuditRecord {
  auditId: string;
  recordType: string;
  recordId: string;
  employeeUser: string;
  fieldModified: string;
  newValue: string;
  /** The value it replaced, and the actor's role, when the change recorded them. */
  previousValue?: string;
  role?: string;
  timestamp: string;
}

/**
 * Escalation (ESC): a ticket can be escalated until it is Resolved ("Solved") or Closed. A ticket already Escalated, Cancelled or waiting on an approval
 * decision is not offered it either, and a Completed ticket is past Solved.
 */
export const canEscalate = (status: string): boolean => isOffered({ status }, 'escalate');

export interface OsbNotification {
  orderId: string;
  dbTimestamp: string;
  smsText?: string;
}

/** A span as "2d 3h 5m" (hours and minutes under a day, minutes alone under an hour); never negative. */
export function formatSpan(ms: number): string {
  const mins = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  return days > 0 ? `${days}d ${hours}h ${m}m` : hours > 0 ? `${hours}h ${m}m` : `${m}m`;
}

/**
 * BRSD SLA-01.4: where the ticket stands against its SLA. The duration and the due time are the ticket's own; the elapsed time runs from when it was opened to now (to when it was
 * closed, once it is); what is left, or by how much it is overdue, follows. A value the ticket does not hold is undefined, never guessed.
 */
export function slaPosition(ticket: Pick<Ticket, 'createdAt' | 'closedAt' | 'slaTargetHours' | 'slaDueAt'>, now: number) {
  const opened = ticket.createdAt ? Date.parse(ticket.createdAt) : NaN;
  const due = ticket.slaDueAt ? Date.parse(ticket.slaDueAt) : NaN;
  const closed = ticket.closedAt ? Date.parse(ticket.closedAt) : NaN;
  const end = Number.isNaN(closed) ? now : closed;
  const elapsedMs = Number.isNaN(opened) ? undefined : Math.max(0, end - opened);
  const remainingMs = Number.isNaN(due) ? undefined : due - end;
  return { durationHours: ticket.slaTargetHours, dueAt: ticket.slaDueAt, elapsedMs, remainingMs, finished: !Number.isNaN(closed), breached: remainingMs !== undefined && remainingMs < 0 };
}
