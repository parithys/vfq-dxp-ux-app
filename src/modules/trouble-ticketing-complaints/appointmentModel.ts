// Technician (WFM) appointments on a Trouble Ticket (BRSD TT-001-WFM-01). Pure: each function returns what to write to the ticket (and its audit trail) and does not write it.
//  - book:       an agent (or, from a network alarm, the system) books a technician visit; an activity is created either way (WFM-01.1-.3);
//  - reschedule: the agent moves it to suit the customer, with a reason and a comment (WFM-01.2);
//  - wfmUpdate:  what WFM sends back - the visit is done and the ticket is resolved, or other teams are needed and the ticket goes to a back-office queue (WFM-01.5-.8).
// Nothing is guessed: a value WFM did not send stays empty.
import { formatDate, formatDateTime } from '../../lib/format';
import { slotLabel } from '../../components/patterns/appointmentModel';
import { releaseOwner } from './ticketDashboardModel';

export type AppointmentStatus = 'Booked' | 'Rescheduled' | 'Completed' | 'Needs Other Team' | 'Cancelled';
export type AppointmentSource = 'Agent' | 'System';

export interface AppointmentChange {
  at: string;
  by: string;
  from: string;
  to: string;
  reason: string;
  comment?: string;
}

/** What WFM has sent back about the visit (WFM-01.8): its own fields, stored as received. */
export interface WfmDetails {
  supervisorComment?: string;
  customerIssue?: string;
  resolutionDescription?: string;
  resolutionAt?: string;
  activityStatus?: string;
  /** The reason WFM gave when it asked for another team. */
  handoffReason?: string;
  updatedAt?: string;
}

export interface Appointment {
  appointmentId: string;
  /** The visit's date and the start of its slot. */
  at: string;
  /** The time window the technician comes in ("10:00-12:00", as the installation booking records it). */
  slot: string;
  /** The number the technician calls on the day. */
  contactNumber: string;
  /** What the technician should know (access, when the customer is in). */
  notes?: string;
  status: AppointmentStatus;
  source: AppointmentSource;
  bookedBy: string;
  bookedAt: string;
  /** What caused a system booking (the network alarm). */
  trigger?: string;
  history: AppointmentChange[];
  wfm?: WfmDetails;
  /** When the agent last refreshed the details from WFM. */
  syncedAt?: string;
  /** Why, when and by whom a cancelled appointment was cancelled. */
  cancellation?: { reason: string; comment?: string; by: string; at: string };
}

export interface WfmAppointmentConfig {
  serviceCategories: string[];
  bookableStatuses: string[];
  rescheduleReasons: string[];
  cancelReasons: string[];
  networkTrigger: { system: string; alarm: string };
  handoff: Record<string, string>;
  resolutionCode: string;
}

export const DEFAULT_WFM_CONFIG: WfmAppointmentConfig = {
  serviceCategories: ['Fixed/5G Complaints', 'Fixed/5G Request'],
  bookableStatuses: ['Not Solved', 'Assigned', 'Escalate'],
  rescheduleReasons: ['Customer not available', 'Customer requested another time', 'Technician unavailable', 'Site access not possible', 'Other'],
  cancelReasons: ['Customer no longer needs a visit', 'Issue resolved remotely', 'Booked in error', 'Technician unavailable', 'Other'],
  networkTrigger: { system: 'AMS', alarm: 'ONT level alarm' },
  handoff: { 'Roll out support required': 'Field Engineering' },
  resolutionCode: 'Issue Fixed - Field Visit',
};

export interface AppointmentTicket {
  ticketId: string;
  status: string;
  category: string;
  queue?: string;
  assignedTo?: string | null;
  l3Reference?: string | null;
  activities?: { type: 'Manual' | 'Auto'; description: string; createdAt: string; createdBy: string; open: boolean }[];
  appointment?: Appointment | null;
}

/** What to write when something changes on a ticket: its fields, and the audit-trail entries to log. */
export interface AppointmentChangeSet {
  patch: Record<string, unknown>;
  audit: { field: string; next: string; previous?: string }[];
}

/** An appointment still to happen: booked or rescheduled. */
export const isActiveAppointment = (a: Appointment | null | undefined): a is Appointment => !!a && (a.status === 'Booked' || a.status === 'Rescheduled');

