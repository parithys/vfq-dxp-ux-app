import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { boot, load, close } from './harness.mjs';

// The ticket lifecycle rules (src/modules/trouble-ticketing-complaints/ticketLifecycle.ts): which action runs from which status and where
// it leaves the ticket. The expectation below is written out by hand from WORKFLOW-SPECIFICATION.md mapped onto the app's statuses
// (decision 2026-12-17), not derived from the rules, and covers every status x action pair, allowed and refused.
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const tickets = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/mock-data/trouble-tickets.json'), 'utf8'));

let lc, ref;
before(async () => {
  await boot();
  lc = await load('/src/modules/trouble-ticketing-complaints/ticketLifecycle.ts');
  ref = await load('/src/data/reference/ticketReferenceData.ts');
});
after(close);

const FULL = {
  reason: 'r',
  resolutionCode: 'code',
  hashtags: ['#x'],
  openActivities: 0,
  withinReopenWindow: true,
  verification: { method: 'System check', notes: 'ok', confirmed: true },
  priority: '2-High',
  targetId: 'TT-OTHER',
  targetExists: true,
};

// status -> action -> resulting status ('-' = refused). Owner assigned, investigation not started.
const EXPECTED = {
  'Not Solved':       { assign: 'Assigned',   'start-investigation': '-',        escalate: 'Escalate', 'return-to-work': '-',        resolve: 'Solved', 'validate-resolution': '-',         close: '-',      reopen: '-',          cancel: 'Cancelled', 'send-to-approval': 'Pending Approval', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': 'Not Solved', 'link-duplicate': 'Not Solved' },
  Assigned:           { assign: 'Assigned',   'start-investigation': 'Assigned', escalate: 'Escalate', 'return-to-work': '-',        resolve: 'Solved', 'validate-resolution': '-',         close: '-',      reopen: '-',          cancel: 'Cancelled', 'send-to-approval': 'Pending Approval', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': 'Assigned', 'link-duplicate': 'Assigned' },
  Escalate:           { assign: 'Escalate',   'start-investigation': '-',        escalate: '-',        'return-to-work': 'Assigned', resolve: 'Solved', 'validate-resolution': '-',         close: '-',      reopen: '-',          cancel: 'Cancelled', 'send-to-approval': 'Pending Approval', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': 'Escalate', 'link-duplicate': 'Escalate' },
  'Pending Approval': { assign: '-',          'start-investigation': '-',        escalate: '-',        'return-to-work': '-',        resolve: '-',      'validate-resolution': '-',         close: '-',      reopen: '-',          cancel: '-',         'send-to-approval': '-', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': 'Pending Approval', 'link-duplicate': 'Pending Approval' },
  Solved:             { assign: 'Solved',     'start-investigation': '-',        escalate: '-',        'return-to-work': '-',        resolve: '-',      'validate-resolution': 'Completed', close: '-',      reopen: '-',          cancel: 'Cancelled', 'send-to-approval': 'Pending Approval', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': '-', 'link-duplicate': 'Solved' },
  Completed:          { assign: 'Completed',  'start-investigation': '-',        escalate: '-',        'return-to-work': '-',        resolve: '-',      'validate-resolution': '-',         close: 'Closed', reopen: '-',          cancel: 'Cancelled', 'send-to-approval': 'Pending Approval', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': '-', 'link-duplicate': 'Completed' },
  Closed:             { assign: '-',          'start-investigation': '-',        escalate: '-',        'return-to-work': '-',        resolve: '-',      'validate-resolution': '-',         close: '-',      reopen: 'Not Solved', cancel: '-',         'send-to-approval': '-', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': '-', 'link-duplicate': 'Closed' },
  Cancelled:          { assign: '-',          'start-investigation': '-',        escalate: '-',        'return-to-work': '-',        resolve: '-',      'validate-resolution': '-',         close: '-',      reopen: '-',          cancel: '-',         'send-to-approval': '-', 'request-information': '-', 'put-on-hold': '-', resume: '-', 'change-priority': '-', 'link-duplicate': 'Cancelled' },
};

test('the expectation covers every app status and every lifecycle action', () => {
  assert.deepEqual(Object.keys(EXPECTED).sort(), [...ref.TICKET_STATUSES].sort());
  for (const row of Object.values(EXPECTED)) assert.deepEqual(Object.keys(row).sort(), Object.keys(lc.LIFECYCLE).sort());
});

test('every status x action pair gives the expected result (false positives and false negatives)', () => {
  for (const [status, row] of Object.entries(EXPECTED)) {
    for (const [action, want] of Object.entries(row)) {
      const got = lc.checkTransition({ status, assignedTo: 'Agent' }, action, FULL);
      assert.equal(got.ok ? got.to : '-', want, `${status} / ${action}${got.ok ? '' : `: ${got.reason}`}`);
      assert.match(got.wf, /^WF-\d\d$/);
    }
  }
});

test('missing inputs are refused, and a refusal never reports a target status', () => {
  const t = { status: 'Assigned', assignedTo: 'Agent' };
  for (const [action, input] of [
    ['escalate', {}],
    ['resolve', { resolutionCode: 'c' }],
    ['resolve', { hashtags: ['#x'] }],
    ['cancel', {}],
  ]) {
    const r = lc.checkTransition(t, action, input);
    assert.equal(r.ok, false, action);
    assert.equal('to' in r, false);
  }
  assert.equal(lc.checkTransition({ status: 'Closed' }, 'reopen', { reason: 'x', withinReopenWindow: false }).ok, false, 'outside the window');
  assert.equal(lc.checkTransition({ status: 'Closed' }, 'reopen', { reason: ' ', withinReopenWindow: true }).ok, false, 'blank reason');
  assert.equal(lc.checkTransition({ status: 'Escalate' }, 'return-to-work', { reason: '  ' }).ok, false);
});

test('start investigation needs an owner and happens once', () => {
  assert.equal(lc.checkTransition({ status: 'Assigned' }, 'start-investigation').ok, false);
  assert.equal(lc.checkTransition({ status: 'Assigned', assignedTo: 'A', investigationStartedAt: '2026-12-01' }, 'start-investigation').ok, false);
  assert.equal(lc.checkTransition({ status: 'Assigned', assignedTo: 'A' }, 'start-investigation').to, 'Assigned', 'status kept: the app has no In Progress');
});

test('return to work goes to the owner, or back to the queue when there is none', () => {
  assert.equal(lc.checkTransition({ status: 'Escalate', assignedTo: 'A' }, 'return-to-work', { reason: 'x' }).to, 'Assigned');
  assert.equal(lc.checkTransition({ status: 'Escalate', assignedTo: null }, 'return-to-work', { reason: 'x' }).to, 'Not Solved');
});

test('resolution validation: needs method, notes and outcome; not confirmed stays Solved; confirmed needs no open activities', () => {
  const v = (verification, openActivities = 0) => lc.checkTransition({ status: 'Solved' }, 'validate-resolution', { verification, openActivities });
  assert.equal(v({}).ok, false);
  assert.equal(v({ method: 'System check' }).ok, false);
  assert.equal(v({ method: 'System check', notes: 'x' }).ok, false);
  assert.equal(v({ method: 'System check', notes: 'x', confirmed: false }).to, 'Solved');
  assert.equal(v({ method: 'System check', notes: 'x', confirmed: true }, 2).ok, false);
  assert.equal(v({ method: 'System check', notes: 'x', confirmed: false }, 2).to, 'Solved', 'a failed validation is recorded even with open activities');
  assert.equal(v({ method: 'Customer confirmed', notes: 'x', confirmed: true }).to, 'Completed');
});

test('every ticket in the mock data has a status the rules know, and the shared escalation check agrees with them', async () => {
  const known = new Set(ref.TICKET_STATUSES);
  const unknown = [...new Set(tickets.map((t) => t.status))].filter((s) => !known.has(s));
  assert.deepEqual(unknown, []);
  const model = await load('/src/modules/trouble-ticketing-complaints/screens/ticketDetailModel.ts');
  for (const s of ref.TICKET_STATUSES) assert.equal(model.canEscalate(s), EXPECTED[s].escalate !== '-', s);
});

test('pending sub-status: only a ticket under investigation can pause; the status never changes; resume needs evidence', () => {
  const working = { status: 'Assigned', assignedTo: 'A', investigationStartedAt: '2026-12-17' };
  const req = (t, i) => lc.checkTransition(t, 'request-information', i);
  assert.equal(req({ status: 'Assigned', assignedTo: 'A' }, { pendingKind: 'Pending Customer', reason: 'x' }).ok, false, 'investigation not started');
  assert.equal(req({ ...working, status: 'Escalate' }, { pendingKind: 'Pending Customer', reason: 'x' }).ok, false);
  assert.equal(req(working, { reason: 'x' }).ok, false, 'who it is needed from');
  assert.equal(req(working, { pendingKind: 'On Hold', reason: 'x' }).ok, false, 'On Hold is not a request');
  assert.equal(req(working, { pendingKind: 'Pending Customer', reason: ' ' }).ok, false);
  assert.equal(req(working, { pendingKind: 'Pending Internal Team', reason: 'logs' }).to, 'Assigned');
  const hold = (i) => lc.checkTransition(working, 'put-on-hold', i);
  assert.equal(hold({ reason: 'x' }).ok, false, 'needs the dependency');
  assert.equal(hold({ reason: 'x', dependency: 'vendor' }).to, 'Assigned');
  const paused = { ...working, pending: { kind: 'On Hold', reason: 'x', since: 'now', by: 'A' } };
  assert.equal(req(paused, { pendingKind: 'Pending Customer', reason: 'x' }).ok, false, 'already pending');
  assert.equal(lc.checkTransition(paused, 'resolve', FULL).ok, false, 'paused work cannot be resolved');
  assert.equal(lc.checkTransition(paused, 'send-to-approval').ok, false);
  assert.equal(lc.checkTransition(paused, 'escalate', FULL).to, 'Escalate', 'an escalation is still possible');
  assert.equal(lc.checkTransition(paused, 'resume', {}).ok, false);
  assert.equal(lc.checkTransition(paused, 'resume', { reason: 'customer sent logs' }).to, 'Assigned');
  assert.equal(lc.checkTransition(working, 'resume', { reason: 'x' }).ok, false, 'not pending');
  assert.deepEqual([...lc.PENDING_KINDS], ['Pending Customer', 'Pending Internal Team', 'On Hold']);
});

test('change priority (WF-10): a real priority, different from the current one, with a reason; status kept', () => {
  const t = { status: 'Assigned', priority: '3-Medium' };
  assert.equal(lc.checkTransition(t, 'change-priority', { priority: '1-ASAP', reason: 'VIP outage' }).to, 'Assigned');
  assert.equal(lc.checkTransition(t, 'change-priority', { priority: '3-Medium', reason: 'x' }).ok, false, 'same priority');
  assert.equal(lc.checkTransition(t, 'change-priority', { priority: 'Urgent', reason: 'x' }).ok, false, 'not a priority');
  assert.equal(lc.checkTransition(t, 'change-priority', { priority: '1-ASAP', reason: ' ' }).ok, false, 'no reason');
  // Every priority the mock tickets carry is one the rule accepts, so no ticket is stuck on an unknown value.
  for (const p of new Set(tickets.map((x) => x.priority))) assert.ok(ref.PRIORITY_OPTIONS.includes(p), p);
});

test('link duplicate (WF-16): never to itself, only to a ticket that exists, once, with a reason; status kept', () => {
  const t = { status: 'Closed', ticketId: 'TT-1', linkedTickets: [{ ticketId: 'TT-2' }] };
  const ok = { targetId: 'TT-3', targetExists: true, reason: 'same fault' };
  assert.equal(lc.checkTransition(t, 'link-duplicate', ok).to, 'Closed');
  assert.equal(lc.checkTransition(t, 'link-duplicate', { ...ok, targetId: 'TT-1' }).ok, false, 'self link');
  assert.equal(lc.checkTransition(t, 'link-duplicate', { ...ok, targetExists: false }).ok, false, 'unknown ticket');
  assert.equal(lc.checkTransition(t, 'link-duplicate', { ...ok, targetId: 'TT-2' }).ok, false, 'already linked');
  assert.equal(lc.checkTransition(t, 'link-duplicate', { ...ok, reason: '' }).ok, false, 'no reason');
});
