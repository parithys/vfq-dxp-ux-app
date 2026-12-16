// Adds the work done on each ticket to the mock data, so Ticket Detail's Activities, Audit Trail and Workflow Log tabs read real records:
//  - trouble-tickets.json: what the agents did - a call to the customer, the checks they ran, a working note, and a callback on a ticket still being worked
//    (Manual activities and public notes, written as the app's own actions write them: Activity / newCallbackActivity shapes);
//  - audit-trail.json: the field changes the ticket record holds a value for but no date - Pending With and Field Vendor;
//  - osb-notifications.json: the integration calls the ticket's workflow made - the CRM service request, the acknowledgement SMS, the network check
//    (OSS inventory for a fixed service, the HLR for a mobile one; some time out and are retried, a few still retrying or pending), the field work order,
//    the escalation notice and the closing survey SMS (the same texts ticketDetailActions.ts writes).
//   node reference/scripts/seed_ticket_work_records.mjs
// Run it LAST: after seed_sample_tickets.py and seed_2026_ticket_volume.mjs (both rewrite the tickets). It removes what it wrote before (activities and
// notes tagged _seed: TAG, audit ids AUD-WF-*, message ids MSG-WF-*) and writes it again, so a re-run is safe.
//
// Scope: every sample ticket, and the year-volume tickets raised in the last WINDOW_DAYS days (older ones keep their milestones only; the Workflow Log still
// reads their process and SLA steps from the record).
// Rules kept:
//  - Time: every record falls after the ticket was raised (agent work after it was assigned) and before it was finished and before now.
//  - Actors: agent work is by the assignee; an unassigned ticket has no agent work. Integration calls are the system's.
//  - Network check by the service the ticket is on, read the app's way: the ticket's category (Mobile ... / Fixed/5G ...), never its wording.
//  - A ticket waiting on Field or OSN, and still open, has a work order the field system has not answered (PENDING). A finished ticket has nothing pending.
// Everything is chosen by the ticket's position, so a re-run on the same day writes the same records.
import fs from 'node:fs';

const TAG = 'work-records';
const WINDOW_DAYS = 60;
const YEAR_NOTE = 'Year volume 2026 (seed_2026_ticket_volume.mjs)';
const MIN = 60000;
const NOW = Date.now();
const rd = (f) => JSON.parse(fs.readFileSync(`public/mock-data/${f}.json`, 'utf8'));
const wr = (f, v) => fs.writeFileSync(`public/mock-data/${f}.json`, JSON.stringify(v, null, 2) + '\n');

const tickets = rd('trouble-tickets');
const audits = rd('audit-trail').filter((a) => !String(a.auditId).startsWith('AUD-WF-'));
const messages = rd('osb-notifications').filter((m) => !String(m.messageId).startsWith('MSG-WF-'));
const isoZ = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
const ms = (iso) => (iso ? Date.parse(iso) : NaN);
const FINISHED = new Set(['Closed', 'Cancelled', 'Solved', 'Completed']);

const MOBILE_CHECKS = [
  'Checked HLR profile: subscriber attached, 4G/5G enabled, no barring.',
  'Checked the cell sites near the customer: no active alarm.',
  'Checked usage and balance: data bundle active, no throttling.',
  'Reset the subscriber profile on the HLR and asked the customer to restart the handset.',
];
const FIXED_CHECKS = [
  'Ran line diagnostics on the ONT: optical power within range, PPPoE session up.',
  'Checked the OLT port: intermittent drops logged over the last 24 hours.',
  'Checked the CPE remotely: firmware current, rebooted it with the customer on the line.',
  'Checked the 5G router signal: SINR low at the customer location.',
];
const CALLS = [
  (t) => `Called the customer on ${t.msisdns?.[0] ?? 'their contact number'}; confirmed the issue and when it started.`,
  () => 'Customer called in for an update; explained the checks in progress and the expected time.',
  () => 'Called the customer; no answer. Left a voicemail and sent the case number by SMS.',
];
const NOTES = [
  (t) => `Went through the request with the customer (${t.queryIssue ?? t.actualIssue ?? 'as raised'}); details confirmed and added to the ticket.`,
  () => 'Customer prefers to be contacted after 4 pm.',
  () => 'Customer asked for a goodwill credit; to be decided once the fault is fixed.',
];