/** Whether the ticket's service type takes a technician visit (the categories configured for it). */
export const takesAppointments = (t: Pick<AppointmentTicket, 'category'>, cfg: WfmAppointmentConfig): boolean => cfg.serviceCategories.includes(t.category);

/** An appointment may be booked on a ticket of a configured service type, in a configured status, that has no active appointment. */
export const canBookAppointment = (t: AppointmentTicket, cfg: WfmAppointmentConfig): boolean => takesAppointments(t, cfg) && cfg.bookableStatuses.includes(t.status) && !isActiveAppointment(t.appointment);

/** The start of a slot ("10:00-12:00" -> "10:00"); empty for anything that is not a slot. */
export const slotStart = (slot: string): string => (/^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/.test(slot) ? slot.slice(0, 5) : '');

/** The visit as people read it: "18/12/2026, 10:00 - 12:00". */
export const describeVisit = (a: { at: string; slot?: string }): string => (a.slot ? `${formatDate(a.at)}, ${slotLabel(a.slot)}` : formatDateTime(a.at));

/** The visit's date and time from the date and time the agent gave ("YYYY-MM-DD", "HH:MM"); empty until both are valid. */
export function appointmentAt(date: string, time: string): string {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) && /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? new Date(`${date}T${time}`).toISOString() : '';
}

/** Why a date and time cannot be the visit's; undefined when it can. */
export function appointmentProblem(at: string, now: number): string | undefined {
  if (!at) return 'Choose a date and a time.';
  if (Date.parse(at) <= now) return 'Choose a date and time in the future.';
  return undefined;
}

const addActivity = (t: AppointmentTicket, description: string, by: string, now: number) => [...(t.activities ?? []), { type: 'Auto' as const, description, createdAt: new Date(now).toISOString(), createdBy: by, open: false }];

/** WFM-01.1/.2/.3: a technician visit is booked (by the agent, or by the system from a network alarm); the activity is created and the appointment is stored. */
export function bookAppointment(t: AppointmentTicket, input: { at: string; slot: string; contactNumber: string; notes?: string; by: string; source: AppointmentSource; trigger?: string }, now: number): AppointmentChangeSet {
  const appointmentId = `WFM-APT-${String(now).slice(-7)}`;
  const notes = input.notes?.trim() || undefined;
  const appointment: Appointment = { appointmentId, at: input.at, slot: input.slot, contactNumber: input.contactNumber, ...(notes ? { notes } : {}), status: 'Booked', source: input.source, bookedBy: input.by, bookedAt: new Date(now).toISOString(), ...(input.trigger ? { trigger: input.trigger } : {}), history: [] };
  const how = input.source === 'System' ? `created automatically${input.trigger ? ` (${input.trigger})` : ''}` : 'booked by the agent';
  return {
    patch: { appointment, activities: addActivity(t, `WFM appointment ${appointmentId} ${how} for ${describeVisit(input)}.`, input.by, now) },
    audit: [{ field: 'Appointment', next: `${appointmentId} - ${describeVisit(input)}` }],
  };
}

/** WFM-01.2: the appointment moves to another date and time, with the reason and a comment kept (Rescheduling Reason & Comment). */
export function rescheduleAppointment(t: AppointmentTicket, input: { at: string; slot: string; contactNumber: string; notes?: string; by: string; reason: string }, now: number): AppointmentChangeSet | undefined {
  const a = t.appointment;
  if (!isActiveAppointment(a) || !input.reason) return undefined;
  const comment = input.notes?.trim() || undefined;
  const change: AppointmentChange = { at: new Date(now).toISOString(), by: input.by, from: describeVisit(a), to: describeVisit(input), reason: input.reason, ...(comment ? { comment } : {}) };
  return {
    patch: {
      appointment: { ...a, at: input.at, slot: input.slot, contactNumber: input.contactNumber, ...(comment ? { notes: comment } : {}), status: 'Rescheduled' as const, history: [...a.history, change] },
      activities: addActivity(t, `WFM appointment ${a.appointmentId} rescheduled from ${describeVisit(a)} to ${describeVisit(input)} - ${input.reason}${comment ? ` (${comment})` : ''}.`, input.by, now),
    },
    audit: [{ field: 'Appointment', next: `${a.appointmentId} - ${describeVisit(input)} (${input.reason})`, previous: `${a.appointmentId} - ${describeVisit(a)}` }],
  };
}

