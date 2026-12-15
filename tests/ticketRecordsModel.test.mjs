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
