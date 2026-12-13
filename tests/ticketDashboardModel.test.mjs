// Tickets Dashboard rules (BRSD TT-001-VEW-06, TT-001-SLA-01, TT-001-ASG-03). Expectations are written from the BRSD / the Priority LOV, not from the code.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { boot, load, close } from './harness.mjs';

let m;
before(async () => {
  await boot();
  m = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
});
after(close);

const HOUR = 3600 * 1000;
const at = (offsetH) => new Date(Date.now() + offsetH * HOUR).toISOString();
const T = (id, extra) => ({ ticketId: id, status: 'Not Solved', category: 'Mobile Complaints', queue: 'FL Agents', priority: '3-Medium', createdAt: '2026-09-01T00:00:00Z', assignedTo: null, ...extra });

test('SLA RAG: breached is Red, within target Green, and no SLA is shown once the clock has stopped or there is no target', () => {
  assert.equal(m.slaRagOf({ status: 'Not Solved', slaDueAt: at(-1) }), 'Red');
  assert.equal(m.slaRagOf({ status: 'Assigned', slaDueAt: at(5) }), 'Green');
  assert.equal(m.slaRagOf({ status: 'Closed', slaDueAt: at(-50) }), undefined);
  assert.equal(m.slaRagOf({ status: 'Cancelled', slaDueAt: at(5) }), undefined);
  assert.equal(m.slaRagOf({ status: 'Not Solved' }), undefined);
});

test('remaining time reads "left" before the target and "Overdue" after it, and is blank with no SLA to show', () => {
  const now = Date.parse('2026-09-10T12:00:00Z');
  assert.equal(m.slaRemainingText({ status: 'Assigned', slaDueAt: '2026-09-10T17:12:00Z' }, now), '5h 12m left');
  assert.equal(m.slaRemainingText({ status: 'Assigned', slaDueAt: '2026-09-10T12:30:00Z' }, now), '30m left');
  assert.equal(m.slaRemainingText({ status: 'Assigned', slaDueAt: '2026-09-08T09:00:00Z' }, now), 'Overdue 2d 3h');
  assert.equal(m.slaRemainingText({ status: 'Closed', slaDueAt: '2026-09-08T09:00:00Z' }, now), undefined);
  assert.equal(m.slaRemainingText({ status: 'Assigned' }, now), undefined);
});

test('agent indicators count only the agent\'s own tickets, and open means not Solved / Completed / Closed / Cancelled', () => {
  const me = 'Current Agent';
  const tickets = [
    T('A', { assignedTo: me, status: 'Assigned', slaDueAt: at(5) }),
    T('B', { assignedTo: me, status: 'Escalate', slaDueAt: at(-2), activities: [{ open: true }] }),
    T('C', { assignedTo: me, status: 'Closed', slaDueAt: at(-9), activities: [{ open: true }] }),
    T('D', { assignedTo: me, status: 'Solved', slaDueAt: at(-9) }),
    T('E', { assignedTo: 'Someone Else', status: 'Escalate', slaDueAt: at(-2), activities: [{ open: true }] }),
    T('F', { assignedTo: null, status: 'Not Solved', slaDueAt: at(-2) }),
  ];
  // Open: A, B (C closed, D solved, E/F not mine). Escalated: B. At risk or breached: B (A is green). Follow-up: B (C is closed).
  assert.deepEqual({ ...m.agentIndicators(tickets, me) }, { open: 2, escalated: 1, atRisk: 1, followUp: 1 });
  assert.deepEqual({ ...m.agentIndicators([], me) }, { open: 0, escalated: 0, atRisk: 0, followUp: 0 });
});

