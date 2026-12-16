// Ticket Detail's three records - Activities (timeline), Audit Trail (field changes) and Workflow Log (execution steps) - checked against small cases written
// from the rules, and over every ticket in public/mock-data with whole-population invariants (nothing dropped, nothing invented, nothing out of time order).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m;
before(async () => {
  await boot();
  m = await load('/src/modules/trouble-ticketing-complaints/ticketRecordsModel.ts');
});
after(close);

const rd = (f) => JSON.parse(fs.readFileSync(`public/mock-data/${f}.json`, 'utf8'));
const tickets = rd('trouble-tickets');
const messages = rd('osb-notifications');
const audits = rd('audit-trail').filter((a) => a.recordType === 'Ticket');
const msgsOf = new Map();
for (const x of messages) msgsOf.set(x.orderId, [...(msgsOf.get(x.orderId) ?? []), x]);
const auditsOf = new Map();
for (const a of audits) auditsOf.set(a.recordId, [...(auditsOf.get(a.recordId) ?? []), a]);
const t = (iso) => Date.parse(iso);

test('initials: two words give two letters, the system is SY, a single word gives its first two', () => {
  const table = { 'Omar Al-Mansoori': 'OA', 'Current Agent': 'CA', System: 'SY', 'System (BR-349 auto-escalation)': 'SY', 'fatima.alkuwari@vodafone.qa': 'FA', Omar: 'OM' };
  for (const [actor, want] of Object.entries(table)) assert.equal(m.initialsOf(actor), want, actor);
});

test('an integration state reads as its step status; a state the log does not define stays Pending, never Completed', () => {
  const table = { COMPLETED: 'Completed', SUCCESS: 'Completed', FAILED: 'Failed', ERROR: 'Failed', RETRYING: 'Retrying', PENDING: 'Pending', QUEUED: 'Pending', '': 'Pending' };
  for (const [state, want] of Object.entries(table)) assert.equal(m.stepStatusOf(state), want, state);
});

test('Activities: every activity, note and message of each ticket is on its timeline once, newest first', () => {
  let checked = 0;
  for (const tk of tickets) {
    const own = msgsOf.get(tk.ticketId) ?? [];
    const items = m.activityTimeline(tk, messages.length > 5000 ? own : messages);
    const want = (tk.activities ?? []).length + (tk.publicNotes ?? []).length + own.filter((x) => x.smsText).length;
    assert.equal(items.length, want, tk.ticketId);
    assert.equal(new Set(items.map((i) => i.id)).size, items.length, `${tk.ticketId}: ids unique`);
    for (let i = 1; i < items.length; i++) assert.ok(t(items[i - 1].at) >= t(items[i].at), `${tk.ticketId}: newest first`);
    // A system activity is a milestone; an agent's is work, a callback or a note - by its type, not its wording.
    for (const it of items) if (it.activity) assert.equal(it.kind, it.activity.callback ? 'Callback' : it.activity.type === 'Auto' ? 'Milestone' : 'Activity');
    checked++;
  }
  assert.ok(checked > 2000);
});

test('Audit Trail: each audit record appears once, each row\'s previous value is the value the field held before, and an unknown role stays unknown', () => {
  const roleOf = (a) => (a === 'Omar Al-Mansoori' ? 'Customer Care' : undefined);
  for (const tk of tickets) {
    const recs = auditsOf.get(tk.ticketId) ?? [];
    const rows = m.auditTrailRows(tk, recs, roleOf);
    for (const r of recs) assert.equal(rows.filter((x) => x.source === 'Audit trail' && x.at === r.timestamp && x.field === r.fieldModified && x.next === r.newValue).length, 1, `${tk.ticketId} ${r.auditId}`);
    const asc = [...rows].reverse();
    const held = new Map();
    for (const r of asc) {
      if (r.field !== 'Activity Logged' && r.field !== 'Callback Logged' && r.field !== 'Note Added') assert.equal(r.previous, held.get(r.field) ?? '—', `${tk.ticketId} ${r.field}`);
      held.set(r.field, r.next);
      assert.equal(r.actorType, /^system\b/i.test(r.actor) ? 'System' : 'User');
      if (r.actorType === 'User' && r.actor !== 'Omar Al-Mansoori') assert.equal(r.role, 'Unknown', `${tk.ticketId}: no role invented for ${r.actor}`);
    }
    for (let i = 1; i < rows.length; i++) assert.ok(t(rows[i - 1].at) >= t(rows[i].at), `${tk.ticketId}: newest first`);
    // The record's own facts are there: it was raised, and a closed ticket shows its closing.
    assert.ok(rows.some((r) => r.field === 'Ticket Created'), tk.ticketId);
    if (tk.status === 'Closed' && tk.closedAt) assert.ok(rows.some((r) => r.field === 'Status' && r.next === 'Closed'), tk.ticketId);
  }
});

