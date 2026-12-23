
import { useRestrictedCustomers } from '../../../hooks/useRestrictedCustomers';
import { RestrictedCustomerNotice } from '../../../components/patterns/RestrictedCustomerNotice';
import { Badge, Card, EntityMissing, Tabs } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { formatSpan } from './ticketDetailModel';
import { evaluateRule } from '../../../engines/ruleEngine';
import { canResolveTicket, canReassignTicketQueue, canSeeTicketAuditTrail } from '../../../engines/agentPrivilegeEngine';
import { useTicketRules } from '../../../workspace/support/ticketRules';
import { DEFAULT_TICKET_RULES } from '../../../workspace/support/createTicketModel';
import { TicketCommunicationTab } from './TicketCommunicationTab';
import { useTicketDetailState } from './useTicketDetailState';
import { createTicketActions } from './ticketDetailActions';
import { useSubmitGuard } from '../../../hooks/useSubmit';
import { TicketHeaderCard } from './TicketHeaderCard';
import { TicketNotesCard } from './TicketNotesCard';
import { TicketDetailsTab } from './TicketDetailsTab';
import { TicketActivitiesTab } from './TicketActivitiesTab';
import { TicketAttachmentsTab } from './TicketAttachmentsTab';
import { TicketNetworkDetailsTab } from './TicketNetworkDetailsTab';
import type { NetworkDetailsHandle } from './TicketNetworkDetailsTab';
import { TicketCustomerCard } from './TicketCustomerCard';
import { businessUnitOf } from '../ticketDashboardModel';
import { TicketAuditTab } from './TicketAuditTab';
import { TicketWorkflowTab } from './TicketWorkflowTab';
import { TicketFollowUpCard } from './TicketFollowUpCard';
import { TicketAppointmentCard } from './TicketAppointmentCard';
import { TicketAppointmentDrawer } from './TicketAppointmentDrawer';
import { useWfmConfig } from './useWfmConfig';
import { useCustomerMobileNumbers } from './useCustomerMobileNumbers';
import { useCanChangeTicket } from './ticketPermissions';
import { isActiveAppointment } from '../appointmentModel';
import { FollowUpDrawer } from './FollowUpDrawer';
import { TicketActionsCard } from './TicketActionsCard';
import { TicketOverviewCard } from './TicketOverviewCard';
import { TicketCustomerHistoryCard } from './TicketCustomerHistoryCard';
import { TicketInteractionCard } from './TicketInteractionCard';
import { TicketDrawers } from './TicketDrawers';
import { ChangePriorityDrawer, LinkDuplicateDrawer, NoteDrawer, PendingDrawer, ValidateResolutionDrawer } from './LifecycleDrawers';
import { TicketLinksCard } from './TicketLinksCard';
import { TICKET_APPROVAL_ELIGIBLE_JOB_TITLES } from '../../../data/reference/ticketReferenceData';
import { useNavigate, useSearchParams } from '../../../lib/router';
import { DraftTicketDetail } from './DraftTicketDetail';
import type { TicketDraftRecord } from '../../../workspace/support/ticketDraftModel';
import { useEffect, useRef, useState } from 'react';
import { useTicketDetailRules } from '../p4/ticketDetailRules';
import { useP4Actions } from '../p4/useP4Actions';
import { TicketEscalationTab, TicketItsmTab, TicketResolutionTab, TicketSlaTab } from '../p4/P4Tabs';
import { slaStrip } from '../p4/slaTeamTimeModel';
import { escalationState } from '../p4/escalationScheduleModel';
import { openIncidentCount } from '../p4/itsmModel';
import { useAppSelector } from '../../../stores/hooks';
import { canPerformFeature } from '../../../engines/personaEngine';
import { useEntityError, useEntityRecords, useKindPending, useReloadEntities } from '../../../services/entityHooks';