test('Assign Next picks the highest priority across all queues, ties to the earliest created, and never a taken or closed ticket', () => {
  const tickets = [
    T('LOW', { priority: '4-Low', queue: 'FL Agents', createdAt: '2026-01-01T00:00:00Z' }),
    T('MED', { priority: '3-Medium', queue: 'Complaints Team', createdAt: '2026-01-01T00:00:00Z' }),
    T('ASAP-LATE', { priority: '1-ASAP', queue: 'FL Agents', createdAt: '2026-03-01T00:00:00Z' }),
    T('ASAP-EARLY', { priority: '1-ASAP', queue: 'Complaints Team', createdAt: '2026-02-01T00:00:00Z' }),
    T('ASAP-TAKEN', { priority: '1-ASAP', assignedTo: 'Another Agent', createdAt: '2025-01-01T00:00:00Z' }),
    T('ASAP-CLOSED', { priority: '1-ASAP', status: 'Closed', createdAt: '2025-01-01T00:00:00Z' }),
  ];
  assert.equal(m.nextTicketFor(tickets).ticketId, 'ASAP-EARLY');
  assert.equal(m.nextTicketFor(tickets.filter((t) => t.priority !== '1-ASAP' || t.assignedTo || t.status === 'Closed')).ticketId, 'MED');
  assert.equal(m.nextTicketFor([T('X', { assignedTo: 'A' }), T('Y', { status: 'Cancelled' })]), undefined);
  assert.equal(m.nextTicketFor([]), undefined);
  assert.equal(m.nextTicketFor([T('U', { priority: 'weird' }), T('L', { priority: '4-Low' })]).ticketId, 'L', 'an unknown priority is never preferred');
  const before = tickets.map((t) => t.ticketId).join();
  m.nextTicketFor(tickets);
  assert.equal(tickets.map((t) => t.ticketId).join(), before, 'the list handed in is not reordered');
});

test('workload counts open tickets per queue and per category, and conserves the open total', () => {
  const tickets = [
    T('1', { queue: 'FL Agents', category: 'Billing' }),
    T('2', { queue: 'FL Agents', category: 'Mobile Complaints' }),
    T('3', { queue: 'Complaints Team', category: 'Billing' }),
    T('4', { queue: 'Complaints Team', category: 'Billing', status: 'Closed' }),
  ];
  const w = m.workloadOf(tickets);
  assert.deepEqual(w.byQueue.map((x) => [x.name, x.open]), [['Complaints Team', 1], ['FL Agents', 2]].reverse());
  assert.deepEqual(w.byCategory.map((x) => [x.name, x.open]), [['Billing', 2], ['Mobile Complaints', 1]]);
  assert.equal(w.byQueue.reduce((n, x) => n + x.open, 0), 3);
  assert.equal(w.byCategory.reduce((n, x) => n + x.open, 0), 3);
});

test('closed-by-period counts only the agent\'s Closed tickets whose closedAt falls inside each calendar period', () => {
  const now = new Date(2026, 4, 20, 15, 0); // Wed 20 May 2026
  const d = (y, mo, da, h = 10) => new Date(y, mo, da, h).toISOString();
  const me = 'Current Agent';
  const tickets = [
    T('today', { assignedTo: me, status: 'Closed', closedAt: d(2026, 4, 20) }),
    T('monday', { assignedTo: me, status: 'Closed', closedAt: d(2026, 4, 18) }), // Mon 18 May: this week, not today
    T('lastWeek', { assignedTo: me, status: 'Closed', closedAt: d(2026, 4, 17) }), // Sun 17 May: this month, not this week
    T('april', { assignedTo: me, status: 'Closed', closedAt: d(2026, 3, 30) }), // this quarter (Apr-Jun), not this month
    T('march', { assignedTo: me, status: 'Closed', closedAt: d(2026, 2, 31) }), // this year only
    T('lastYear', { assignedTo: me, status: 'Closed', closedAt: d(2025, 11, 31) }),
    T('other', { assignedTo: 'Someone', status: 'Closed', closedAt: d(2026, 4, 20) }),
    T('notClosed', { assignedTo: me, status: 'Solved', closedAt: d(2026, 4, 20) }),
    T('noDate', { assignedTo: me, status: 'Closed' }),
  ];
  assert.deepEqual({ ...m.closedByPeriod(tickets, me, now) }, { day: 1, week: 2, month: 3, quarter: 4, year: 5 });
});