/** The appointment is cancelled, with the reason and an optional comment: the visit does not happen, an activity is added, and a new appointment can be booked. */
export function cancelAppointment(t: AppointmentTicket, input: { by: string; reason: string; comment?: string }, now: number): AppointmentChangeSet | undefined {
  const a = t.appointment;
  if (!isActiveAppointment(a) || !input.reason) return undefined;
  const comment = input.comment?.trim() || undefined;
  const cancellation = { reason: input.reason, ...(comment ? { comment } : {}), by: input.by, at: new Date(now).toISOString() };
  return {
    patch: {
      appointment: { ...a, status: 'Cancelled' as const, cancellation },
      activities: addActivity(t, `WFM appointment ${a.appointmentId} for ${describeVisit(a)} cancelled - ${input.reason}${comment ? ` (${comment})` : ''}.`, input.by, now),
    },
    audit: [{ field: 'Appointment', next: `${a.appointmentId} - Cancelled (${input.reason})`, previous: `${a.appointmentId} - ${describeVisit(a)}` }],
  };
}

export type WfmOutcome = { kind: 'resolved'; supervisorComment?: string; customerIssue: string; resolutionDescription: string } | { kind: 'needs-other-team'; reason: string; customerIssue?: string };

/**
 * WFM-01.5-.8: what WFM sends back. A resolved visit resolves the ticket - unless an ITSM ticket is still open on it (its L3 reference), when only the appointment is completed and the
 * ticket is left for the agent. A visit that needs another team updates the ticket and sends it to the back-office queue configured for the reason; with no queue configured for it, it stays where it is.
 */
export function wfmUpdate(t: AppointmentTicket, outcome: WfmOutcome, cfg: WfmAppointmentConfig, now: number): AppointmentChangeSet | undefined {
  const a = t.appointment;
  if (!isActiveAppointment(a)) return undefined;
  const at = new Date(now).toISOString();
  const by = 'WFM';
  if (outcome.kind === 'resolved') {
    const wfm: WfmDetails = { ...(outcome.supervisorComment ? { supervisorComment: outcome.supervisorComment } : {}), customerIssue: outcome.customerIssue, resolutionDescription: outcome.resolutionDescription, resolutionAt: at, activityStatus: 'Completed', updatedAt: at };
    const itsmOpen = !!t.l3Reference;
    const appointment: Appointment = { ...a, status: 'Completed', wfm };
    if (itsmOpen) {
      return {
        patch: { appointment, activities: addActivity(t, `WFM completed appointment ${a.appointmentId}: ${outcome.resolutionDescription} The ticket stays open: an ITSM ticket (${t.l3Reference}) is still open on it.`, by, now) },
        audit: [{ field: 'Appointment', next: `${a.appointmentId} - Completed` }],
      };
    }
    return {
      patch: { appointment, status: 'Solved', resolutionCode: cfg.resolutionCode, activities: addActivity(t, `WFM completed appointment ${a.appointmentId}: ${outcome.resolutionDescription} Ticket marked Solved - ${cfg.resolutionCode}.`, by, now) },
      audit: [{ field: 'Appointment', next: `${a.appointmentId} - Completed` }, { field: 'Status', next: 'Solved', previous: t.status }],
    };
  }
  const queue = cfg.handoff[outcome.reason];
  const wfm: WfmDetails = { ...(outcome.customerIssue ? { customerIssue: outcome.customerIssue } : {}), handoffReason: outcome.reason, activityStatus: 'Unresolved', updatedAt: at };
  return {
    patch: {
      appointment: { ...a, status: 'Needs Other Team' as const, wfm },
      ...(queue ? { queue, ...releaseOwner(t) } : {}),
      activities: addActivity(t, `WFM could not resolve it on the visit (${a.appointmentId}): ${outcome.reason}.${queue ? ` Ticket assigned to the ${queue} queue.` : ''}`, by, now),
    },
    audit: [{ field: 'Appointment', next: `${a.appointmentId} - ${outcome.reason}` }, ...(queue ? [{ field: 'Queue', next: queue, previous: t.queue }] : [])],
  };
}

/** WFM-01.4: the agent refreshes the details from WFM; the prototype's WFM returns what the ticket holds, stamped with the time it was read. */
export const syncAppointment = (a: Appointment, now: number): Appointment => ({ ...a, syncedAt: new Date(now).toISOString() });
