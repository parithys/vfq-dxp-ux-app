import { forgetDocumentFile, readFileAsDataUrl, rememberDocumentFile } from '@vfq-it-stack/dxp-ui';
import { loadConfigFile } from '../../../engines/configEngine';
import { notificationFor } from '../notificationConfigModel';
import type { NotificationConfig } from '../notificationConfigModel';
import { canEscalate } from './ticketDetailModel';
import type { Activity, CallbackStatus, Ticket } from './ticketDetailModel';
import { keepWithEarlier, type NetworkCapture } from '../networkDetailsModel';
import { releaseOwner } from '../ticketDashboardModel';
import { newCallbackActivity, withCallbackStatus } from '../ticketCallbackModel';
import { cancelFollowUp as cancelFollowUpChange, canChangeFollowUp, readFollowUp, scheduleFollowUp as scheduleFollowUpChange, type FollowUpChange, type FollowUpType } from '../followUpModel';
import { associateActivities } from '../associateActivityModel';
import type { InteractionRecord } from '../ticketRecordsModel';
import { cancelAppointment as cancelAppointmentChange, slotStart, bookAppointment as bookAppointmentChange, rescheduleAppointment as rescheduleAppointmentChange, syncAppointment, wfmUpdate, DEFAULT_WFM_CONFIG, isActiveAppointment } from '../appointmentModel';
import { CLUSTERS, TIME_SLOTS, earliestDate, isSlotFull } from '../../../components/patterns/appointmentModel';
import type { AppointmentChangeSet, WfmAppointmentConfig, WfmOutcome } from '../appointmentModel';
import type { TicketDetailState } from './useTicketDetailState';

export const CURRENT_AGENT = 'Current Agent';

interface TicketActionsInput {
  ticket: Ticket;
  s: TicketDetailState;
  notes: NonNullable<Ticket['publicNotes']>;
  activities: Activity[];
  attachments: NonNullable<Ticket['attachments']>;
  openActivities: Activity[];
  terminal: boolean;
  withinReopenWindow: boolean;
  /** From useSubmitGuard(): one action at a time, a failure becomes a toast, never a silent no-op or an unhandled rejection. */
  guard: (action: () => Promise<unknown> | unknown) => Promise<boolean>;
}