test('management counts map each status to one group, leave Cancelled out, and split Amber from Red', () => {
  const tickets = ['Not Solved', 'Assigned', 'Escalate', 'Pending Approval', 'Solved', 'Completed', 'Closed', 'Cancelled'].map((s, i) => T(`S${i}`, { status: s, slaDueAt: at(5) }));
  const c = m.managementCounts(tickets);
  assert.deepEqual({ ...c, atRisk: 0, breached: 0 }, { newlyOpened: 1, inProgress: 3, waitingForClosure: 2, closed: 1, atRisk: 0, breached: 0 });
  assert.equal(c.newlyOpened + c.inProgress + c.waitingForClosure + c.closed + 1, tickets.length, 'conservation: only Cancelled is outside the four groups');
  assert.equal(m.managementCounts([T('r', { slaDueAt: at(-3) }), T('g', { slaDueAt: at(3) })]).breached, 1);
});

test('workload by agent lists assigned open tickets only, and ranking ignores blanks', () => {
  const tickets = [T('1', { assignedTo: 'A' }), T('2', { assignedTo: 'A' }), T('3', { assignedTo: 'B' }), T('4', { assignedTo: 'B', status: 'Closed' }), T('5')];
  assert.deepEqual(m.workloadByAgent(tickets), [{ agent: 'A', open: 2 }, { agent: 'B', open: 1 }]);
  const r = m.rankBy([{ v: 'x' }, { v: 'y' }, { v: 'x' }, { v: null }, { v: '' }, {}], (t) => t.v);
  assert.deepEqual(r, [{ name: 'x', count: 2 }, { name: 'y', count: 1 }]);
  assert.equal(m.rankBy([{ v: 'a' }, { v: 'b' }, { v: 'c' }], (t) => t.v, 2).length, 2);
});

test('repeat count: same customer and issue within 90 days up to this ticket, including itself', () => {
  const mk = (id, cust, issue, createdAt) => ({ ...T(id, { createdAt }), customerId: cust, actualIssue: issue });
  const all = [
    mk('a', 'C1', 'Slow Data', '2026-01-01T00:00:00Z'),
    mk('b', 'C1', 'Slow Data', '2026-03-01T00:00:00Z'), // 59 days after a
    mk('c', 'C1', 'Slow Data', '2026-06-15T00:00:00Z'), // 106 days after b: a and b are outside its window
    mk('d', 'C2', 'Slow Data', '2026-03-01T00:00:00Z'),
    mk('e', 'C1', 'Billing', '2026-03-01T00:00:00Z'),
    { ...mk('f', 'C1', undefined, '2026-03-01T00:00:00Z') },
  ];
  assert.equal(m.repeatCount(all[0], all), 1);
  assert.equal(m.repeatCount(all[1], all), 2);
  assert.equal(m.repeatCount(all[2], all), 1);
  assert.equal(m.repeatCount(all[1], all, 30), 1, 'a longer or shorter configured period is honoured');
  assert.equal(m.repeatCount(all[5], all), undefined, 'no issue, no count');
});

test('the management view is for the roles holding the Tickets dashboard at Full only, never the agent personas', async () => {
  const pe = await load('/src/engines/personaEngine.ts');
  const personas = JSON.parse((await import('node:fs')).readFileSync('public/config/personas.json', 'utf8'));
  const allowed = (name) => pe.canPerformFeature(personas.find((p) => p.name === name).id, 'tickets.dashboard', 'Full');
  for (const name of ['Supervisor', 'Manager/Approver', 'Complaints']) assert.equal(allowed(name), true, name);
  for (const name of ['Retail Sales', 'Customer Care', 'Telesales', 'View Only']) assert.equal(allowed(name), false, name);
});