test('Audit Trail: a status change knows the status it replaced', () => {
  const tk = { ticketId: 'X', status: 'Closed', createdAt: '2026-12-01T08:00:00Z', createdBy: 'Current Agent', assignedTo: 'Omar', assignedAt: '2026-12-01T08:10:00Z', closedAt: '2026-12-01T12:00:00Z', resolutionCode: 'Fixed', activities: [] };
  const rows = m.auditTrailRows(tk, [{ auditId: 'A1', employeeUser: 'Omar', fieldModified: 'Status', newValue: 'Escalate', timestamp: '2026-12-01T10:00:00Z' }]);
  const status = rows.filter((r) => r.field === 'Status').reverse().map((r) => `${r.previous}>${r.next}`);
  assert.deepEqual(status, ['—>Not Solved', 'Not Solved>Assigned', 'Assigned>Escalate', 'Escalate>Closed']);
});

test('Audit Trail search and filters: the search matches any column, each filter exactly, and together they narrow', () => {
  const rows = [
    { id: '1', at: '', actor: 'Omar', actorType: 'User', role: 'Care', field: 'Status', previous: 'Assigned', next: 'Escalate', source: 'Audit trail' },
    { id: '2', at: '', actor: 'System', actorType: 'System', role: 'System', field: 'Status', previous: 'Not Solved', next: 'Assigned', source: 'Ticket record' },
    { id: '3', at: '', actor: 'Omar', actorType: 'User', role: 'Care', field: 'Pending With', previous: '—', next: 'GNOC', source: 'Audit trail' },
  ];
  const ids = (...a) => m.filterAuditRows(rows, ...a).map((r) => r.id);
  assert.deepEqual(ids('', '', ''), ['1', '2', '3']);
  assert.deepEqual(ids('gnoc', '', ''), ['3']);
  assert.deepEqual(ids('assigned', '', ''), ['1', '2'], 'previous and new values are searched');
  assert.deepEqual(ids('', 'System', ''), ['2']);
  assert.deepEqual(ids('', 'User', 'Status'), ['1']);
});

test('Workflow Log: every integration call is a step once, steps run in time order, and a finished ticket has nothing pending', () => {
  const now = Date.now();
  const tally = { Completed: 0, Failed: 0, Retrying: 0, Pending: 0 };
  for (const tk of tickets) {
    const own = msgsOf.get(tk.ticketId) ?? [];
    const steps = m.workflowLog(tk, own, now);
    assert.equal(steps.filter((s) => s.layer === 'Integration').length, own.length, tk.ticketId);
    const timed = steps.filter((s) => s.at);
    for (let i = 1; i < timed.length; i++) assert.ok(t(timed[i - 1].at) <= t(timed[i].at), `${tk.ticketId}: in order`);
    assert.ok(steps.findIndex((s) => !s.at) === -1 || steps.slice(steps.findIndex((s) => !s.at)).every((s) => !s.at), `${tk.ticketId}: steps still to come are last`);
    const stopped = tk.status === 'Closed' || tk.status === 'Cancelled';
    if (stopped) assert.ok(steps.every((s) => s.layer === 'Integration' || s.status !== 'Pending'), `${tk.ticketId}: no pending process step on a finished ticket`);
    else assert.equal(steps.at(-1).status, 'Pending', `${tk.ticketId}: an open ticket still has its closing ahead`);
    for (const s of steps) {
      tally[s.status]++;
      if (s.status === 'Failed') assert.ok(s.error?.code, `${tk.ticketId}: a failed call says why`);
    }
  }
  // The data has every status the tab shows, so each badge and the error detail are exercised.
  for (const k of Object.keys(tally)) assert.ok(tally[k] > 0, `some ${k} steps`);
});

test('seeded work records: in time (after raising and assignment, before finishing and now) and by the assignee', () => {
  const now = Date.now();
  let n = 0;
  for (const tk of tickets) {
    const end = Math.min(now, t(tk.closedAt ?? '') || now);
    for (const a of (tk.activities ?? []).filter((x) => x._seed)) {
      assert.equal(a.createdBy, tk.assignedTo, `${tk.ticketId}: by the assignee`);
      assert.ok(t(a.createdAt) > t(tk.assignedAt) && t(a.createdAt) <= end, `${tk.ticketId}: ${a.description}`);
      n++;
    }
    for (const x of (msgsOf.get(tk.ticketId) ?? []).filter((y) => y.messageId.startsWith('MSG-WF-'))) {
      assert.ok(t(x.dbTimestamp) >= t(tk.createdAt) && t(x.dbTimestamp) <= now, `${tk.ticketId}: ${x.messageId}`);
      if (x.state === 'PENDING' || x.state === 'RETRYING') assert.ok(!['Closed', 'Cancelled'].includes(tk.status), `${tk.ticketId}: nothing pending on a finished ticket`);
    }
  }
  assert.ok(n > 500);
});

