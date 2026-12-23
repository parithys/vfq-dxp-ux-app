import type { TicketDetailRules } from './ticketDetailRules';

// The ITSM incident on a ticket (BRSD: create, refresh, update, reopen; a resolved incident hands the ticket to the Back Office team). The ITSM system is simulated: an incident is a record
// on the ticket, "refresh" advances it along the configured sequence, and nothing leaves the browser.

export interface ItsmComment {
  at: string;
  by: string;
  text: string;
}

export interface ItsmIncident {
  incidentId: string;
  team: string;
  priority: string;
  status: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  resolvedAt?: string | null;
  comments: ItsmComment[];
  history: { at: string; status: string; note: string }[];
}

export interface ItsmInput {
  team: string;
  priority: string;
  comments: string;
}

export const isOpenIncident = (i: Pick<ItsmIncident, 'status'>): boolean => i.status !== 'Resolved';
export const openIncidentCount = (incidents: ItsmIncident[] | undefined): number => (incidents ?? []).filter(isOpenIncident).length;

export type ItsmErrors = Partial<Record<'team' | 'priority' | 'comments' | 'general', string>>;

/** What stops an incident being created, by field. One incident is open at a time. */
export function validateIncident(input: ItsmInput, rules: Pick<TicketDetailRules, 'itsm'>, existing: ItsmIncident[] | undefined): ItsmErrors {
  const errors: ItsmErrors = {};
  if (!rules.itsm.teams.includes(input.team)) errors.team = 'Choose the team the incident goes to.';
  if (!rules.itsm.priorities.includes(input.priority)) errors.priority = 'Choose the incident priority.';
  if (!input.comments.trim()) errors.comments = 'Comments are required.';
  if (openIncidentCount(existing) > 0) errors.general = 'An incident is already open for this ticket. Resolve it before creating another.';
  return errors;
}

/** A new incident, numbered after the ticket's own (INC-<ticket digits>-<n>). Call only once `validateIncident` is clean. */
export function createIncident(ticketId: string, input: ItsmInput, existing: ItsmIncident[] | undefined, by: string, now: Date): ItsmIncident {
  const at = now.toISOString();
  return {
    incidentId: `INC-${ticketId.replace(/\D/g, '').slice(-6) || '0'}-${(existing?.length ?? 0) + 1}`,
    team: input.team,
    priority: input.priority,
    status: 'New',
    createdAt: at,
    createdBy: by,
    updatedAt: at,
    resolvedAt: null,
    comments: [{ at, by, text: input.comments.trim() }],
    history: [{ at, status: 'New', note: `Incident created for ${input.team} (${input.priority}).` }],
  };
}

/** "Refresh from ITSM": the simulated system has moved the incident one step along the configured sequence. A resolved incident stays resolved. */
export function refreshIncident(incident: ItsmIncident, rules: Pick<TicketDetailRules, 'itsm'>, now: Date): { incident: ItsmIncident; changed: boolean } {
  const seq = rules.itsm.refreshSequence;
  // A reopened incident is worked again: it sits where "In Progress" does.
  const at = seq.indexOf(incident.status === 'Reopened' ? 'In Progress' : incident.status);
  const next = at >= 0 ? seq[at + 1] : undefined;
  if (!next) return { incident, changed: false };
  const iso = now.toISOString();
  return {
    changed: true,
    incident: { ...incident, status: next, updatedAt: iso, ...(next === 'Resolved' ? { resolvedAt: iso } : {}), history: [...incident.history, { at: iso, status: next, note: `ITSM moved the incident to ${next}.` }] },
  };
}

/** "Update Incident": a new comment, and a changed team or priority, on an incident that is not resolved. */
export function updateIncident(incident: ItsmIncident, patch: { team?: string; priority?: string; comment?: string }, rules: Pick<TicketDetailRules, 'itsm'>, by: string, now: Date): { incident: ItsmIncident } | { error: string } {
  if (!isOpenIncident(incident)) return { error: 'A resolved incident cannot be updated. Reopen it first.' };
  const team = patch.team ?? incident.team;
  const priority = patch.priority ?? incident.priority;
  if (!rules.itsm.teams.includes(team)) return { error: 'Choose one of the configured teams.' };
  if (!rules.itsm.priorities.includes(priority)) return { error: 'Choose one of the configured priorities.' };
  const comment = patch.comment?.trim();
  if (team === incident.team && priority === incident.priority && !comment) return { error: 'Nothing was changed.' };
  const iso = now.toISOString();
  const notes = [team !== incident.team ? `team ${incident.team} to ${team}` : '', priority !== incident.priority ? `priority ${incident.priority} to ${priority}` : '', comment ? 'comment added' : ''].filter(Boolean).join(', ');
  return { incident: { ...incident, team, priority, updatedAt: iso, comments: comment ? [...incident.comments, { at: iso, by, text: comment }] : incident.comments, history: [...incident.history, { at: iso, status: incident.status, note: `Updated: ${notes}.` }] } };
}

/** "Reopen Incident": only a resolved one, with a reason. */
export function reopenIncident(incident: ItsmIncident, reason: string, by: string, now: Date): { incident: ItsmIncident } | { error: string } {
  if (incident.status !== 'Resolved') return { error: 'Only a resolved incident can be reopened.' };
  if (!reason.trim()) return { error: 'A reason is required to reopen the incident.' };
  const iso = now.toISOString();
  return { incident: { ...incident, status: 'Reopened', resolvedAt: null, updatedAt: iso, comments: [...incident.comments, { at: iso, by, text: `Reopened: ${reason.trim()}` }], history: [...incident.history, { at: iso, status: 'Reopened', note: `Reopened: ${reason.trim()}` }] } };
}

/** What a resolved incident does to the ticket: it goes to the Back Office team. The ticket is not closed (no approved rule says it should be). */
export const resolvedIncidentHandoff = (rules: Pick<TicketDetailRules, 'itsm'>): { queue: string } => ({ queue: rules.itsm.backOfficeTeam });