test('callback activities: Scheduled is open, other statuses are closed, and a status change is recorded on the activity', async () => {
  const cb = await load('/src/modules/trouble-ticketing-complaints/ticketCallbackModel.ts');
  const a = cb.newCallbackActivity('2026-12-08T10:00:00.000Z', 'Scheduled', 'Agent', '2026-12-07T09:00:00.000Z');
  assert.equal(a.open, true);
  assert.deepEqual({ ...a.callback }, { at: '2026-12-08T10:00:00.000Z', status: 'Scheduled' });
  const done = cb.withCallbackStatus(a, 'Done');
  assert.equal(done.open, false);
  assert.equal(done.callback.status, 'Done');
  assert.match(done.description, /Done/);
  assert.equal(cb.newCallbackActivity('2026-12-08T10:00:00.000Z', 'Missed', 'Agent').open, false);
  const plain = { type: 'Manual', description: 'x', createdAt: '', createdBy: '', open: true };
  assert.equal(cb.withCallbackStatus(plain, 'Done'), plain, 'a non-callback activity is left alone');
});

test('callback counts: done, pending (Scheduled) and missed across tickets; Attempted and non-callback activities are not counted in any', async () => {
  const cb = await load('/src/modules/trouble-ticketing-complaints/ticketCallbackModel.ts');
  const c = (status) => ({ callback: { at: 'x', status } });
  const tickets = [{ activities: [c('Done'), c('Done'), c('Scheduled'), { open: true }] }, { activities: [c('Missed'), c('Attempted')] }, {}];
  assert.deepEqual({ ...cb.callbackCounts(tickets) }, { done: 2, pending: 1, missed: 1 });
  assert.deepEqual({ ...cb.callbackCounts([]) }, { done: 0, pending: 0, missed: 0 });
});

test('the dashboard shows tickets by category, and leaves productivity to the ticket history page', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.doesNotMatch(src, /My productivity|My Productivity/);
  assert.doesNotMatch(src, /SLA alerts|SLA Alerts/);
  assert.match(src, /rankBy\(tickets, \(t\) => t\.category, Infinity\)/);
});

test('each headline card lists exactly the tickets it counts', async () => {
  const m = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  const h = (n) => new Date(Date.now() + n * 3600000).toISOString();
  const t = (id, status, assignedTo, due) => ({ ticketId: id, status, category: 'c', queue: 'q', priority: 'p', assignedTo, slaDueAt: due, activities: [] });
  const list = [
    t('a', 'Assigned', 'Current Agent', h(-30)), t('b', 'Assigned', 'Current Agent', h(24 * 20)), t('c', 'Escalate', 'Current Agent', h(-2)), t('d', 'Escalate', 'Layla Hassan', h(5)),
    { ...t('e', 'Pending Approval', 'Current Agent', null), approvalDecision: 'Returned' }, { ...t('f', 'Pending Approval', 'Omar Al-Mansoori', null), approvalDecision: 'Returned' }, { ...t('k', 'Pending Approval', 'Current Agent', null), approvalDecision: 'Approved' }, t('g', 'Solved', 'Current Agent', h(-9)), t('h', 'Cancelled', 'Current Agent', h(-9)),
    t('i', 'Not Solved', null, h(-9)), t('j', 'Completed', 'Current Agent', null),
  ];
  const ind = m.agentIndicators(list, 'Current Agent');
  const ids = (k) => list.filter((x) => m.matchesIndicator(x, k, 'Current Agent')).map((x) => x.ticketId);
  assert.equal(ids('open').length, ind.open);
  assert.equal(ids('escalated').length, ind.escalated);
  assert.equal(ids('atRisk').length, ind.atRisk);
  assert.deepEqual(ids('returned'), ['e', 'f'], 'the card counts every ticket an approver returned that is still Pending Approval, not only the agent\'s');
  assert.deepEqual(ids('escalated'), ['c']);
  for (const k of ['open', 'escalated', 'atRisk']) for (const id of ids(k)) assert.equal(list.find((x) => x.ticketId === id).assignedTo, 'Current Agent', `${k} ${id}`);
});