test('timeline: the interaction a ticket was raised from is its own kind, oldest, with the SMS and the creation milestones above it', () => {
  const t0 = Date.parse('2026-12-16T04:29:00Z');
  const at = (n) => new Date(t0 + n).toISOString();
  const tk = {
    ticketId: 'TT-1', status: 'Not Solved',
    activities: [
      { type: 'Auto', description: 'Inbound Call - Dropped Calls - Ticket created from Customer 360', createdAt: at(0), createdBy: 'Aisha', open: false, interaction: true },
      { type: 'Auto', description: 'Ticket created by Aisha (from interaction ACT-1).', createdAt: at(1), createdBy: 'Aisha', open: false },
      { type: 'Auto', description: 'Submitted to Billing Desk (Unassigned).', createdAt: at(2), createdBy: 'Aisha', open: false },
    ],
  };
  const sms = [{ messageId: 'MSG-1', orderId: 'TT-1', dbTimestamp: at(3), smsText: 'Auto SMS (DEFAULT TT SMS TEMPLATE) to +974 5501 1001: registered', state: 'COMPLETED' }];
  const items = m.activityTimeline(tk, sms);
  assert.deepEqual(items.map((i) => i.kind), ['SMS', 'Milestone', 'Milestone', 'Interaction']);
  assert.equal(items.at(-1).text, 'Inbound Call - Dropped Calls - Ticket created from Customer 360');
});

test('workflow log: a ticket raised from the Create Ticket form shows that step and its duplicate check; one without those records shows neither', () => {
  const base = { ticketId: 'TT-2', status: 'Not Solved', createdAt: '2026-12-16T04:29:00Z', createdBy: 'AG-1', queue: 'Billing Desk' };
  const raised = { ...base, interactionId: 'ACT-1', msisdns: ['55011003'], duplicateCheck: { result: 'No duplicate found', matchedOn: ['msisdn', 'serviceType', 'area'] } };
  const steps = m.workflowLog(raised, [], Date.parse('2026-12-16T05:00:00Z'), (id) => (id === 'AG-1' ? 'Aisha Al-Thani' : id));
  const form = steps.find((s) => s.id === 'created-form');
  assert.deepEqual(form.detail, { channel: 'Agent UI', createdBy: 'Aisha Al-Thani' });
  const dup = steps.find((s) => s.id === 'dup-check');
  assert.equal(dup.name, 'Duplicate check (MSISDN + Service Type + Area)');
  assert.deepEqual(dup.detail, { result: 'No duplicate found', msisdns: '55011003' });
  assert.ok(steps.indexOf(form) < steps.findIndex((s) => s.id === 'start'), 'the form step comes before the start event');
  assert.equal(m.workflowLog(base, [], Date.now()).some((s) => s.id === 'created-form' || s.id === 'dup-check'), false);
});

test('all activities: every activity, note, SMS and the interaction on the agent\'s tickets, numbered and owned, newest first, none dropped or doubled', () => {
  const at = (n) => new Date(Date.parse('2026-12-16T04:00:00Z') + n * 60000).toISOString();
  const t = {
    ticketId: 'TT-1', customerId: 'C-1', status: 'Not Solved', createdAt: at(0), interactionId: 'INT-9',
    activities: [
      { type: 'Auto', description: 'Inbound Call - X - Ticket created from Customer 360', createdAt: at(0), createdBy: 'Current Agent', open: false, interaction: true },
      { type: 'Manual', description: 'Check line', createdAt: at(1), createdBy: 'Current Agent', open: true },
      { type: 'Manual', description: 'Call back', createdAt: at(2), createdBy: 'Current Agent', open: true, callback: { at: at(3), status: 'Scheduled' } },
    ],
    publicNotes: [{ author: 'USR-1', text: 'n', createdAt: at(4) }],
  };
  const sms = [{ messageId: 'MSG-1', orderId: 'TT-1', dbTimestamp: at(5), smsText: 'hi', state: 'COMPLETED' }, { messageId: 'MSG-2', orderId: 'OTHER', dbTimestamp: at(5), smsText: 'no', state: 'COMPLETED' }];
  const inter = [{ activityNumber: 'INT-9', agentId: 'USR-1', transactionDate: at(-1), status: 'Unresolved', linkedTicketId: 'TT-1' }];
  const name = (a) => (a === 'USR-1' ? 'Aisha Al-Thani' : a === 'Current Agent' ? 'Me' : a);
  const rows = m.activityRows([t], sms, inter, name);
  assert.deepEqual(rows.map((r) => r.type), ['SMS', 'Note', 'Callback', 'General', 'Interaction']);
  assert.deepEqual(rows.map((r) => r.activityNumber), ['MSG-1', 'TT-1-N1', 'TT-1-A3', 'TT-1-A2', 'INT-9']);
  assert.deepEqual(rows.map((r) => r.status), ['Closed', 'Closed', 'Open', 'Open', 'Unresolved']);
  assert.equal(rows.find((r) => r.type === 'Note').owner, 'Aisha Al-Thani');
  assert.equal(rows.filter((r) => r.type === 'Interaction').length, 1, 'the interaction is its own record, not also the ticket\'s copy of it');
  assert.ok(rows.every((r) => r.ticketId === 'TT-1'), 'another ticket\'s SMS is not listed');
  // With no record of the interaction, the ticket's own entry for it is kept.
  assert.equal(m.activityRows([t], [], [], name).filter((r) => r.type === 'Interaction').length, 1);
});
