import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { load, close } from './harness.mjs';

// Lifecycle rules from the Trouble Ticket page breakdown (BRSD RES-04/05, ESC-01, SLA-01, NOT-01/04, AUD-01) in the app's own status words.
let res;
let rules;
before(async () => {
  res = await load('/src/modules/trouble-ticketing-complaints/p4/resolutionFeedbackModel.ts');
  rules = await load('/src/modules/trouble-ticketing-complaints/p4/ticketDetailRules.ts');
});
after(close);

const read = (f) => readFileSync(f, 'utf8');
const dir = 'src/modules/trouble-ticketing-complaints/';

test('a ticket cannot be resolved until the Resolution form is complete: every empty field is named', () => {
  assert.deepEqual(res.resolutionFormGaps(undefined), ['Actual Issue', 'Root Cause', 'Resolution Category', 'Resolution Subcategory']);
  assert.deepEqual(res.resolutionFormGaps({ actualIssue: 'Slow Data', rootCause: '  ', category: 'Resolved by Agent', subcategory: '' }), ['Root Cause', 'Resolution Subcategory']);
  assert.deepEqual(res.resolutionFormGaps({ actualIssue: 'Slow Data', rootCause: 'Cell congestion', category: 'Resolved by Network', subcategory: 'Capacity Restored' }), []);
});

test('notes: the blocked statuses are configured, mapped to the app statuses, and no more than the closed ones', () => {
  const file = JSON.parse(read('public/config/ticket-detail-rules.json'));
  const merged = rules.mergeTicketDetailRules(file);
  assert.deepEqual([...merged.notes.blockedStatuses].sort(), ['Cancelled', 'Closed', 'Completed', 'Solved']);
  assert.deepEqual(rules.mergeTicketDetailRules(undefined).notes.blockedStatuses.sort(), ['Cancelled', 'Closed', 'Completed', 'Solved']);
  for (const open of ['Not Solved', 'Assigned', 'Escalate', 'Pending Approval']) assert.ok(!merged.notes.blockedStatuses.includes(open), `${open} accepts notes`);
});

test('every notification event names configured channels and audiences, and the lifecycle events exist', () => {
  const c = JSON.parse(read('public/config/notification-config.json'));
  const channels = new Set(c.channels.map((x) => x.key));
  const audiences = new Set([...c.internalAudiences, 'Customer']);
  for (const e of c.events) {
    for (const ch of e.channels) assert.ok(channels.has(ch), `${e.key}: channel ${ch}`);
    for (const a of e.audiences) assert.ok(audiences.has(a), `${e.key}: audience ${a}`);
  }
  const keys = c.events.map((e) => e.key);
  assert.equal(new Set(keys).size, keys.length, 'event keys are unique');
  for (const k of ['ticket-assigned', 'ticket-reassigned', 'ticket-resolved', 'ticket-reopened', 'ticket-note-added', 'ticket-sla-warning', 'ticket-escalated', 'ticket-closed', 'manual-sms']) assert.ok(keys.includes(k), k);
});

test('the lifecycle handlers enforce the rules, not only the buttons', () => {
  const a = read(`${dir}screens/ticketDetailActions.ts`);
  // Each action writes its notification record under its configured event.
  for (const k of ['ticket-assigned', 'ticket-reassigned', 'ticket-resolved', 'ticket-reopened', 'ticket-note-added']) assert.match(a, new RegExp(`'${k}'`), k);
  // A note is refused in a blocked status; Resolve needs the Resolution form; Close needs no open activity.
  assert.match(a, /noteBlockedStatuses\.includes\(ticket\.status\)/);
  assert.match(a, /resolutionFormGaps\(ticket\.resolutionDetails/);
  assert.match(a, /openActivities\.length > 0[\s\S]{0,200}before closing the ticket/);
});

test('the SLA sweeps: a paused escalation is left alone, and the approaching-breach warning is sent once', () => {
  const s = read(`${dir}slaEscalationSweep.ts`);
  assert.match(s, /isPaused\(t, new Date\(now\)\)\) return false/);
  assert.match(s, /t\.slaWarnedAt/, 'sent once per ticket');
  assert.match(s, /rules\.sla\.amberAtPercent/, 'threshold from config');
  assert.match(s, /'ticket-sla-warning'/);
  for (const f of ['screens/TicketsDashboard.tsx', 'screens/useTicketDetailState.ts']) assert.match(read(`${dir}${f}`), /useTicketSlaWarningSweep\(\)/, f);
});

test('the audit export is offered only to a role that may see the audit trail; the Communication tab lists the notification history', () => {
  assert.match(read(`${dir}screens/TicketDetail.tsx`), /canExport=\{canSeeTicketAuditTrail\(activePersonaId\)\}/);
  assert.match(read(`${dir}screens/TicketAuditTab.tsx`), /\{canExport && \(/);
  assert.match(read(`${dir}screens/TicketCommunicationTab.tsx`), /<TicketNotificationHistory ticketId=\{ticketId\} \/>/);
});