test('the dashboard summary is two rows of seven cards counted from the tickets the table lists', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /summaryCards\(tickets, Date\.now\(\)\)\.flat\(\)\.map/);
  assert.match(src, /className="kpi-grid mb-6" aria-label="Ticket summary"/);
});

test('the ticket list names the signed-in agent "You" and has no Repeats column', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /const assigneeLabel = \(a: string\): string => \(a === CURRENT_AGENT \? 'You' : a\)/);
  assert.doesNotMatch(src, /Repeats|repeatCount/);
  assert.match(src, /'Assigned To': t\.assignedTo \?\? ''/, 'the CSV keeps the stored name');
});

test('the ticket table header has a Select All for the page, partly ticked when only some rows are selected', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /aria-label="Select all tickets on this page"/);
  assert.match(src, /pageSelected === pageIds\.length \? true : pageSelected > 0 \? 'indeterminate' : false/);
  assert.match(src, /key: 'select',\s+\/\/[^\n]*\n[^\n]*\n\s+header: \(\s+<Checkbox/, 'the box is the selection column\'s header');
  assert.doesNotMatch(src, /<span className="body-text">Select All<\/span>/);
  assert.match(src, /const pageIds = paging\.slice\.map\(\(t\) => t\.ticketId\)/);
});

test('bulk Reassign Queue applies to tickets that are not Closed, Cancelled, awaiting approval or already in the queue', async () => {
  const m = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  const t = (status, queue) => ({ status, queue });
  const statuses = ['Not Solved', 'Assigned', 'Escalate', 'Pending Approval', 'Solved', 'Completed', 'Closed', 'Cancelled'];
  assert.deepEqual(statuses.filter((s) => m.canReassignTo(t(s, 'FL Agents'), 'Complaints Team')), ['Not Solved', 'Assigned', 'Escalate', 'Solved', 'Completed']);
  assert.equal(m.canReassignTo(t('Assigned', 'Complaints Team'), 'Complaints Team'), false, 'already there');
});

test('the selection bar offers Reassign Queue only to roles holding the queue-reassign capability, and writes the same activity and audit as the single action', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /const canReassignQueue = canReassignTicketQueue\(dashboardPersona\)/);
  assert.match(src, /\{canReassignQueue && \(\s*<>\s*<div className="w-48">/);
  assert.match(src, /if \(!bulkQueue \|\| !canReassignQueue\) return;/, 'the action itself checks the capability');
  assert.match(src, /fieldModified: 'Queue'/);
  const { boot } = await import('./harness.mjs');
  await boot();
  const priv = await load('/src/engines/agentPrivilegeEngine.ts');
  const personas = JSON.parse(fs.readFileSync('public/config/personas.json', 'utf8'));
  const withCap = personas.filter((p) => priv.canReassignTicketQueue(p.id)).map((p) => p.name).sort();
  assert.deepEqual(withCap, ['Dispatcher', 'Manager/Approver', 'Supervisor'], 'the roles that also hold Edit or more on the dashboard are the ones that see the bar');
  assert.deepEqual(withCap, personas.filter((p) => p.capabilities.includes('ticket-reassign-queue')).map((p) => p.name).sort());
});