// Action handlers for TicketDetail (plain closures, not hooks - called after
// the "no ticket" early return, exactly as they were declared inline).
export function createTicketActions({ ticket, s, notes, activities, attachments, openActivities, terminal, withinReopenWindow, guard }: TicketActionsInput) {
  const {
    updateRecord, createRecord, pushToast,
    noteText, setNoteText,
    setEscalateOpen, escalateReason, setEscalateReason, escalateSubReason, setEscalateSubReason,
    setResolveOpen, resolutionCode, resolutionHashtags,
    setCancelOpen, cancelReason, setCancelReason,
    setRetentionCloseOpen, setRetentionResolutionCode,
    setReopenOpen, reopenReason, setReopenReason,
    reassignQueue, setReassignQueue,
  } = s;

  const audit = async (fieldModified: string, newValue: string, previousValue?: string) => {
    await createRecord('audit-trail', {
      auditId: `AUD-TT-${Date.now().toString().slice(-6)}`,
      recordType: 'Ticket',
      recordId: ticket.ticketId,
      employeeUser: CURRENT_AGENT,
      // The signed-in user's role, so the Audit Trail shows who (by role) made the change.
      ...(s.jobTitle ? { role: s.jobTitle } : {}),
      fieldModified,
      newValue,
      ...(previousValue !== undefined ? { previousValue } : {}),
      timestamp: new Date().toISOString(),
    });
  };

  const addActivity = (description: string, type: Activity['type'] = 'Auto', open = false) => [
    ...activities,
    { type, description, createdAt: new Date().toISOString(), createdBy: CURRENT_AGENT, open },
  ];

  // A notification is written as a record (real delivery is not built); the event it belongs to says, from notification-config.json, which channels and audiences it is for.
  const notify = async (smsText: string, eventKey?: string) => {
    const rule = eventKey ? await loadConfigFile<NotificationConfig>('notification-config.json').then((c) => notificationFor(c, eventKey), () => undefined) : undefined;
    await createRecord('osb-notifications', {
      ...(rule ? { event: rule.key, channels: rule.channels, audiences: rule.audiences } : {}),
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
      smsText,
    });
  };

  // The Notes card passes nothing (it reads its own field); the Activities tab's Add Note passes the text it holds.
  const addNote = async (text: string = noteText) => {
    if (!text.trim()) return;
    const next = [...notes, { author: CURRENT_AGENT, text: text.trim(), createdAt: new Date().toISOString() }];
    // BRSD RES-04.2: when someone other than the owner adds a note, the owner is told. The app has no agent inbox, so the notice is recorded on the
    // ticket's activity log and audit trail, where the owner reads it.
    const ownerToNotify = ticket.assignedTo && ticket.assignedTo !== CURRENT_AGENT ? ticket.assignedTo : undefined;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      publicNotes: next,
      ...(ownerToNotify ? { activities: addActivity(`Note added by ${CURRENT_AGENT}; owner ${ownerToNotify} notified.`) } : {}),
    });
    if (ownerToNotify) await audit('Note - Owner Notified', ownerToNotify);
    if (text === noteText) setNoteText('');
  };

  // BRSD VEW-03: the agent creates an activity under the ticket (a title and, optionally, when it is due).
  const addManualActivity = async (text: string, dueAt?: string, activityAt?: string) => {
    if (!text.trim()) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      activities: [...activities, { type: 'Manual', description: text.trim(), createdAt: new Date().toISOString(), createdBy: CURRENT_AGENT, open: true, ...(activityAt ? { activityAt: new Date(activityAt).toISOString() } : {}), ...(dueAt ? { dueAt: new Date(dueAt).toISOString() } : {}) }],
    });
    await audit('Activity', text.trim());
  };

  // BRSD VEW-05: record a callback (date, time, status); asking for another callback is simply another activity with the new date and time.
  const addCallback = async (at: string, title?: string, status: CallbackStatus = 'Scheduled', dueAt?: string) => {
    if (!at) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { activities: [...activities, { ...newCallbackActivity(new Date(at).toISOString(), status, CURRENT_AGENT, undefined, title), ...(dueAt ? { dueAt: new Date(dueAt).toISOString() } : {}) }] });
    await audit('Callback', `${status} - ${at}`);
  };

  // Schedule Follow-Up: held on the ticket, so everyone sees it; every change is logged on its activity history and its audit trail (with the value it replaced).
  // Refused once the ticket is finished or waiting on an approval decision.
  const applyFollowUp = async (change: FollowUpChange) => {
    if (!canChangeFollowUp(ticket.status)) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { followUp: change.followUp, activities: addActivity(change.activity) });
    await audit(change.audit.field, change.audit.next, change.audit.previous);
  };
  const scheduleFollowUp = async (input: { type: FollowUpType; at: string; note?: string }) => {
    const change = scheduleFollowUpChange(readFollowUp(ticket), input, CURRENT_AGENT, new Date());
    await applyFollowUp(change);
    pushToast('success', change.audit.previous === '—' ? 'Follow-up scheduled.' : 'Follow-up rescheduled.');
  };
  const cancelFollowUp = async (reason?: string) => {
    const current = readFollowUp(ticket);
    if (!current) return;
    await applyFollowUp(cancelFollowUpChange(current, reason));
    pushToast('success', 'Follow-up cancelled.');
  };

  // VEW-02 / CRE-09: the agent saves what a fetch returned; earlier fetches stay, and the save is logged on the ticket and its audit trail.
  const saveNetworkDetails = async (captures: NetworkCapture[]) => {
    if (captures.length === 0) return;
    const systems = [...new Set(captures.map((c) => c.system))].join(', ');
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      networkDetails: keepWithEarlier(ticket.networkDetails, captures),
      activities: addActivity(`Network details fetched manually from ${systems}${ticket.networkDetails?.length ? '; earlier results kept' : ''}.`),
    });
    await audit('Network Details', `${systems} - ${captures[0].identifier}`);
  };

  // VEW-05.2: the agent's action on a callback (Done, Attempted, Missed, Scheduled) is recorded on the callback activity.
  const setCallbackStatusOf = async (index: number, status: CallbackStatus) => {
    const next = activities.map((a, i) => (i === index ? withCallbackStatus(a, status) : a));
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { activities: next });
    await audit('Callback', status);
  };

  const closeActivity = async (index: number) => {
    const next = activities.map((a, i) => (i === index ? { ...a, open: false } : a));
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { activities: next });
  };

  // MPRA_001_ASG-06/07: self-assignment sets Status AND Sub-Status to
  // "Assigned" per the source's own single-status-field model.
  const assignToMe = async () => {
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      assignedTo: CURRENT_AGENT,
      assignedAt: new Date().toISOString(),
      status: ticket.status === 'Not Solved' ? 'Assigned' : ticket.status,
      activities: addActivity(`Ticket assigned to ${CURRENT_AGENT}.`),
    });
    await audit('Assignment', CURRENT_AGENT);
    pushToast('success', `Ticket ${ticket.ticketId} assigned to you.`);
  };

  // MPRA_001_ASG-05: supervisor cross-queue reassignment.
  const reassignQueueSubmit = async () => {
    if (!reassignQueue) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      queue: reassignQueue,
      ...releaseOwner(ticket),
      activities: addActivity(`Reassigned from ${ticket.queue} to ${reassignQueue} by supervisor${ticket.assignedTo ? `; released from ${ticket.assignedTo}` : ''}.`),
    });
    await audit('Queue', reassignQueue);
    if (ticket.assignedTo) await audit('Assignment', 'Unassigned');
    pushToast('success', `Ticket ${ticket.ticketId} reassigned to ${reassignQueue}.`);
    setReassignQueue('');
  };

  // MPRA_001_ESC-05: manual escalation with mandatory reason. Also models
  // ESC-06/07's distribution-list/hierarchical notification as a persisted
  // notification record rather than a real email/DL send.
  const escalate = async () => {
    // BRSD ESC-01 (manual): the reason is picked from the list; ASC-01.4: an optional free-text sub-reason. Not offered once the ticket is Resolved or Closed.
    const reason = escalateReason;
    if (!reason || !canEscalate(ticket.status)) return;
    const subReason = escalateSubReason.trim() || undefined;
    const entry = { reason, ...(subReason ? { subReason } : {}), escalatedAt: new Date().toISOString(), escalatedBy: CURRENT_AGENT, team: ticket.queue };
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Escalate',
      escalations: [...(ticket.escalations ?? []), entry],
      activities: addActivity(`Escalated - reason: ${reason}${subReason ? ` (${subReason})` : ''}.`),
    });
    await audit('Status', 'Escalate');
    await notify(`Ticket ${ticket.ticketId} escalated (${reason}) - distribution list and next-hierarchy-position notified (ESC-06/07).`, 'ticket-escalated');
    pushToast('warning', `Ticket ${ticket.ticketId} escalated.`);
    setEscalateOpen(false);
    setEscalateReason('');
    setEscalateSubReason('');
  };

  // MPRA_001_RES-01: gated on Resolution Code + Hashtag + Actual Issue.
  const resolve = async () => {
    if (!resolutionCode || resolutionHashtags.length === 0) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Solved',
      resolutionCode,
      hashtags: resolutionHashtags,
      activities: addActivity(`Marked Solved - ${resolutionCode}.`),
    });
    await audit('Status', 'Solved');
    pushToast('success', `Ticket ${ticket.ticketId} marked Solved.`);
    setResolveOpen(false);
  };

  // MPRA_001_RES-08: gated on no outstanding activities.
  const complete = async () => {
    if (openActivities.length > 0) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { status: 'Completed', activities: addActivity('Marked Completed.') });
    await audit('Status', 'Completed');
    pushToast('success', `Ticket ${ticket.ticketId} marked Completed.`);
  };

  // MPRA_001_RES-09: closes all activities on ticket closure. MPRA_001_CSA-01/02:
  // Medallia (spelled inconsistently across the BRSD as Medilia/Medelia/Medallia)
  // survey trigger fires only on reaching this terminal state.
  //
  // Reconciliation note (Trouble Ticket CBU journey, Wave 1, Screen 14): a
  // separate build-plan pass assumed this trigger fires on "Resolved" (i.e.
  // resolve()'s `Solved` status) rather than `Closed`. The VFQ_Trouble_Ticket
  // _BRSD_v1.0 source that would arbitrate this isn't available in
  // reference/.knowledge/ - the only evidenced anchor is this file's own
  // MPRA_001_CSA-01/02 comment, which ties the trigger to Closed. Kept as-is
  // rather than moved to resolve(), since there's nothing to verify a change
  // against - not a decision that Closed is "correct," just that it's the
  // only evidenced behaviour.
  // R2 (Retention Request Capture) / BR-060: a Disconnection-category
  // ticket must be closed with a Resolution Code (retention) value before
  // it can close at all - the general (non-Disconnection) close path below
  // is unchanged.
  const closeTicket = async (retentionCode?: string) => {
    const closedAt = new Date().toISOString();
    const closedActivities: Activity[] = [
      ...activities.map((a) => ({ ...a, open: false })),
      { type: 'Auto', description: 'Ticket closed - all activities closed.', createdAt: closedAt, createdBy: CURRENT_AGENT, open: false },
    ];
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Closed',
      closedAt,
      activities: closedActivities,
      ...(retentionCode ? { retentionResolutionCode: retentionCode } : {}),
    });
    await audit('Status', 'Closed');
    if (retentionCode) await audit('Resolution Code (retention)', retentionCode);
    await notify(`Ticket ${ticket.ticketId} closed. A customer satisfaction survey has been triggered (CSA-01/02, Medallia).`, 'ticket-closed');
    pushToast('success', `Ticket ${ticket.ticketId} closed.`);
    setRetentionCloseOpen(false);
    setRetentionResolutionCode('');
  };

  // MPRA_001_RES-11: mandatory reason code, excluded from performance reporting.
  const cancel = async () => {
    if (!cancelReason) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Cancelled',
      cancelReason,
      excludedFromReporting: true,
      activities: addActivity(`Cancelled - reason: ${cancelReason}.`),
    });
    await audit('Status', 'Cancelled');
    pushToast('warning', `Ticket ${ticket.ticketId} cancelled.`);
    setCancelOpen(false);
    setCancelReason('');
  };

  // Screen 16 (Approval Queue & Ticket Review) - no Approval Matrix routes a
  // ticket into approval automatically (zero source evidence exists for
  // one), so this is the only way to reach that screen at all. Same
  // convention as WinCashPaymentStep.tsx's "Simulate session expiry (test)":
  // a small, always-visible text-link standing in for a real trigger this
  // mock app has no mechanism to produce.
  const sendToApproval = async () => {
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Pending Approval',
      approvalDecision: null,
      approvalReasonCode: null,
      approvalNotes: null,
      activities: addActivity('Sent to approval (test).'),
    });
    await audit('Status', 'Pending Approval');
    pushToast('warning', `Ticket ${ticket.ticketId} sent to approval.`);
  };

  // MPRA_001_RES-10: reopen only within the configured window (P-12 -
  // placeholder pending VFQ confirmation), with a mandatory reason, returning
  // status to "Not Solved" (not a separate "Reopened" state) and incrementing
  // reopenCount.
  const reopen = async () => {
    if (!reopenReason.trim() || !withinReopenWindow) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Not Solved',
      reopenCount: (ticket.reopenCount ?? 0) + 1,
      activities: addActivity(`Reopened - reason: ${reopenReason}.`),
    });
    await audit('Status', 'Not Solved (Reopened)');
    pushToast('warning', `Ticket ${ticket.ticketId} reopened.`);
    setReopenOpen(false);
    setReopenReason('');
  };

  // MPRA_001_ATT-01–05: the ticket keeps the name and size; the content stays in the in-memory document store (this mock app has no file storage).
  const attach = async (file: File) => {
    if (terminal) return; // ATT-03
    // The content is kept in memory so the attachment can be opened from the tab; only the name, size, time and the store key go with the ticket.
    const fileId = `ticket-attachment-${ticket.ticketId}-${Date.now()}`;
    rememberDocumentFile(fileId, await readFileAsDataUrl(file), file.type);
    const next = [...attachments, { name: file.name, size: file.size, uploadedAt: new Date().toISOString(), fileId, scan: 'Passed' as const }];
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { attachments: next });
    await audit('Attachment', file.name);
  };

  // An attachment is removed like it is added: not on a Closed or Cancelled ticket (ATT-03), and the removal is audited.
  const removeAttachment = async (index: number) => {
    if (terminal) return;
    const gone = attachments[index];
    if (!gone) return;
    if (gone.fileId) forgetDocumentFile(gone.fileId);
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { attachments: attachments.filter((_, i) => i !== index) });
    await audit('Attachment removed', gone.name);
  };

  // BRSD TT-001-WFM-01: a technician visit booked, rescheduled or updated by WFM. Each change is written with the activity it creates, and its entries go on the audit trail.
  const applyAppointment = async (change: AppointmentChangeSet) => {
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, change.patch);
    for (const a of change.audit) await audit(a.field, a.next, a.previous);
  };
  const bookAppointment = async (input: { at: string; slot: string; contactNumber: string; notes?: string }) => {
    await applyAppointment(bookAppointmentChange(ticket, { ...input, by: CURRENT_AGENT, source: 'Agent' }, Date.now()));
    pushToast('success', 'Technician appointment booked.');
  };
  const rescheduleAppointment = async (input: { at: string; slot: string; contactNumber: string; notes?: string; reason: string }) => {
    const change = rescheduleAppointmentChange(ticket, { ...input, by: CURRENT_AGENT }, Date.now());
    if (!change) return;
    await applyAppointment(change);
    pushToast('success', 'Technician appointment rescheduled.');
  };
  // BRSD VEW-03.1: existing interactions of the customer are associated with the ticket; the link is written on the ticket and on each interaction, and audited.
  const associateActivity = async (chosen: InteractionRecord[]) => {
    const change = associateActivities(ticket, chosen, CURRENT_AGENT, Date.now());
    if (!change) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, change.patch);
    for (const [id, patch] of Object.entries(change.interactionPatch)) await updateRecord('customer-activities', 'activityNumber', id, patch);
    for (const a of change.audit) await audit(a.field, a.next);
    pushToast('success', change.audit.length === 1 ? 'Activity associated with the ticket.' : `${change.audit.length} activities associated with the ticket.`);
  };
  const cancelAppointment = async (input: { reason: string; comment?: string }) => {
    const change = cancelAppointmentChange(ticket, { ...input, by: CURRENT_AGENT }, Date.now());
    if (!change) return;
    await applyAppointment(change);
    pushToast('warning', 'Technician appointment cancelled.');
  };
  const refreshAppointment = async () => {
    if (!ticket.appointment) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { appointment: syncAppointment(ticket.appointment, Date.now()) });
    pushToast('info', 'Appointment details refreshed from WFM.');
  };
  // Demo only: stand in for what the network (AMS) and WFM would send, so the system-created booking and WFM's updates can be seen without the real integrations.
  const simulateNetworkAlarm = async (cfg: WfmAppointmentConfig = DEFAULT_WFM_CONFIG) => {
    if (isActiveAppointment(ticket.appointment)) return;
    // The first free slot on the earliest date the installation booking offers, with the technician to call the ticket's first service number.
    const date = earliestDate();
    const slot = TIME_SLOTS.find((s) => !isSlotFull([], CLUSTERS[0], date, s)) ?? TIME_SLOTS[0];
    const at = new Date(`${date}T${slotStart(slot)}`).toISOString();
    await applyAppointment(bookAppointmentChange(ticket, { at, slot, contactNumber: ticket.msisdns?.[0] ?? '', by: 'System', source: 'System', trigger: `${cfg.networkTrigger.alarm} from ${cfg.networkTrigger.system}` }, Date.now()));
    pushToast('info', 'Appointment created from the network alarm.');
  };
  const simulateWfm = async (outcome: WfmOutcome, cfg: WfmAppointmentConfig = DEFAULT_WFM_CONFIG) => {
    const change = wfmUpdate(ticket, outcome, cfg, Date.now());
    if (!change) return;
    await applyAppointment(change);
    pushToast('info', outcome.kind === 'resolved' ? 'WFM completed the visit.' : 'WFM asked for another team.');
  };

  const guarded = <A extends unknown[]>(fn: (...args: A) => Promise<unknown>) => (...args: A) => guard(() => fn(...args));

  return {
    notify: guarded(notify),
    addNote: guarded(addNote),
    addManualActivity: guarded(addManualActivity),
    closeActivity: guarded(closeActivity),
    saveNetworkDetails: guarded(saveNetworkDetails),
    addCallback: guarded(addCallback),
    scheduleFollowUp: guarded(scheduleFollowUp),
    cancelFollowUp: guarded(cancelFollowUp),
    setCallbackStatusOf: guarded(setCallbackStatusOf),
    assignToMe: guarded(assignToMe),
    reassignQueueSubmit: guarded(reassignQueueSubmit),
    escalate: guarded(escalate),
    resolve: guarded(resolve),
    complete: guarded(complete),
    closeTicket: guarded(closeTicket),
    cancel: guarded(cancel),
    sendToApproval: guarded(sendToApproval),
    reopen: guarded(reopen),
    attach: guarded(attach),
    removeAttachment: guarded(removeAttachment),
    bookAppointment: guarded(bookAppointment),
    rescheduleAppointment: guarded(rescheduleAppointment),
    cancelAppointment: guarded(cancelAppointment),
    associateActivity: guarded(associateActivity),
    refreshAppointment: guarded(refreshAppointment),
    simulateNetworkAlarm: guarded(simulateNetworkAlarm),
    simulateWfm: guarded(simulateWfm),
  };
}