const TODOS = [
  'Chase the network team for the result of the line check.',
  'Confirm with the customer that the service is back after the fix.',
  'Update the customer on the expected resolution time.',
];

let k = 0;
let auditSeq = 1;
let msgSeq = 1;
const counts = { tickets: 0, activities: 0, notes: 0, audits: 0, messages: 0 };

for (const t of tickets) {
  // Remove this script's earlier work on every ticket, in or out of scope.
  t.activities = (t.activities ?? []).filter((a) => a._seed !== TAG);
  t.publicNotes = (t.publicNotes ?? []).filter((n) => n._seed !== TAG);
  const created = ms(t.createdAt);
  if (Number.isNaN(created)) continue;
  const inYear = t._note === YEAR_NOTE;
  if (inYear && created < NOW - WINDOW_DAYS * 24 * 60 * MIN) continue;
  k++;
  counts.tickets++;
  const finished = FINISHED.has(t.status);
  const endAct = [...t.activities].reverse().find((a) => /^(Cancelled|Ticket closed|Escalation resolved)/.test(a.description));
  const end = Math.min(NOW - 5 * MIN, finished ? ms(t.closedAt ?? endAct?.createdAt) || NOW : NOW);
  const fits = (at) => at > created && at < end;
  const mobile = String(t.category ?? '').startsWith('Mobile');
  const agent = t.assignedTo;
  const assigned = ms(t.assignedAt);

  // --- Integration calls (osb-notifications) ---
  const msg = (at, fields) => {
    if (!fits(at) && at !== created) return;
    messages.push({ messageId: `MSG-WF-${String(msgSeq++).padStart(6, '0')}`, orderId: t.ticketId, dbTimestamp: isoZ(at), server: k % 2 ? 'OSB-PRD-NODE1' : 'OSB-PRD-NODE2', node: k % 2 ? 'Node1' : 'Node2', ...fields });
    counts.messages++;
  };
  msg(created, {
    state: 'COMPLETED', pipeline: 'PS_VFQA_ServiceRequest_Pipeline', stage: 'CreateSR', inboundService: 'PS_VFQA_ServiceRequest', operation: 'CreateServiceRequest',
    request: { customerId: t.customerId, serviceId: t.msisdns?.[0] ?? null, category: t.category ?? null, queue: t.queue ?? null, priority: t.priority ?? null },
    response: { srNumber: t.ticketId, httpStatus: 200, latencyMs: 180 + (k * 37) % 400 },
  });
  msg(created + 2 * MIN, {
    state: 'COMPLETED', pipeline: 'PS_VFQA_Communication_Pipeline', stage: 'SendSMS', inboundService: 'PS_VFQA_Communication', operation: 'CreateCommunication',
    smsText: `Dear customer, we have received your request ${t.ticketId}. We will update you within ${t.slaTargetHours ?? 24} hours.`,
  });
  // The network check: one in five times out first and is retried; on a ticket still open, one in six is still retrying.
  const check = mobile
    ? { pipeline: 'PS_VFQA_HLR_Pipeline', stage: 'QuerySubscriber', inboundService: 'PS_VFQA_HLR', operation: 'QuerySubscriberProfile', response: { attachState: 'ATTACHED', rat: k % 3 ? '5G NSA' : 'LTE', barring: 'NONE', httpStatus: 200 } }
    : { pipeline: 'PS_VFQA_NetworkInventory_Pipeline', stage: 'GetServiceStatus', inboundService: 'PS_VFQA_NetworkInventory', operation: 'GetServiceStatus', response: { ontStatus: 'ONLINE', rxPowerDbm: -(18 + (k % 7)), oltPort: `OLT-${10 + (k % 40)}/1/${k % 16}`, httpStatus: 200 } };
  const checkAt = created + (4 + (k % 6)) * MIN;
  const request = { serviceId: t.msisdns?.[0] ?? null };
  const timeout = { errorCode: 'OSB-382500', errorMessage: `${mobile ? 'HLR' : 'OSS inventory'} did not answer within 30 s (read timeout).` };
  if (!finished && k % 6 === 0) {
    msg(checkAt, { ...check, response: undefined, request, state: 'FAILED', attempt: 1, ...timeout });
    msg(checkAt + 5 * MIN, { ...check, response: undefined, request, state: 'RETRYING', attempt: 2, ...timeout });
  } else if (k % 5 === 0) {
    msg(checkAt, { ...check, response: undefined, request, state: 'FAILED', attempt: 1, ...timeout });
    msg(checkAt + 5 * MIN, { ...check, request, state: 'COMPLETED', attempt: 2 });
  } else if (k % 17 === 0) {
    msg(checkAt, { ...check, response: undefined, request, state: 'FAILED', attempt: 3, errorCode: 'OSB-380001', errorMessage: 'Service not found in the inventory for this service id.' });
  } else msg(checkAt, { ...check, request, state: 'COMPLETED', attempt: 1 });
  for (const e of t.escalations ?? []) {
    msg(ms(e.escalatedAt) + MIN, {
      state: 'COMPLETED', pipeline: 'PS_VFQA_Communication_Pipeline', stage: 'SendSMS', inboundService: 'PS_VFQA_Communication', operation: 'CreateCommunication',
      // The texts slaEscalationSweep.ts (automatic) and ticketDetailActions.ts (by an agent) write.
      smsText: /^system\b/i.test(e.escalatedBy) ? `Ticket ${t.ticketId} auto-escalated - distribution list and next-hierarchy-position notified (ESC-06/07).` : `Ticket ${t.ticketId} escalated (${e.reason}) - distribution list and next-hierarchy-position notified (ESC-06/07).`,
    });
  }
  if (['Field', 'OSN'].includes(t.pendingWith ?? '') && agent) {
    msg(Math.max(assigned, created) + 75 * MIN, {
      state: finished ? 'COMPLETED' : 'PENDING', pipeline: 'PS_VFQA_FieldService_Pipeline', stage: 'CreateWorkOrder', inboundService: 'PS_VFQA_FieldService', operation: 'CreateWorkOrder',
      request: { vendor: t.fieldVendor ?? null, serviceId: t.msisdns?.[0] ?? null, slot: 'Next available' },
      ...(finished ? { response: { workOrderId: `WO-${700000 + k}`, httpStatus: 200 } } : {}),
    });
  }
  if (t.status === 'Closed' && t.closedAt) {
    const closed = ms(t.closedAt);
    messages.push(
      { messageId: `MSG-WF-${String(msgSeq++).padStart(6, '0')}`, orderId: t.ticketId, dbTimestamp: isoZ(closed), server: 'OSB-PRD-NODE1', node: 'Node1', state: 'COMPLETED', pipeline: 'PS_VFQA_ServiceRequest_Pipeline', stage: 'UpdateSR', inboundService: 'PS_VFQA_ServiceRequest', operation: 'UpdateServiceRequest', request: { srNumber: t.ticketId, status: 'Closed', resolutionCode: t.resolutionCode ?? null }, response: { httpStatus: 200 } },
      { messageId: `MSG-WF-${String(msgSeq++).padStart(6, '0')}`, orderId: t.ticketId, dbTimestamp: isoZ(closed + MIN), server: 'OSB-PRD-NODE1', node: 'Node1', state: 'COMPLETED', pipeline: 'PS_VFQA_Communication_Pipeline', stage: 'SendSMS', inboundService: 'PS_VFQA_Communication', operation: 'CreateCommunication', smsText: `Ticket ${t.ticketId} closed. A customer satisfaction survey has been triggered (CSA-01/02, Medallia).` },
    );
    counts.messages += 2;
  }

  // --- Agent work (activities and notes): only on an assigned ticket, after it was assigned ---
  if (!agent || Number.isNaN(assigned)) continue;
  const act = (at, description, extra = {}) => {
    if (!fits(at)) return;
    t.activities.push({ type: 'Manual', description, createdAt: isoZ(at), createdBy: agent, open: false, activityAt: isoZ(at), ...extra, _seed: TAG });
    counts.activities++;
  };
  act(assigned + (12 + (k % 15)) * MIN, CALLS[0](t));
  act(assigned + (35 + (k % 20)) * MIN, (mobile ? MOBILE_CHECKS : FIXED_CHECKS)[k % 4]);
  const noteAt = assigned + (60 + (k % 30)) * MIN;
  if (fits(noteAt)) {
    t.publicNotes.push({ author: agent, text: NOTES[k % NOTES.length](t), createdAt: isoZ(noteAt), _seed: TAG });
    counts.notes++;
  }
  if (k % 3 === 0) act(assigned + 3 * 60 * MIN + (k % 50) * MIN, CALLS[1 + (k % 2)](t));
  // A ticket being worked over more than a day gets a callback: done if its time has passed, still scheduled otherwise.
  const cbAt = assigned + 26 * 60 * MIN;
  const cbLogged = assigned + 2 * 60 * MIN;
  if ((t.status === 'Escalate' || t.status === 'Assigned' || t.status === 'Not Solved') && fits(cbLogged)) {
    const done = cbAt < NOW - 10 * MIN;
    t.activities.push({ type: 'Manual', description: 'Call the customer back with the result of the network checks.', createdAt: isoZ(cbLogged), createdBy: agent, open: !done, callback: { at: isoZ(cbAt), status: done ? (k % 4 === 0 ? (k % 8 === 0 ? 'Attempted' : 'Missed') : 'Done') : 'Scheduled' }, _seed: TAG });
    counts.activities++;
  }

  // A to-do on some of the tickets still being worked: an activity the agent logged and has not yet closed (the Follow-Ups page lists it under To Do).
  const todoAt = assigned + 4 * 60 * MIN + (k % 40) * MIN;
  if ((t.status === 'Escalate' || t.status === 'Assigned' || t.status === 'Not Solved') && k % 3 === 1 && fits(todoAt)) {
    t.activities.push({ type: 'Manual', description: TODOS[k % TODOS.length], createdAt: isoZ(todoAt), createdBy: agent, open: true, activityAt: isoZ(todoAt), _seed: TAG });
    counts.activities++;
  }

  // --- Field changes the record holds without a date (audit-trail) ---
  const aud = (at, fieldModified, newValue) => {
    if (!fits(at) || !newValue) return;
    audits.push({ auditId: `AUD-WF-${String(auditSeq++).padStart(6, '0')}`, recordType: 'Ticket', recordId: t.ticketId, employeeUser: agent, fieldModified, newValue, timestamp: isoZ(at) });
    counts.audits++;
  };
  aud(assigned + 70 * MIN, 'Pending With', t.pendingWith);
  aud(assigned + 72 * MIN, 'Field Vendor', t.fieldVendor);
}

// Each ticket's activities in time order, as the app appends them.
for (const t of tickets) t.activities.sort((a, b) => ms(a.createdAt) - ms(b.createdAt));
wr('trouble-tickets', tickets);
wr('audit-trail', audits);
wr('osb-notifications', messages);
console.log(`Work records on ${counts.tickets} tickets: ${counts.activities} activities, ${counts.notes} notes, ${counts.audits} audit records, ${counts.messages} integration messages.`);