test('follow-ups: callbacks by status (Pending = Scheduled; Attempted is in none) and the ticket\'s own open non-callback activities as to-dos', async () => {
  const c = await load('/src/modules/trouble-ticketing-complaints/ticketCallbackModel.ts');
  const act = (description, open, callback) => ({ type: 'Manual', description, createdAt: '2026-12-01T09:00:00Z', createdBy: 'x', open, ...(callback ? { callback } : {}) });
  const tickets = [
    { ticketId: 'T1', customerId: 'C', category: 'c', activities: [act('call back', true, { at: '2026-12-10T10:00:00Z', status: 'Scheduled' }), act('did', false, { at: 'x', status: 'Done' }), act('missed', false, { at: 'x', status: 'Missed' }), act('tried', false, { at: 'x', status: 'Attempted' }), act('check line', true), act('closed note', false)] },
    { ticketId: 'T2', customerId: 'C', category: 'c', activities: [] },
  ];
  const rows = c.followUpRows(tickets);
  const by = (v) => rows.filter((r) => r.view === v).map((r) => r.description);
  assert.deepEqual(by('todo'), ['check line']);
  assert.deepEqual(by('pending'), ['call back']);
  assert.deepEqual(by('done'), ['did']);
  assert.deepEqual(by('missed'), ['missed']);
  assert.equal(rows.length, 4, 'Attempted and closed notes are in no view');
  const counts = c.callbackCounts(tickets);
  assert.deepEqual([counts.done, counts.pending, counts.missed], [by('done').length, by('pending').length, by('missed').length], 'the dashboard counts and the page rows agree');
});

test('the follow-ups page is still routed', async () => {
  const fs = await import('node:fs');
  assert.ok(fs.existsSync('app/trouble-ticketing-complaints/follow-ups/page.tsx'));
});

test('the follow-ups page offers Request Another Callback on callback rows, scheduling a new Scheduled callback on the same ticket', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/FollowUpsPage.tsx', 'utf8');
  assert.match(src, /r\.view === 'todo' \? null/, 'a to-do is not a callback, so it has no such action');
  assert.match(src, />Request Another Callback<\/Button>/);
  assert.match(src, /newCallbackActivity\(at, 'Scheduled', CURRENT_AGENT\)/);
  assert.match(src, /fieldModified: 'Callback'/);
});

test('summary cards: operations status, totals and shares are counted from the tickets, with nothing over or under counted', async () => {
  const dm = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts'));
  const now = Date.parse('2026-12-13T12:00:00+03:00');
  const T = (o) => ({ status: 'Assigned', pendingWith: 'FST Onshore', createdAt: '2026-12-13T08:00:00+03:00', slaDueAt: '2026-12-14T08:00:00+03:00', activities: [], ...o });
  // Which operations status a ticket falls in: written out per case, not derived from the code.
  const cases = [
    [{ status: 'Closed', pendingWith: '' }, 'Closed'], [{ status: 'Solved', pendingWith: '' }, 'Closed'], [{ status: 'Cancelled', pendingWith: '' }, 'Closed'],
    [{ status: 'Not Solved', pendingWith: 'FST Offshore' }, 'Submitted'], [{ status: 'Not Solved', pendingWith: 'Callback' }, 'Callback'], [{ status: 'Assigned', pendingWith: 'Callback' }, 'Callback'],
    [{ pendingWith: 'GNOC' }, 'Re-Assigned Network'], [{ pendingWith: 'TSSI' }, 'Re-Assigned Network'], [{ pendingWith: 'Field' }, 'Re-Assigned Field'], [{ pendingWith: 'OSN' }, 'Handover'],
    [{ pendingWith: 'FST Onshore' }, 'In Progress'], [{ pendingWith: 'Customer' }, 'In Progress'], [{ status: 'Escalate', pendingWith: 'GNOC' }, 'Re-Assigned Network'], [{ status: 'Escalate', pendingWith: 'Customer' }, 'In Progress'],
  ];
  for (const [o, want] of cases) assert.equal(dm.opsStatusOf(T(o)), want, JSON.stringify(o));
  // Conservation: the seven status cards (Closed has none) plus the closed tickets are every ticket.
  const list = cases.map(([o]) => T(o));
  const rows = dm.summaryCards(list, now);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows.map((r) => r.length), [7, 7]);
  assert.deepEqual(rows[0].slice(0, 6).map((c) => c.label), ['Submitted', 'In Progress', 'Callback', 'Re-Assigned Network', 'Re-Assigned Field', 'Handover']);
  const open = rows[0].slice(0, 6).reduce((n, c) => n + Number(c.value), 0);
  const total = Number(rows[1][0].value);
  const closed = Number(rows[1][1].value);
  assert.equal(total, list.length);
  assert.equal(open + closed, total, 'conservation: open by status + closed = all');
  assert.equal(closed, 3);
  // Shares: a one-decimal percentage of the right base; no division by zero on an empty list.
  const empty = dm.summaryCards([], now);
  assert.deepEqual(empty[1].slice(2, 4).map((c) => c.value), ['0 · 0.0%', '0 · 0.0%']);
  assert.equal(empty[1][6].value, 'WITHIN TARGET', 'no field tickets is within the field target');
  // The field target: 40% or less is within; above it is over.
  const mix = (field, other) => [...Array(field).fill(T({ pendingWith: 'Field' })), ...Array(other).fill(T({ pendingWith: 'FST Onshore' }))];
  assert.equal(dm.summaryCards(mix(4, 6), now)[1][6].value, 'WITHIN TARGET');
  assert.equal(dm.summaryCards(mix(5, 5), now)[1][6].value, 'OVER TARGET');
  assert.equal(dm.summaryCards(mix(4, 6), now)[1][3].value, '4 · 40.0%');
  assert.equal(dm.summaryCards(mix(4, 6), now)[1][4].value, '6 · 60.0%');
  // Closed within 24 hours counts closure time from creation.
  const c1 = T({ status: 'Closed', pendingWith: '', closedAt: '2026-12-13T20:00:00+03:00' });
  const c2 = T({ status: 'Closed', pendingWith: '', createdAt: '2026-12-10T08:00:00+03:00', closedAt: '2026-12-13T08:00:00+03:00' });
  assert.equal(dm.summaryCards([c1, c2], now)[1][5].value, '1 · 50.0%');
  assert.equal(dm.summaryCards([c1, c2], now)[1][2].value, '2 · 100.0%', 'both closed without a field vendor');
});

