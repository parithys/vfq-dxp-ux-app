import { useEffect, useState } from 'react';
import { evaluateRule } from '../../engines/ruleEngine';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { isPaused, type EscalationPause } from './p4/escalationScheduleModel';
import { notificationRecord } from './notificationRecord';
import { useTicketDetailRules } from './p4/ticketDetailRules';

interface SweepTicket {
  ticketId: string;
  status: string;
  queue?: string;
  slaDueAt?: string;
  createdAt?: string;
  /** Set once the approaching-breach warning has been sent, so it is sent once. */
  slaWarnedAt?: string;
  escalationPauses?: EscalationPause[];
  escalations?: { reason: string; escalatedAt: string; escalatedBy: string; team?: string }[];
  activities?: { type: 'Manual' | 'Auto'; description: string; createdAt: string; createdBy: string; open: boolean }[];
}

const SYSTEM_ESCALATION_REASON = 'SLA breached (BR-349 auto-escalation)';
const SYSTEM_ACTOR = 'System (BR-349 auto-escalation)';

// Module-level (not component-level) guard: verified live that without this,
// a ticket got double-escalated - two identical audit-trail/osb-notification
// records at the same timestamp. Root cause is exactly the two things
// sidebarStore.ts's own StrictMode comment already warns about in this
// codebase, compounded by real async latency: (1) React StrictMode
// double-invokes effects in dev, and (2) updateRecord/createRecord take
// 200-600ms (mockDataEngine's latency()), so the second invocation's
// candidate check still sees the ticket as not-yet-escalated in its stale
// render-closure `tickets` before the first invocation's write lands. A
// per-render closure guard can't fix this since both invocations get a fresh
// closure; this has to be a module-level Set surviving across invocations
// and across the two screens that call this hook.
const escalationInFlight = new Set<string>();

// Duplicates escalate()'s side effects from TicketDetail.tsx rather than
// importing it - that function is a component-local closure (captures
// CURRENT_AGENT, its own drawer state setters), and this needs to run from
// two different screens with no user-supplied reason and a distinct system
// attribution, so the human agent constant doesn't mislabel the audit trail.
async function escalateForSlaBreach(
  ticket: SweepTicket,
  updateRecord: (kind: 'trouble-tickets' | 'audit-trail' | 'osb-notifications', idField: string, id: string, patch: Record<string, unknown>) => Promise<void>,
  createRecord: (kind: 'audit-trail' | 'osb-notifications', record: Record<string, unknown>) => Promise<void>
) {
  const entry = { reason: SYSTEM_ESCALATION_REASON, escalatedAt: new Date().toISOString(), escalatedBy: SYSTEM_ACTOR, team: ticket.queue };
  const activities = [
    ...(ticket.activities ?? []),
    { type: 'Auto' as const, description: `Auto-escalated - ${SYSTEM_ESCALATION_REASON}.`, createdAt: new Date().toISOString(), createdBy: SYSTEM_ACTOR, open: false },
  ];
  await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
    status: 'Escalate',
    escalations: [...(ticket.escalations ?? []), entry],
    activities,
  });
  await createRecord('audit-trail', {
    auditId: `AUD-TT-${Date.now().toString().slice(-6)}`,
    recordType: 'Ticket',
    recordId: ticket.ticketId,
    employeeUser: SYSTEM_ACTOR,
    fieldModified: 'Status',
    newValue: 'Escalate',
    timestamp: new Date().toISOString(),
  });
  await createRecord('osb-notifications', {
    messageId: `MSG-TT-${Date.now().toString().slice(-6)}`,
    orderId: ticket.ticketId,
    dbTimestamp: new Date().toISOString(),
    server: 'OSB-PRD-NODE1',
    state: 'COMPLETED',
    node: 'Node1',
    pipeline: 'PS_VFQA_Communication_Pipeline',
    stage: 'SendSMS',
    inboundService: 'PS_VFQA_Communication',
    operation: 'CreateCommunication',
    smsText: `Ticket ${ticket.ticketId} auto-escalated - distribution list and next-hierarchy-position notified (ESC-06/07).`,
  });
}

