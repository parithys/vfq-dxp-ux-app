import { useAction, useAppSelector } from '../../../stores/hooks';
import { useEntityOps } from '../../../services/entityHooks';
import { notificationActions } from '../../../stores/notificationSlice';
import type { Ticket } from '../screens/ticketDetailModel';
import { CURRENT_AGENT } from '../screens/ticketDetailActions';
import { createIncident, refreshIncident, reopenIncident, resolvedIncidentHandoff, updateIncident, validateIncident, type ItsmInput } from './itsmModel';
import { newPause, validatePause, type PauseUnit } from './escalationScheduleModel';
import { recordSurveyResponse, surveyFor, validateResolutionForm, type ResolutionForm } from './resolutionFeedbackModel';
import type { TicketDetailRules } from './ticketDetailRules';

// The P4 tab handlers. Each one checks its rule first (the models in this folder), writes the ticket through the API layer, and records an audit entry; a refusal says why and changes nothing.
type CustomerContact = { customerId: string; phone?: string; email?: string; segment?: string };

export function useP4Actions(maybeTicket: Ticket | undefined, rules: TicketDetailRules, customers: readonly CustomerContact[]) {
  // Called before the page's "no ticket" return (hooks cannot follow it); the handlers only run with a ticket on screen.
  const ticket = maybeTicket ?? ({ ticketId: '', customerId: '', status: '', category: '', queue: '', priority: '' } as Ticket);
  const customer = customers.find((c) => c.customerId === ticket.customerId);
  const { updateRecord, createRecord } = useEntityOps();
  const pushToast = useAction(notificationActions.pushToast);
  const jobTitle = useAppSelector((s) => s.auth.profile?.jobTitle);
  const save = (patch: Record<string, unknown>) => updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, patch);
  const audit = (fieldModified: string, newValue: string, previousValue?: string) =>
    createRecord('audit-trail', {
      auditId: `AUD-TT-${Date.now().toString().slice(-6)}-P`,
      recordType: 'Ticket',
      recordId: ticket.ticketId,
      employeeUser: CURRENT_AGENT,
      ...(jobTitle ? { role: jobTitle } : {}),
      fieldModified,
      newValue,
      ...(previousValue !== undefined ? { previousValue } : {}),
      timestamp: new Date().toISOString(),
    });
  const incidents = ticket.itsmIncidents ?? [];
  const replace = (inc: { incidentId: string }, next: object) => incidents.map((i) => (i.incidentId === inc.incidentId ? next : i));

  return {
    createItsm: async (input: ItsmInput): Promise<boolean> => {
      const errors = validateIncident(input, rules, incidents);
      const first = Object.values(errors)[0];
      if (first) return pushToast('error', first), false;
      const inc = createIncident(ticket.ticketId, input, incidents, CURRENT_AGENT, new Date());
      await save({ itsmIncidents: [...incidents, inc] });
      await audit('ITSM Incident Created', inc.incidentId);
      pushToast('success', `Incident ${inc.incidentId} created.`);
      return true;
    },
    refreshItsm: async (incidentId: string) => {
      const inc = incidents.find((i) => i.incidentId === incidentId);
      if (!inc) return;
      const r = refreshIncident(inc, rules, new Date());
      if (!r.changed) return pushToast('info', 'The incident has no further update from ITSM.');
      // A resolved incident hands the ticket to the Back Office team.
      const handoff = r.incident.status === 'Resolved' ? resolvedIncidentHandoff(rules).queue : undefined;
      await save({ itsmIncidents: replace(inc, r.incident), ...(handoff && handoff !== ticket.queue ? { queue: handoff } : {}) });
      await audit('ITSM Incident Status', r.incident.status, inc.status);
      if (handoff && handoff !== ticket.queue) await audit('Queue', handoff, ticket.queue);
      pushToast('success', `Incident ${incidentId} is now ${r.incident.status}.`);
    },
    updateItsm: async (incidentId: string, patch: { team?: string; priority?: string; comment?: string }): Promise<boolean> => {
      const inc = incidents.find((i) => i.incidentId === incidentId);
      if (!inc) return false;
      const r = updateIncident(inc, patch, rules, CURRENT_AGENT, new Date());
      if ('error' in r) return pushToast('error', r.error), false;
      await save({ itsmIncidents: replace(inc, r.incident) });
      await audit('ITSM Incident Updated', incidentId);
      return true;
    },
    reopenItsm: async (incidentId: string, reason: string): Promise<boolean> => {
      const inc = incidents.find((i) => i.incidentId === incidentId);
      if (!inc) return false;
      const r = reopenIncident(inc, reason, CURRENT_AGENT, new Date());
      if ('error' in r) return pushToast('error', r.error), false;
      await save({ itsmIncidents: replace(inc, r.incident) });
      await audit('ITSM Incident Status', 'Reopened', inc.status);
      return true;
    },
    pauseEscalation: async (input: { amount: number; unit: PauseUnit; reason?: string }): Promise<boolean> => {
      const err = validatePause(input, ticket, rules, new Date());
      if (err) return pushToast('error', err), false;
      const p = newPause(input, CURRENT_AGENT, new Date());
      await save({ escalationPauses: [...(ticket.escalationPauses ?? []), p] });
      await audit('Escalation Paused', `${input.amount} ${input.unit.toLowerCase()} (until ${p.until})`);
      pushToast('success', 'Automatic escalation paused.');
      return true;
    },
    resumeEscalation: async () => {
      const now = new Date();
      const pauses = (ticket.escalationPauses ?? []).map((p) => (Date.parse(p.startedAt) <= now.getTime() && now.getTime() < Date.parse(p.until) ? { ...p, until: now.toISOString() } : p));
      await save({ escalationPauses: pauses });
      await audit('Escalation Resumed', 'Resumed by agent');
      pushToast('success', 'Automatic escalation resumed.');
    },
    saveResolution: async (form: ResolutionForm, issues: readonly string[]): Promise<boolean> => {
      const errors = validateResolutionForm(form, rules, issues);
      const first = Object.values(errors)[0];
      if (first) return pushToast('error', first), false;
      await save({ resolutionDetails: form });
      await audit('Resolution Details', `${form.actualIssue} / ${form.category} / ${form.subcategory}`);
      pushToast('success', 'Resolution details saved.');
      return true;
    },
    triggerSurvey: async () => {
      const key = `${ticket.ticketId}|${ticket.closedAt ?? ticket.status}|${ticket.reopenCount ?? 0}`;
      const s = surveyFor(ticket, key, customer, new Date(), rules);
      if (ticket.survey?.resolutionKey === key) return pushToast('info', 'This resolution already has a survey.');
      await save({ survey: s });
      await audit('Survey', s.status, undefined);
      pushToast(s.status === 'Sent' ? 'success' : 'info', s.status === 'Sent' ? 'Survey sent to the customer.' : `Survey skipped: ${s.reason}`);
    },
    answerSurvey: async (score: number) => {
      if (!ticket.survey) return;
      const r = recordSurveyResponse(ticket.survey, score, new Date());
      if ('error' in r) return pushToast('error', r.error);
      await save({ survey: r, tnps: score });
      await audit('Survey', `Response Received (${score})`, ticket.survey.status);
    },
  };
}