test('My Queues lists at most ten tickets: the most urgent, open before closed, the same ones every time', async () => {
  const dm = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts'));
  assert.equal(dm.MY_QUEUES_LIMIT, 10);
  const mk = (n, o = {}) => ({ ticketId: `T-${String(n).padStart(3, '0')}`, status: 'Assigned', slaDueAt: `2026-12-${String(10 + (n % 15)).padStart(2, '0')}T08:00:00+03:00`, ...o });
  const many = Array.from({ length: 34 }, (_, i) => mk(i));
  const top = dm.myQueuesTop(many);
  assert.equal(top.length, 10);
  // Written out, not derived: the ten soonest due dates (10 and 11 December, then 12 ...), ties by ticket number.
  const sorted = [...many].sort((a, b) => Date.parse(a.slaDueAt) - Date.parse(b.slaDueAt) || a.ticketId.localeCompare(b.ticketId)).slice(0, 10);
  assert.deepEqual(top.map((t) => t.ticketId), sorted.map((t) => t.ticketId));
  assert.deepEqual(dm.myQueuesTop([...many].reverse()).map((t) => t.ticketId), top.map((t) => t.ticketId), 'the same ten whatever the order they arrive in');
  // Fewer than ten: all of them. Closed tickets only fill what open ones leave; no due time sorts last; nothing is added or lost.
  assert.equal(dm.myQueuesTop(many.slice(0, 4)).length, 4);
  assert.equal(dm.myQueuesTop([]).length, 0);
  const mixed = [mk(1, { status: 'Closed', slaDueAt: '2026-01-01T00:00:00+03:00' }), mk(2), mk(3, { slaDueAt: undefined })];
  assert.deepEqual(dm.myQueuesTop(mixed).map((t) => t.ticketId), ['T-002', 'T-003', 'T-001']);
  assert.deepEqual(dm.myQueuesTop(mixed, 2).map((t) => t.ticketId), ['T-002', 'T-003'], 'open first');
});