// Makes BR-349's own claim ("the system shall...escalate the ticket...
// automatically when SLA is breached", ruleEngine.ts) actually true - today
// it only colours a badge. Follows useBellNotificationExpirySweep's exact
// pattern (bellNotificationExpiry.ts): derive a stable joined-id-string of
// candidates during render (not the raw entity array) so the effect only
// re-fires when the *set* of candidates changes, not on every unrelated
// ticket update - this is what keeps it self-limiting rather than looping,
// since each escalation removes its own ticket from the next render's
// candidate string. Call from every screen that needs the sweep to have
// happened (both TicketsDashboard.tsx and TicketDetail.tsx), matching how
// the bell-notification precedent is called from its two consumer screens.
//
// BR-349 itself reads the live Date.now() rather than this codebase's
// SESSION_TODAY convention (customer360Engine.ts) used for equivalent SLA/
// overdue checks elsewhere - left as-is here; fixing that clock-source
// inconsistency is a separate, unrequested change.
export function useTicketSlaEscalationSweep() {
  const tickets = (useEntityRecords('trouble-tickets') ?? []) as unknown as SweepTicket[];
  const updateRecord = useEntityOps().updateRecord;
  const createRecord = useEntityOps().createRecord;
  const [now] = useState(() => Date.now());

  const dueForEscalation = tickets
    .filter((t) => {
      // 'Pending Approval' excluded (Screen 16, added after this sweep was
      // first written) - verified live that without this, a ticket sent to
      // approval with an already-Red SLA got immediately re-escalated back
      // to 'Escalate' by this same sweep, silently undoing the approval
      // trigger before the agent could even navigate away.
      if (t.status === 'Escalate' || t.status === 'Closed' || t.status === 'Cancelled' || t.status === 'Pending Approval') return false;
      // BRSD ESC-01: while automatic escalation is paused (Escalation tab) the sweep leaves the ticket alone; it resumes from its stage afterwards.
      if (isPaused(t, new Date(now))) return false;
      const rule = evaluateRule('BR-349', { slaDueAt: t.slaDueAt, status: t.status });
      return t.slaDueAt !== undefined && !rule.pass && new Date(t.slaDueAt).getTime() <= now;
    })
    .map((t) => t.ticketId)
    .join(',');

  useEffect(() => {
    if (!dueForEscalation) return;
    dueForEscalation.split(',').forEach((ticketId) => {
      if (escalationInFlight.has(ticketId)) return;
      const ticket = tickets.find((t) => t.ticketId === ticketId);
      if (!ticket) return;
      escalationInFlight.add(ticketId);
      escalateForSlaBreach(ticket, updateRecord, createRecord).catch((err) => {
        console.error(`[slaEscalationSweep] failed to auto-escalate ${ticketId}:`, err);
        escalationInFlight.delete(ticketId); // let a future sweep retry
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dueForEscalation, updateRecord, createRecord]);
}

const warningInFlight = new Set<string>();
const WARN_SKIP = new Set(['Escalate', 'Solved', 'Completed', 'Closed', 'Cancelled', 'Pending Approval']);

/**
 * BRSD SLA-01: the owner and the creator are told when a ticket is approaching its SLA breach. The threshold is the Amber point of ticket-detail-rules.json; the warning is
 * sent once per ticket (`slaWarnedAt`), as an in-system notification record with a note on the ticket's activity log.
 */
export function useTicketSlaWarningSweep() {
  const tickets = (useEntityRecords('trouble-tickets') ?? []) as unknown as SweepTicket[];
  const { updateRecord, createRecord } = useEntityOps();
  const rules = useTicketDetailRules();
  const [now] = useState(() => Date.now());
  const due = tickets
    .filter((t) => {
      if (WARN_SKIP.has(t.status) || t.slaWarnedAt || !t.createdAt || !t.slaDueAt) return false;
      const start = Date.parse(t.createdAt);
      const end = Date.parse(t.slaDueAt);
      if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return false;
      const percent = ((now - start) / (end - start)) * 100;
      return percent >= rules.sla.amberAtPercent && percent < 100;
    })
    .map((t) => t.ticketId)
    .join(',');
  useEffect(() => {
    if (!due) return;
    due.split(',').forEach((ticketId) => {
      if (warningInFlight.has(ticketId)) return;
      const ticket = tickets.find((t) => t.ticketId === ticketId);
      if (!ticket) return;
      warningInFlight.add(ticketId);
      const at = new Date().toISOString();
      void (async () => {
        await updateRecord('trouble-tickets', 'ticketId', ticketId, {
          slaWarnedAt: at,
          activities: [...(ticket.activities ?? []), { type: 'Auto' as const, description: 'SLA approaching breach - owner and creator notified.', createdAt: at, createdBy: SYSTEM_ACTOR, open: false }],
        });
        await createRecord('osb-notifications', await notificationRecord(ticketId, `Ticket ${ticketId} is approaching its SLA breach.`, 'ticket-sla-warning'));
      })().catch(() => warningInFlight.delete(ticketId));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [due, updateRecord, createRecord]);
}

// Exported so any screen rendering the audit trail can distinguish this
// system action from a human agent action by its employeeUser value.
export { SYSTEM_ACTOR as SLA_AUTO_ESCALATION_ACTOR };