// SCR-029 (Ticket detail: public notes / bell icon notifications) + SCR-210
// (Ticket Homepage: fields filled by which role is responsible, internal
// Activities) - both describe the same central ticket-management page from
// two evidenced angles, so they share this one component. Extended per the
// Trouble Ticket BRSD gap analysis (2026-09-11) to close the majority of the
// journey's remaining capabilities: Assignment/Reassignment (ASG),
// Escalation (ESC), Resolution/Completion/Closure/Cancellation/Reopen (RES),
// Attachments (ATT), real Activities (VEW), and Audit Trail (AUD) - see the
// per-action comments below for exact requirement/rule citations.
/**
 * The Ticket Details page. A number that is a saved draft (not yet a ticket) opens the draft's own view - everything saved, Continue Editing and Discard Draft - and any other
 * number opens the ticket.
 */
export function TicketDetail() {
  const [params] = useSearchParams();
  const id = params.get('id') ?? '';
  const drafts = (useEntityRecords('ticket-drafts') ?? []) as unknown as TicketDraftRecord[];
  const draft = id ? drafts.find((d) => d.draftId === id) : undefined;
  return draft ? <DraftTicketDetail draft={draft} /> : <TicketDetailBody />;
}

function TicketDetailBody() {
  const s = useTicketDetailState();
  const { ticket, updateRecord, activePersonaId, noteText, setNoteText, auditRecords, ticketMessages } = s;
  const { guard } = useSubmitGuard();
  const ticketsPending = useKindPending('trouble-tickets');
  const ticketsError = useEntityError('trouble-tickets');
  const reload = useReloadEntities();
  const network = useRef<NetworkDetailsHandle>(null);
  const [assigning, setAssigning] = useState(false);
  const restricted = useRestrictedCustomers();
  const navigate = useNavigate();
  // The tabbed card holds Activities, Attachments, Communication, Audit Trail and Workflow Log; Details is a card of its own above it.
  const [activeTab, setActiveTab] = useState('overview');
  const [followUpOpen, setFollowUpOpen] = useState(false);
  const [validateOpen, setValidateOpen] = useState(false);
  const [returnOpen, setReturnOpen] = useState(false);
  const [pendingMode, setPendingMode] = useState<'request' | 'hold'>();
  const [resumeOpen, setResumeOpen] = useState(false);
  const [priorityOpen, setPriorityOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const jobTitle = useAppSelector((st) => st.auth.profile?.jobTitle);
  // The reopen window is the one configured for the Create Ticket rules (ticket-rules.json), the same window the duplicate check uses.
  const reopenWindowDays = (useTicketRules() ?? DEFAULT_TICKET_RULES).duplicateCheck.reopenWindowDays;
  const wfmCfg = useWfmConfig();
  const canChange = useCanChangeTicket();
  const customerRecords = useEntityRecords('customers');
  const p4Rules = useTicketDetailRules();
  // Arriving from the Create Ticket duplicate dialog with `?action=`: the drawer for that action opens once, on the ticket. The action's own rules still decide (a refusal is a toast).
  const [openParams] = useSearchParams();
  const wanted = openParams.get('action');
  const handledAction = useRef<string | null>(null);
  const hasTicket = !!ticket;
  useEffect(() => {
    if (!hasTicket || !wanted || handledAction.current === wanted) return;
    handledAction.current = wanted;
    if (wanted === 'escalate') s.setEscalateOpen(true);
    else if (wanted === 'reopen') s.setReopenOpen(true);
  }, [hasTicket, wanted, s]);
  const p4 = useP4Actions(ticket, p4Rules, (customerRecords ?? []) as unknown as { customerId: string; phone?: string; email?: string; segment?: string }[]);
  const accountNumbers = useCustomerMobileNumbers(ticket?.customerId ?? '');
  if (!ticket) {
    return <EntityMissing what="ticket" loading={ticketsPending} error={!!ticketsError} onRetry={() => void reload('trouble-tickets')} backTo="/trouble-ticketing-complaints/tickets-dashboard" backLabel="Back to tickets" />;
  }
  // The customer is in a protected segment this role may not see: the record is not drawn at all - only the restriction (and nothing until the
  // customers are known).
  if (!restricted.ready) return <div className="p-8 text-fg-2" role="status">Loading…</div>;
  if (restricted.isRestricted(ticket.customerId)) {
    return (
      <div className="p-8 max-w-2xl">
        <RestrictedCustomerNotice backTo="/trouble-ticketing-complaints/tickets-dashboard" backLabel="Back to tickets" />
      </div>
    );
  }

  // BR-067 (config): "an audit trail exists on tickets... but is role-
  // restricted from agents." Withheld from the Sales & Acquisition group and
  // the customer-side Authorized Officer; care, complaints, dispatch,
  // oversight and platform-admin roles carry `ticket-audit-trail`.
  // (Was a PERSONA-001/066 id comparison - the old model's only two
  // frontline ids. "Frontline" stopped being the right word under the 26:
  // Customer Care is front-line but is a legitimate audit-trail viewer.)
  // RBAC-132/144: Resolution Code is a "Filled By Complaints Team"-designated
  // field that agents raising the ticket cannot fill. The 25-row role table
  // had no Complaints Team successor, so a dedicated Complaints role
  // (ROLE-26) owns resolution alongside Supervisor/Manager - keeping the
  // raise-vs-resolve separation rather than widening it to every care agent.
  const canResolve = canResolveTicket(activePersonaId);
  const canReassignQueue = canReassignTicketQueue(activePersonaId);

  // The numbers a technician can call: the customer's own, then the numbers the ticket is on.
  const customer = ((customerRecords ?? []) as unknown as { customerId: string; name?: string; phone?: string; segment?: string }[]).find((c) => c.customerId === ticket.customerId);
  const customerPhone = customer?.phone;
  // The post-creation layout is for the consumer business; an enterprise (EBU) ticket keeps its own.
  const ebu = businessUnitOf(customer?.segment) === 'EBU';
  const appointmentContacts = [...new Set([customerPhone, ...(ticket.msisdns ?? []), ...accountNumbers].filter((n): n is string => !!n))];
  // oxlint-disable-next-line react/purity -- the SLA position and escalation level are wall-clock readings, re-evaluated on every render
  const nowMs = Date.now();
  const strip = slaStrip(ticket, new Date(nowMs), p4Rules);
  const esc = escalationState(ticket, new Date(nowMs), p4Rules);
  const actualIssues = [...new Set(s.tickets.map((t) => t.actualIssue).filter((x): x is string => !!x))].sort();
  const banners = [
    strip.breached ? `The SLA is breached${strip.overdueMs !== undefined ? ` by ${formatSpan(strip.overdueMs)}` : ''}.` : '',
    openIncidentCount(ticket.itsmIncidents) > 0 ? 'An ITSM incident is open. The ticket cannot be resolved until it is resolved.' : '',
    esc.paused ? `Automatic escalation is paused until ${formatDateTime(esc.paused.until)}.` : '',
    ticket.pending ? `The ticket is waiting: ${ticket.pending.kind}.` : '',
    ticket.status === 'Pending Approval' ? 'The ticket is waiting for an approval decision.' : '',
  ].filter(Boolean);
  const notes = ticket.publicNotes ?? [];
  const activities = ticket.activities ?? [];
  const attachments = ticket.attachments ?? [];
  const openActivities = activities.filter((a) => a.open);
  const terminal = ticket.status === 'Closed' || ticket.status === 'Cancelled';
  const pendingApproval = ticket.status === 'Pending Approval';
  const slaRule = evaluateRule('BR-349', { slaDueAt: ticket.slaDueAt, status: ticket.status });
  const ragVariant = terminal || !ticket.slaDueAt ? 'filled-neutral' : !slaRule.pass ? 'danger' : slaRule.message?.includes('Amber') ? 'warning' : 'success';
  const ragLabel = terminal || !ticket.slaDueAt ? '-' : ragVariant === 'danger' ? 'Red' : ragVariant === 'warning' ? 'Amber' : 'Green';

  // MPRA_001_RES-10: reopen only within the configured window (P-12 -
  // placeholder pending VFQ confirmation), with a mandatory reason, returning
  // status to "Not Solved" (not a separate "Reopened" state) and incrementing
  // reopenCount.
  // oxlint-disable-next-line react/purity -- the reopen window is a wall-clock check that must be re-evaluated on every render; freezing it would let a stale window stay open
  const withinReopenWindow = ticket.closedAt ? Date.now() - new Date(ticket.closedAt).getTime() <= reopenWindowDays * 24 * 60 * 60 * 1000 : false;

  const {
    notify, saveNetworkDetails, addNote, addManualActivity, closeActivity, addCallback, setCallbackStatusOf, assignToMe, reassignQueueSubmit,
    escalate, resolve, startInvestigation, returnToWork, validateResolution, setPending, resume, changePriority, linkDuplicate, closeTicket, cancel, reopen, attach, removeAttachment, scheduleFollowUp, cancelFollowUp,
    bookAppointment, rescheduleAppointment, cancelAppointment, refreshAppointment, associateActivity, sendToApproval,
  } = createTicketActions({ ticket, s, notes, activities, attachments, openActivities, terminal, withinReopenWindow, canChange, guard, noteBlockedStatuses: p4Rules.notes.blockedStatuses });
  const takeOwnership = async () => {
    setAssigning(true);
    await assignToMe();
    setAssigning(false);
  };

  return (
    <div className="p-8 w-full">
      <div className="split-pane">
        {/* Held to the page's width on a phone, where a wide table would otherwise stretch every card. */}
        <div className={ebu ? 'split-pane-main' : 'split-pane-main w-full'}>
          <TicketHeaderCard
            ticket={ticket}
            ragVariant={ragVariant}
            ragLabel={ragLabel}
            slaMessage={slaRule.message}
            management={!ebu}
            footer={
              <TicketActionsCard
                bare
                sendToApproval={sendToApproval}
                ticket={ticket}
                terminal={terminal}
                pendingApproval={pendingApproval}
                canResolve={canResolve}
                canReassignQueue={canReassignQueue}
                openActivities={openActivities}
                withinReopenWindow={withinReopenWindow}
                openSms={() => setActiveTab('communication')}
                openFollowUp={() => setFollowUpOpen(true)}
                canDecide={canPerformFeature(activePersonaId, 'tickets.approval-detail', 'Approve') && TICKET_APPROVAL_ELIGIBLE_JOB_TITLES.includes(jobTitle ?? '')}
                openApproval={() => navigate(`/trouble-ticketing-complaints/approval-review?id=${encodeURIComponent(ticket.ticketId)}`)}
                reopenWindowDays={reopenWindowDays}
                reassignQueue={s.reassignQueue}
                setReassignQueue={s.setReassignQueue}
                setEscalateOpen={s.setEscalateOpen}
                setResolveOpen={s.setResolveOpen}
                setRetentionCloseOpen={s.setRetentionCloseOpen}
                setCancelOpen={s.setCancelOpen}
                setReopenOpen={s.setReopenOpen}
                assignToMe={() => void takeOwnership()}
                assigning={assigning}
                refetchNetwork={ebu ? undefined : () => network.current?.refetch()}
                reassignQueueSubmit={reassignQueueSubmit}
                startInvestigation={startInvestigation}
                openValidate={() => setValidateOpen(true)}
                openReturnToWork={() => setReturnOpen(true)}
                openPending={setPendingMode}
                openResume={() => setResumeOpen(true)}
                openPriority={() => setPriorityOpen(true)}
                openLink={() => setLinkOpen(true)}
                closeTicket={closeTicket}
              />
            }
          />

          {ebu ? (
            <TicketOverviewCard ticket={ticket} />
          ) : (
            <>
              {/* The same component the ticket creation screen shows, now with what has actually happened. */}
              <Card className="ticket-section p-5" aria-label="Ticket Lifecycle">
                <h2 className="title title-md">Ticket Lifecycle</h2>
                <TicketWorkflowTab ticket={ticket} messages={ticketMessages} showCurrent />
              </Card>
              <TicketCustomerCard ticket={ticket} customerName={customer?.name} />
            </>
          )}

          {/* Details: a container of its own, always shown. */}
          <Card className="p-5" aria-label={ebu ? 'Details' : 'Issue details'}>
            <h2 className="title title-md mb-3">{ebu ? 'Details' : 'Issue Details'}</h2>
            <TicketDetailsTab ticket={ticket} issueFirst={!ebu} now={nowMs} updateRecord={updateRecord} />
          </Card>

          {/* Warnings that change what the agent can do next. */}
          {banners.map((b) => (
            <p key={b} className="notice-warning p-3 body-text" role="status">{b}</p>
          ))}

          {/* The SLA position at a glance; the SLA & Team Time tab has the detail. */}
          <Card className="p-5" aria-label="SLA summary">
            <div className="row-between">
              <h2 className="title title-md">SLA</h2>
              <Badge variant={strip.rag === 'Breached' || strip.rag === 'Red' ? 'danger' : strip.rag === 'Amber' ? 'warning' : strip.rag === 'Green' ? 'success' : 'filled-neutral'}>{strip.rag}</Badge>
            </div>
            <p className="body-text">
              {strip.durationHours !== undefined ? `${strip.durationHours}h target` : 'No SLA target'}
              {strip.elapsedMs !== undefined ? ` - ${formatSpan(strip.elapsedMs)} elapsed` : ''}
              {strip.breached && strip.overdueMs !== undefined ? ` - breached ${formatSpan(strip.overdueMs)} ago` : strip.remainingMs !== undefined && strip.remainingMs >= 0 && !terminal ? ` - ${formatSpan(strip.remainingMs)} remaining` : ''}
            </p>
          </Card>

          {/* The ticket's records, one tab each. */}
          <Card className="p-5">
            <Tabs
              activeKey={activeTab}
              onChange={setActiveTab}
              items={[
                {
                  key: 'overview',
                  label: 'Overview & Network Details',
                  content: <TicketNetworkDetailsTab key={ticket.ticketId} ref={network} ticket={ticket} terminal={terminal || (!ebu && !canChange)} save={saveNetworkDetails} fetchLabel={ebu ? undefined : 'Re-fetch Network'} />,
                },
                { key: 'attachments', label: 'Attachments', content: <TicketAttachmentsTab attachments={attachments} terminal={terminal} readOnly={!ebu && !canChange} attach={attach} remove={removeAttachment} /> },
                {
                  key: 'activities',
                  label: 'Activities',
                  content: <TicketActivitiesTab ticket={ticket} messages={ticketMessages} activities={activities} addNote={addNote} closeActivity={closeActivity} associateActivity={associateActivity} addManualActivity={addManualActivity} addCallback={addCallback} setCallbackStatusOf={setCallbackStatusOf} />,
                },
                { key: 'notes', label: 'Notes', content: <TicketNotesCard notes={notes} noteText={noteText} setNoteText={setNoteText} addNote={addNote} blockedReason={p4Rules.notes.blockedStatuses.includes(ticket.status) ? `A note cannot be added to a ${ticket.status} ticket.` : undefined} /> },
                {
                  key: 'communication',
                  label: 'Communication',
                  content: <TicketCommunicationTab ticketId={ticket.ticketId} customerId={ticket.customerId} ticket={ticket} onSend={notify} />,
                },
                { key: 'itsm', label: 'ITSM', content: <TicketItsmTab ticket={ticket} rules={p4Rules} canAct={canChange} actions={p4} /> },
                {
                  key: 'wfm',
                  label: 'WFM',
                  content: (
                    <TicketAppointmentCard
                      ticket={ticket}
                      cfg={wfmCfg}
                      canAct={canChange && !terminal && !pendingApproval}
                      openAppointment={() => s.setAppointmentOpen(true)}
                      cancelAppointment={cancelAppointment}
                      refresh={refreshAppointment}
                    />
                  ),
                },
                { key: 'escalation', label: 'Escalation', content: <TicketEscalationTab ticket={ticket} rules={p4Rules} now={new Date(nowMs)} canAct={canChange} actions={p4} /> },
                {
                  key: 'resolution',
                  label: 'Resolution & Feedback',
                  content: <TicketResolutionTab key={ticket.ticketId} ticket={ticket} rules={p4Rules} issues={actualIssues} customer={customer} canAct={canChange} actions={p4} />,
                },
                { key: 'sla', label: 'SLA & Team Time', content: <TicketSlaTab ticket={ticket} rules={p4Rules} now={new Date(nowMs)} auditRecords={auditRecords} /> },
                {
                  key: 'audit',
                  label: 'Audit & Logs',
                  content: (
                    <div className="stack">
                      <TicketAuditTab ticket={ticket} auditRecords={auditRecords} canExport={canSeeTicketAuditTrail(activePersonaId)} />
                      <h3 className="title title-md">Workflow Log</h3>
                      <TicketWorkflowTab ticket={ticket} messages={ticketMessages} />
                    </div>
                  ),
                },
              ]}
            />
          </Card>
        </div>

        <div className="split-pane-side split-pane-half">
          {/* The scheduled follow-up, when there is one, at the top of this column; rescheduled or cancelled from here or from the action buttons. */}
          <TicketFollowUpCard ticket={ticket} onReschedule={() => setFollowUpOpen(true)} onCancel={cancelFollowUp} />

          <TicketInteractionCard ticket={ticket} showGuide={!ebu} />

          <TicketLinksCard ticket={ticket} />

          <TicketCustomerHistoryCard ticket={ticket} />
        </div>
      </div>

      {s.appointmentOpen && <TicketAppointmentDrawer ticketId={ticket.ticketId} cfg={wfmCfg} current={isActiveAppointment(ticket.appointment) ? ticket.appointment : null} contacts={appointmentContacts} open onClose={() => s.setAppointmentOpen(false)} onBook={bookAppointment} onReschedule={rescheduleAppointment} />}
      <ValidateResolutionDrawer open={validateOpen} openActivities={openActivities.length} onClose={() => setValidateOpen(false)} onSubmit={validateResolution} />
      <NoteDrawer open={returnOpen} title="Return to Work" label="Escalation Outcome" placeholder="What did the escalation produce?" submitLabel="Return to Work" onClose={() => setReturnOpen(false)} onSubmit={returnToWork} />
      <NoteDrawer open={resumeOpen} title="Resume Ticket" label="What Was Received or Resolved" placeholder="The information or fix the ticket was waiting on" submitLabel="Resume" onClose={() => setResumeOpen(false)} onSubmit={resume} />
      <ChangePriorityDrawer open={priorityOpen} current={ticket.priority} onClose={() => setPriorityOpen(false)} onSubmit={changePriority} />
      <LinkDuplicateDrawer
        open={linkOpen}
        candidates={s.tickets
          .filter((t) => t.customerId === ticket.customerId && t.ticketId !== ticket.ticketId && !ticket.linkedTickets?.some((l) => l.ticketId === t.ticketId))
          .map((t) => ({ ticketId: t.ticketId, status: t.status, issue: t.actualIssue ?? t.category }))}
        onClose={() => setLinkOpen(false)}
        onSubmit={linkDuplicate}
      />
      <PendingDrawer mode={pendingMode} onClose={() => setPendingMode(undefined)} onSubmit={setPending} />
      <TicketDrawers s={s} escalate={escalate} resolve={resolve} cancel={cancel} reopen={reopen} closeTicket={closeTicket} />
      {/* Mounted only while open, so it starts from the ticket's follow-up each time. */}
      {followUpOpen && <FollowUpDrawer ticket={ticket} open onClose={() => setFollowUpOpen(false)} onSave={scheduleFollowUp} />}
    </div>
  );
}
