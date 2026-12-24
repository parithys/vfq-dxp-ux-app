
import { useRestrictedCustomers } from '../../../hooks/useRestrictedCustomers';
import { RestrictedCustomerNotice } from '../../../components/patterns/RestrictedCustomerNotice';
import { ACTIVITY, CALENDAR, CHAT, CHECK_CIRCLE, CLIPBOARD, CLOCK, DATABASE, EntityMissing, FILE, HEADSET, HISTORY, LAYERS, PEN_ICON, SIGNAL_TOWER, TICKET, TREND_UP, Tabs } from '@vfq-it-stack/dxp-ui';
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
import { flushSync } from 'react-dom';
import { readFollowUp } from '../followUpModel';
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
  // The section open in the ticket's menu.
  const [activeTab, setActiveTab] = useState('details');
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
  // The network details are fetched in their own section, so it is opened first (drawn at once, for its handle to exist).
  const refetchNetwork = () => {
    flushSync(() => setActiveTab('overview'));
    network.current?.refetch();
  };
  const hasSide = !!readFollowUp(ticket) || (ticket.linkedTickets?.length ?? 0) > 0;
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
            sla={strip}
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
                refetchNetwork={ebu ? undefined : refetchNetwork}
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
            <TicketCustomerCard ticket={ticket} customerName={customer?.name} />
          )}

          {/* Warnings that change what the agent can do next. */}
          {banners.map((b) => (
            <p key={b} className="notice-warning p-3 body-text" role="status">{b}</p>
          ))}

          {/* The ticket's records, one section each, chosen from the collapsible icon menu Customer 360 uses. */}
          <div className="ticket-tabs">
            <Tabs
              orientation="vertical"
              rail
              activeKey={activeTab}
              onChange={setActiveTab}
              items={[
                {
                  key: 'details',
                  label: 'Issue Details', icon: CLIPBOARD,
                  content: (
                    <section aria-label="Issue details">
                      <h2 className="title title-md mb-3">Issue Details</h2>
                      <TicketDetailsTab ticket={ticket} issueFirst={!ebu} now={nowMs} updateRecord={updateRecord} />
                    </section>
                  ),
                },
                // Where the ticket has got to; an enterprise ticket has only the Workflow Log in Audit & Logs.
                ...(ebu ? [] : [{
                  key: 'lifecycle',
                  label: 'Ticket Lifecycle', icon: LAYERS,
                  content: (
                    <section className="ticket-section" aria-label="Ticket Lifecycle">
                      <h2 className="title title-md">Ticket Lifecycle</h2>
                      <TicketWorkflowTab ticket={ticket} messages={ticketMessages} showCurrent />
                    </section>
                  ),
                }]),
                { key: 'interaction', label: 'Interaction Details', icon: HEADSET, content: <TicketInteractionCard ticket={ticket} showGuide={!ebu} /> },
                { key: 'others', label: 'Other Tickets', icon: TICKET, content: <TicketCustomerHistoryCard ticket={ticket} /> },
                {
                  key: 'overview',
                  label: 'Overview & Network Details', icon: SIGNAL_TOWER,
                  content: <TicketNetworkDetailsTab key={ticket.ticketId} ref={network} ticket={ticket} terminal={terminal || (!ebu && !canChange)} save={saveNetworkDetails} fetchLabel={ebu ? undefined : 'Re-fetch Network'} />,
                },
                { key: 'attachments', label: 'Attachments', icon: FILE, content: <TicketAttachmentsTab attachments={attachments} terminal={terminal} readOnly={!ebu && !canChange} attach={attach} remove={removeAttachment} /> },
                {
                  key: 'activities',
                  label: 'Activities', icon: ACTIVITY,
                  content: <TicketActivitiesTab ticket={ticket} messages={ticketMessages} activities={activities} addNote={addNote} closeActivity={closeActivity} associateActivity={associateActivity} addManualActivity={addManualActivity} addCallback={addCallback} setCallbackStatusOf={setCallbackStatusOf} />,
                },
                { key: 'notes', label: 'Notes', icon: PEN_ICON, content: <TicketNotesCard notes={notes} noteText={noteText} setNoteText={setNoteText} addNote={addNote} blockedReason={p4Rules.notes.blockedStatuses.includes(ticket.status) ? `A note cannot be added to a ${ticket.status} ticket.` : undefined} /> },
                {
                  key: 'communication',
                  label: 'Communication', icon: CHAT,
                  content: <TicketCommunicationTab ticketId={ticket.ticketId} customerId={ticket.customerId} ticket={ticket} onSend={notify} />,
                },
                { key: 'itsm', label: 'ITSM', icon: DATABASE, content: <TicketItsmTab ticket={ticket} rules={p4Rules} canAct={canChange} actions={p4} /> },
                {
                  key: 'wfm',
                  label: 'WFM', icon: CALENDAR,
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
                { key: 'escalation', label: 'Escalation', icon: TREND_UP, content: <TicketEscalationTab ticket={ticket} rules={p4Rules} now={new Date(nowMs)} canAct={canChange} actions={p4} /> },
                {
                  key: 'resolution',
                  label: 'Resolution & Feedback', icon: CHECK_CIRCLE,
                  content: <TicketResolutionTab key={ticket.ticketId} ticket={ticket} rules={p4Rules} issues={actualIssues} customer={customer} canAct={canChange} actions={p4} />,
                },
                { key: 'sla', label: 'SLA & Team Time', icon: CLOCK, content: <TicketSlaTab ticket={ticket} rules={p4Rules} now={new Date(nowMs)} auditRecords={auditRecords} /> },
                {
                  key: 'audit',
                  label: 'Audit & Logs', icon: HISTORY,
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
          </div>
        </div>

        {/* Only while there is something for it: without a follow-up or a linked duplicate the ticket takes the full width. */}
        {hasSide && (
        <div className="split-pane-side split-pane-half">
          {/* The scheduled follow-up, when there is one, at the top of this column; rescheduled or cancelled from here or from the action buttons. */}
          <TicketFollowUpCard ticket={ticket} onReschedule={() => setFollowUpOpen(true)} onCancel={cancelFollowUp} />

          <TicketLinksCard ticket={ticket} />
        </div>
        )}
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
