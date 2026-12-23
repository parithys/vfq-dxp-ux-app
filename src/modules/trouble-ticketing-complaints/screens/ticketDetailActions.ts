import { forgetDocumentFile, readFileAsDataUrl, rememberDocumentFile } from '@vfq-it-stack/dxp-ui';
import { notificationRecord } from '../notificationRecord';
import { resolutionFormGaps } from '../p4/resolutionFeedbackModel';
import { checkTransition, type LifecycleAction, type LifecycleInput, type PendingKind, type TicketLink } from '../ticketLifecycle';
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
  /** Whether the signed-in role may change the ticket: taking ownership checks it, not only the button. */
  canChange: boolean;
  /** From useSubmitGuard(): one action at a time, a failure becomes a toast, never a silent no-op or an unhandled rejection. */
  guard: (action: () => Promise<unknown> | unknown) => Promise<boolean>;
  /** The statuses in which a note cannot be added (ticket-detail-rules.json). */
  noteBlockedStatuses?: readonly string[];
}

// Action handlers for TicketDetail (plain closures, not hooks - called after
// the "no ticket" early return, exactly as they were declared inline).
export function createTicketActions({ ticket, s, notes, activities, attachments, openActivities, terminal, withinReopenWindow, canChange, guard, noteBlockedStatuses = [] }: TicketActionsInput) {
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

  const audit = async (fieldModified: string, newValue: string, previousValue?: string, recordId = ticket.ticketId) => {
    await createRecord('audit-trail', {
      auditId: `AUD-TT-${Date.now().toString().slice(-6)}${recordId === ticket.ticketId ? '' : '-L'}`,
      recordType: 'Ticket',
      recordId,
      employeeUser: CURRENT_AGENT,
      // The signed-in user's role, so the Audit Trail shows who (by role) made the change.
      ...(s.jobTitle ? { role: s.jobTitle } : {}),
      fieldModified,
      newValue,
      ...(previousValue !== undefined ? { previousValue } : {}),
      timestamp: new Date().toISOString(),
    });
  };

  // Every status change asks the lifecycle rules first (ticketLifecycle.ts); a refusal changes nothing and says why.
  const gate = (action: LifecycleAction, input: LifecycleInput = {}): string | undefined => {
    const check = checkTransition(ticket, action, input);
    if (check.ok) return check.to;
    pushToast('error', check.reason);
    return undefined;
  };

  const addActivity = (description: string, type: Activity['type'] = 'Auto', open = false) => [
    ...activities,
    { type, description, createdAt: new Date().toISOString(), createdBy: CURRENT_AGENT, open },
  ];

  const notify = async (smsText: string, eventKey?: string) => {
    await createRecord('osb-notifications', await notificationRecord(ticket.ticketId, smsText, eventKey));
  };

  // The Notes card passes nothing (it reads its own field); the Activities tab's Add Note passes the text it holds.
  const addNote = async (text: string = noteText) => {
    if (!text.trim()) return;
    // BRSD RES-04: no note once the ticket is Closed, Resolved or Cancelled (the statuses are configured).
    if (noteBlockedStatuses.includes(ticket.status)) {
      pushToast('error', `A note cannot be added to a ${ticket.status} ticket.`);
      return;
    }
    const next = [...notes, { author: CURRENT_AGENT, text: text.trim(), createdAt: new Date().toISOString() }];
    // BRSD RES-04.2: when someone other than the owner adds a note, the owner is told in the system; the notification is recorded against the ticket and noted on its activity log and audit trail.
    const ownerToNotify = ticket.assignedTo && ticket.assignedTo !== CURRENT_AGENT ? ticket.assignedTo : undefined;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      publicNotes: next,
      ...(ownerToNotify ? { activities: addActivity(`Note added by ${CURRENT_AGENT}; owner ${ownerToNotify} notified.`) } : {}),
    });
    if (ownerToNotify) {
      await audit('Note - Owner Notified', ownerToNotify);
      await notify(`${CURRENT_AGENT} added a note to ticket ${ticket.ticketId}; owner ${ownerToNotify} notified.`, 'ticket-note-added');
    }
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
    if (!canChange) {
      pushToast('error', 'Your role cannot take ownership of this ticket.');
      return;
    }
    const to = gate('assign');
    if (!to) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      assignedTo: CURRENT_AGENT,
      assignedAt: new Date().toISOString(),
      status: to,
      activities: addActivity(`Ticket assigned to ${CURRENT_AGENT}.`),
    });
    await audit('Assignment', CURRENT_AGENT);
    if (to !== ticket.status) await audit('Status', to, ticket.status);
    await notify(`Ticket ${ticket.ticketId} assigned to ${CURRENT_AGENT}.`, 'ticket-assigned');
    pushToast('success', `Ticket ${ticket.ticketId} assigned to you.`);
  };

  // WF-04: the owner starts work on an Assigned ticket. The status stays Assigned (the app has no In Progress); the start is recorded.
  const startInvestigation = async () => {
    if (!gate('start-investigation')) return;
    const at = new Date().toISOString();
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { investigationStartedAt: at, activities: addActivity(`Investigation started by ${CURRENT_AGENT}.`) });
    await audit('Investigation', 'Started');
    pushToast('success', 'Investigation started.');
  };

  // WF-06 / WF-07: work pauses on a pending sub-status; the status stays Assigned. No SLA pause is applied (none is approved).
  const setPending = async (input: { kind: PendingKind; reason: string; dependency?: string }) => {
    const action: LifecycleAction = input.kind === 'On Hold' ? 'put-on-hold' : 'request-information';
    if (!gate(action, { pendingKind: input.kind, reason: input.reason, dependency: input.dependency })) return;
    const pending = { kind: input.kind, reason: input.reason.trim(), ...(input.dependency?.trim() ? { dependency: input.dependency.trim() } : {}), since: new Date().toISOString(), by: CURRENT_AGENT };
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      pending,
      activities: addActivity(`${input.kind}: ${pending.reason}${pending.dependency ? `; waiting on ${pending.dependency}` : ''}.`),
    });
    await audit('Sub-Status', input.kind, '—');
    pushToast('warning', `Ticket ${ticket.ticketId} is ${input.kind}.`);
  };

  // WF-08: the dependency is addressed; the sub-status clears and work carries on.
  const resume = async (evidence: string) => {
    if (!ticket.pending || !gate('resume', { reason: evidence })) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { pending: null, activities: addActivity(`Resumed from ${ticket.pending.kind}: ${evidence.trim()}.`) });
    await audit('Sub-Status', '—', ticket.pending.kind);
    pushToast('success', `Ticket ${ticket.ticketId} resumed.`);
  };

  // WF-10: a supervisor sets the priority with a rationale. The status is kept and the SLA is not recomputed (no approved rule for it).
  const changePriority = async ({ priority, reason }: { priority: string; reason: string }) => {
    if (!gate('change-priority', { priority, reason })) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { priority, activities: addActivity(`Priority changed from ${ticket.priority} to ${priority}: ${reason.trim()}.`) });
    await audit('Priority', priority, ticket.priority);
    pushToast('success', `Ticket ${ticket.ticketId} is now ${priority}.`);
  };

  // WF-16: two distinct tickets are linked as duplicates, the link written on both so each shows the other. Neither is closed: no approved
  // closure rule exists for a duplicate.
  const linkDuplicate = async ({ targetId, reason }: { targetId: string; reason: string }) => {
    const target = s.tickets.find((t) => t.ticketId === targetId.trim());
    if (!gate('link-duplicate', { targetId, targetExists: !!target, reason }) || !target) return;
    const at = new Date().toISOString();
    const link = (ticketId: string): TicketLink => ({ ticketId, reason: reason.trim(), at, by: CURRENT_AGENT });
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      linkedTickets: [...(ticket.linkedTickets ?? []), link(target.ticketId)],
      activities: addActivity(`Linked as a duplicate of ${target.ticketId}: ${reason.trim()}.`),
    });
    await updateRecord('trouble-tickets', 'ticketId', target.ticketId, {
      linkedTickets: [...(target.linkedTickets ?? []).filter((l) => l.ticketId !== ticket.ticketId), link(ticket.ticketId)],
      activities: [...(target.activities ?? []), { type: 'Auto', description: `Linked as a duplicate of ${ticket.ticketId}: ${reason.trim()}.`, createdAt: at, createdBy: CURRENT_AGENT, open: false }],
    });
    await audit('Linked Ticket', target.ticketId, '—');
    await audit('Linked Ticket', ticket.ticketId, '—', target.ticketId);
    pushToast('success', `Ticket ${ticket.ticketId} linked to ${target.ticketId}.`);
  };

  // WF-09: after an escalation the ticket is explicitly returned to work, with what the escalation produced.
  const returnToWork = async (note: string) => {
    const to = gate('return-to-work', { reason: note });
    if (!to) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { status: to, activities: addActivity(`Returned to work after escalation: ${note.trim()}.`) });
    await audit('Status', to, ticket.status);
    pushToast('success', `Ticket ${ticket.ticketId} returned to work.`);
  };

  // WF-12: the resolution is verified (customer or system) before the ticket is Completed. One that is not confirmed stays Solved, recorded.
  const validateResolution = async (v: { method: string; notes: string; confirmed: boolean }) => {
    const to = gate('validate-resolution', { verification: v, openActivities: openActivities.length });
    if (!to) return false;
    const at = new Date().toISOString();
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: to,
      resolutionValidation: { ...v, at, by: CURRENT_AGENT },
      activities: addActivity(`Resolution ${v.confirmed ? 'confirmed' : 'NOT confirmed'} (${v.method}): ${v.notes.trim()}.${v.confirmed ? ' Marked Completed.' : ' Left Solved for the owner to review.'}`),
    });
    await audit('Resolution Validation', `${v.confirmed ? 'Confirmed' : 'Not confirmed'} - ${v.method}`);
    if (to !== ticket.status) await audit('Status', to, ticket.status);
    pushToast(v.confirmed ? 'success' : 'warning', v.confirmed ? `Ticket ${ticket.ticketId} marked Completed.` : 'Resolution not confirmed; the ticket stays Solved.');
    return true;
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
    await notify(`Ticket ${ticket.ticketId} reassigned from ${ticket.queue} to ${reassignQueue}.`, 'ticket-reassigned');
    pushToast('success', `Ticket ${ticket.ticketId} reassigned to ${reassignQueue}.`);
    setReassignQueue('');
  };

  // MPRA_001_ESC-05: manual escalation with mandatory reason. Also models
  // ESC-06/07's distribution-list/hierarchical notification as a persisted
  // notification record rather than a real email/DL send.
  const escalate = async () => {
    // BRSD ESC-01 (manual): the reason is picked from the list; ASC-01.4: an optional free-text sub-reason. Not offered once the ticket is Resolved or Closed.
    const reason = escalateReason;
    if (!gate('escalate', { reason })) return;
    // Both the reason and the sub-reason are mandatory on the form.
    const subReason = escalateSubReason.trim();
    if (!subReason) return;
    const entry = { reason, ...(subReason ? { subReason } : {}), escalatedAt: new Date().toISOString(), escalatedBy: CURRENT_AGENT, team: ticket.queue };
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Escalate',
      // An escalation takes over from a pending wait.
      ...(ticket.pending ? { pending: null } : {}),
      escalations: [...(ticket.escalations ?? []), entry],
      activities: addActivity(`Escalated - reason: ${reason}${subReason ? ` (${subReason})` : ''}.`),
    });
    await audit('Status', 'Escalate', ticket.status);
    await notify(`Ticket ${ticket.ticketId} escalated (${reason}) - distribution list and next-hierarchy-position notified (ESC-06/07).`, 'ticket-escalated');
    pushToast('warning', `Ticket ${ticket.ticketId} escalated.`);
    setEscalateOpen(false);
    setEscalateReason('');
    setEscalateSubReason('');
  };

  // MPRA_001_RES-01: gated on Resolution Code + Hashtag + Actual Issue.
  const resolve = async () => {
    // P4: an open ITSM incident blocks the resolution.
    if ((ticket.itsmIncidents ?? []).some((i) => i.status !== 'Resolved')) {
      pushToast('error', 'An ITSM incident is open. Resolve it before resolving the ticket.');
      return;
    }
    // BRSD RES-05: the Resolution form (Actual Issue, Root Cause, Resolution Category and Subcategory) is complete before the ticket can be resolved.
    const gaps = resolutionFormGaps(ticket.resolutionDetails ?? undefined);
    if (gaps.length > 0) {
      pushToast('error', `Complete the Resolution & Feedback form first: ${gaps.join(', ')}.`);
      return;
    }
    if (!gate('resolve', { resolutionCode, hashtags: resolutionHashtags })) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Solved',
      resolutionCode,
      hashtags: resolutionHashtags,
      activities: addActivity(`Marked Solved - ${resolutionCode}.`),
    });
    await audit('Status', 'Solved', ticket.status);
    await notify(`Ticket ${ticket.ticketId} marked Solved (${resolutionCode}).`, 'ticket-resolved');
    pushToast('success', `Ticket ${ticket.ticketId} marked Solved.`);
    setResolveOpen(false);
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
    // BRSD RES-04: closure is blocked while any activity is open.
    if (openActivities.length > 0) {
      pushToast('error', `Close the ${openActivities.length === 1 ? 'open activity' : `${openActivities.length} open activities`} before closing the ticket.`);
      return;
    }
    if (!gate('close')) return;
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
    await audit('Status', 'Closed', ticket.status);
    if (retentionCode) await audit('Resolution Code (retention)', retentionCode);
    await notify(`Ticket ${ticket.ticketId} closed. A customer satisfaction survey has been triggered (CSA-01/02, Medallia).`, 'ticket-closed');
    pushToast('success', `Ticket ${ticket.ticketId} closed.`);
    setRetentionCloseOpen(false);
    setRetentionResolutionCode('');
  };

  // MPRA_001_RES-11: mandatory reason code, excluded from performance reporting.
  const cancel = async () => {
    if (!gate('cancel', { reason: cancelReason })) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Cancelled',
      ...(ticket.pending ? { pending: null } : {}),
      cancelReason,
      excludedFromReporting: true,
      activities: addActivity(`Cancelled - reason: ${cancelReason}.`),
    });
    await audit('Status', 'Cancelled', ticket.status);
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
    if (!gate('send-to-approval')) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Pending Approval',
      approvalDecision: null,
      approvalReasonCode: null,
      approvalNotes: null,
      activities: addActivity('Sent to approval (test).'),
    });
    await audit('Status', 'Pending Approval', ticket.status);
    pushToast('warning', `Ticket ${ticket.ticketId} sent to approval.`);
  };

  // MPRA_001_RES-10: reopen only within the configured window (P-12 -
  // placeholder pending VFQ confirmation), with a mandatory reason, returning
  // status to "Not Solved" (not a separate "Reopened" state) and incrementing
  // reopenCount.
  const reopen = async () => {
    if (!gate('reopen', { reason: reopenReason, withinReopenWindow })) return;
    await updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, {
      status: 'Not Solved',
      reopenCount: (ticket.reopenCount ?? 0) + 1,
      activities: addActivity(`Reopened - reason: ${reopenReason}.`),
    });
    await audit('Status', 'Not Solved (Reopened)', ticket.status);
    await notify(`Ticket ${ticket.ticketId} reopened - reason: ${reopenReason}.`, 'ticket-reopened');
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
    changePriority: guarded(changePriority),
    linkDuplicate: guarded(linkDuplicate),
    resolve: guarded(resolve),
    startInvestigation: guarded(startInvestigation),
    returnToWork: guarded(returnToWork),
    setPending: guarded(setPending),
    resume: guarded(resume),
    validateResolution: guarded(validateResolution),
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
