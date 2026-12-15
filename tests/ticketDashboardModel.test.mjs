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
  assert.match(src, /rankBy\(teamTickets, \(t\) => t\.category, Infinity\)/, 'by category, after the applied filters');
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

test('the dashboard summary is the At a Glance panel, counted from the tickets the table lists', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /<TicketsGlance headerAction=\{\([\s\S]*?<DatePeriodMenu[\s\S]*?\)\} glance=\{ticketGlance\(kpiTickets, Date\.now\(\)/, 'the date filter sits in the panel\'s heading row');
  assert.match(src, /const kpiTickets = passing\('all'\);/, 'the figures read My Tickets after the applied filters, never All Tickets');
  const panel = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsGlance.tsx', 'utf8');
  // Every element of the design: the heading, the live month line, the total card with its chip and trend, the stage distribution and its seven stages, the four measures and the field KPI.
  for (const must of ['At a Glance', 'Workflow Distribution', 'glance-dist', 'glance.stages.map', 'glance-pill', '<Ring', 'Field KPI', 'glance-gauge', 'glance-gauge-mark', 'About the Field KPI', 'Looking Good', 'Needs Attention', 'benchmark'])
    assert.ok(panel.includes(must), must);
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

test('KPI parity: every figure, tab count and Management View figure reads the same filtered tickets as the table, so each number is the rows it lists', async () => {
  const fs = await import('node:fs');
  const dash = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  // One filter function: date range (with carry-over), search and every attribute filter.
  assert.match(dash, /const kpiTickets = passing\('all'\);/);
  assert.match(dash, /const teamTickets = passing\('every'\);/);
  // A tab counts what it lists when chosen: the open tab its rows now (a picked figure included), any other tab its filtered tickets.
  assert.match(dash, /\[k\]: k === tab \? filtered\.length : passing\(k\)\.length/);
  for (const f of ['managementCounts', 'workloadByAgent']) assert.match(dash, new RegExp(`${f}\\(teamTickets\\)`), `${f} reads the filtered team tickets`);
  for (const f of ['actualIssue', 'resolutionCode', 'category']) assert.match(dash, new RegExp(`rankBy\\(teamTickets, \\(t\\) => t\\.${f}`), `${f} ranking reads the filtered team tickets`);
  assert.doesNotMatch(dash, /const dated = /, 'no second, date-only ticket set for any figure');
  // Over the whole dataset and several filtered subsets: each figure is exactly the number of tickets it lists.
  const all = JSON.parse(fs.readFileSync('public/mock-data/trouble-tickets.json', 'utf8'));
  const now = Date.parse('2026-12-15T12:00:00+03:00');
  const subsets = {
    all,
    closed: all.filter((t) => t.status === 'Closed'),
    march: all.filter((t) => m.inDateRange(t, '2026-03-01', '2026-03-31')),
    mineToday: all.filter((t) => t.assignedTo === 'Current Agent' && m.inDateRange(t, '2026-12-15', '2026-12-15')),
    none: [],
  };
  for (const [name, list] of Object.entries(subsets)) {
    const g = m.ticketGlance(list, now, 'x', 'all');
    assert.equal(g.total, m.glanceMembers(list, now, 'total', 'all').length, `${name}: total`);
    for (const row of g.split) assert.equal(m.glanceMembers(list, now, row.key, 'all').length, row.value, `${name}: ${row.key}`);
    for (const st of g.stages) assert.equal(m.glanceMembers(list, now, st.key, 'all').length, st.value, `${name}: ${st.key}`);
    for (const ms of g.measures) assert.equal(m.glanceMembers(list, now, ms.key, 'all').length, ms.value, `${name}: ${ms.key}`);
    // Conservation: every ticket with a created date is in the total, open + finished = total.
    assert.equal(g.total, list.filter((t) => t.createdAt).length, `${name}: nothing dropped`);
    assert.equal(m.glanceMembers(list, now, 'open', 'all').length + m.glanceMembers(list, now, 'closed', 'all').length, g.total, `${name}: open + closed = total`);
  }
});

test('carry-over: an assigned ticket stays in its agent\'s queue, day after day, until it is finished; an unowned one stays on the day it was raised', () => {
  // Expectation written from the rule, not the code: a ticket is in a period when it was raised in it, or when an agent held it, still open, at the start of it.
  // Finished = Solved, Completed, Closed, Cancelled (the app's lifecycle); Not Solved, Assigned, Escalate and Pending Approval are open.
  const act = (createdAt) => ({ createdAt });
  const owned = (status, extra) => ({ status, createdAt: '2026-03-02T10:00:00+03:00', assignedTo: 'Current Agent', assignedAt: '2026-03-02T10:20:00+03:00', ...extra });
  const days = ['2026-03-01', '2026-03-02', '2026-03-03', '2026-03-10', '2026-12-31'];
  const on = (t) => days.filter((d) => m.inDateRange(t, d, d));
  for (const s of ['Not Solved', 'Assigned', 'Escalate', 'Pending Approval']) assert.deepEqual(on(owned(s)), days.slice(1), `${s} is open: it carries into every later day`);
  assert.deepEqual(on(owned('Closed', { closedAt: '2026-03-03T09:00:00+03:00' })), ['2026-03-02', '2026-03-03'], 'carried to the day it was closed, not after');
  assert.deepEqual(on(owned('Closed', { closedAt: '2026-03-02T18:00:00+03:00' })), ['2026-03-02'], 'closed the same day: nothing to carry');
  for (const s of ['Solved', 'Completed', 'Cancelled']) assert.deepEqual(on(owned(s, { activities: [act('2026-03-02T10:00:00+03:00'), act('2026-03-10T12:00:00+03:00')] })), ['2026-03-02', '2026-03-03', '2026-03-10'], `${s}: ends on its last action`);
  assert.deepEqual(on(owned('Assigned', { assignedTo: null, assignedAt: null })), ['2026-03-02'], 'nobody owns it: it waits in the team queue, filed on its own day');
  assert.deepEqual(on(owned('Assigned', { createdAt: '2026-03-01T09:00:00+03:00', assignedAt: '2026-03-03T08:00:00+03:00' })), ['2026-03-01', '2026-03-03', '2026-03-10', '2026-12-31'], 'in the agent\'s queue only from the day it was assigned');
  // Ranges: a week or month holds it when any of its days does; with no start date, only the created date counts.
  assert.equal(m.inDateRange(owned('Escalate'), '2026-03-08', '2026-03-14'), true);
  assert.equal(m.inDateRange(owned('Escalate'), '2026-02-01', '2026-02-28'), false, 'never carried backwards');
  assert.equal(m.inDateRange(owned('Escalate'), '', ''), true);
  assert.equal(m.inDateRange(owned('Escalate'), undefined, '2026-03-01'), false);
});

test('a supervisor\'s Reassign Queue releases the agent: no owner, Assigned back to Not Solved, any other status kept; single and bulk both do it', async () => {
  const statuses = ['Not Solved', 'Assigned', 'Escalate', 'Solved', 'Completed'];
  assert.deepEqual(statuses.map((s) => m.releaseOwner({ status: s }).status), ['Not Solved', 'Not Solved', 'Escalate', 'Solved', 'Completed']);
  assert.deepEqual(m.releaseOwner({ status: 'Assigned' }), { assignedTo: null, assignedAt: null, status: 'Not Solved' });
  const fs = await import('node:fs');
  const dash = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  const single = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/ticketDetailActions.ts', 'utf8');
  assert.match(dash, /queue: bulkQueue,\s*\.\.\.releaseOwner\(t\),/);
  assert.match(single, /queue: reassignQueue,\s*\.\.\.releaseOwner\(ticket\),/);
  assert.match(single, /if \(ticket\.assignedTo\) await audit\('Assignment', 'Unassigned'\);/);
  // The dashboard's period uses the carry-over rule everywhere it reads the date (the counts and the list), not the created date alone.
  assert.equal((dash.match(/inDateRange\(t, applied\.from, applied\.to\)/g) ?? []).length, 1, 'one filter (passing) feeds the counts and the list');
  assert.doesNotMatch(dash, /createdWithin\(/);
  // Nothing else takes a ticket away from its agent: the only writes that set assignedTo are Assign to Me (unowned tickets only) and the release.
  for (const [f, src] of [['dashboard', dash], ['detail', single]]) for (const w of src.match(/assignedTo: [^,}\n]+/g) ?? []) assert.ok(['assignedTo: CURRENT_AGENT'].includes(w.trim()), `${f}: ${w}`);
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

test('At a Glance: stages, measures and the field KPI are counted from the tickets, with nothing over or under counted', async () => {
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
  const list = cases.map(([o]) => T(o));
  const g = dm.ticketGlance(list, now, 'December 2026');
  assert.equal(g.monthLabel, 'December 2026');
  assert.deepEqual(g.stages.map((s) => s.label), ['Submitted', 'In Progress', 'Callback', 'Network Assigned', 'Field Assigned', 'Handover', 'Reopened']);
  assert.equal(g.stages.length, 7);
  assert.equal(g.total, list.length);
  // Conservation: the six open stages plus the closed tickets are every ticket.
  const open = g.stages.slice(0, 6).reduce((n, s) => n + s.value, 0);
  const closed = g.measures.find((m) => m.key === 'closed').value;
  assert.equal(open + closed, g.total);
  assert.equal(closed, 3);
  // The month: a ticket from another month is not in the panel's total, but the twelve-day trend reads every ticket's day.
  const old = T({ createdAt: '2026-11-20T08:00:00+03:00' });
  const gm = dm.ticketGlance([...list, old], now, 'December 2026');
  assert.equal(gm.total, list.length, 'a November ticket is not December\'s');
  assert.equal(gm.perDay.length, 12);
  assert.equal(gm.perDay[11], list.length, 'today\'s bar counts the tickets created today');
  assert.equal(dm.ticketGlance([T({ createdAt: '2026-12-01T08:00:00+03:00' })], now, 'December 2026').perDay.reduce((a, b) => a + b, 0), 0, 'the 1st is outside the twelve days ending on the 13th');
  assert.equal(dm.ticketGlance([T({ createdAt: '2026-12-02T08:00:00+03:00' })], now, 'December 2026').perDay[0], 1, 'the 2nd is the first of them');
  // Shares: a one-decimal percentage of the right base; no division by zero on an empty list.
  const empty = dm.ticketGlance([], now, 'December 2026');
  assert.equal(empty.total, 0);
  assert.deepEqual(empty.measures.map((m) => m.percentLabel), ['0.0%', '0.0%', '0.0%', '0.0%']);
  assert.equal(empty.fieldKpi.within, true, 'no field tickets is within the field target');
  // The field KPI: 40% or less is within; above it is over; the figures are the field share.
  const mix = (field, other) => [...Array(field).fill(T({ pendingWith: 'Field' })), ...Array(other).fill(T({ pendingWith: 'FST Onshore' }))];
  const k46 = dm.ticketGlance(mix(4, 6), now, 'x');
  assert.equal(k46.fieldKpi.within, true);
  assert.equal(k46.fieldKpi.shareLabel, '40.0%');
  assert.equal(k46.measures.find((m) => m.key === 'fieldResolution').percentLabel, '40.0%');
  assert.equal(k46.measures.find((m) => m.key === 'technology').percentLabel, '60.0%');
  assert.equal(dm.ticketGlance(mix(5, 5), now, 'x').fieldKpi.within, false);
  assert.equal(dm.ticketGlance(mix(5, 5), now, 'x').fieldKpi.target, 40);
  // Closed within 24 hours counts closure time from creation; closed on the first call = no field vendor.
  const c1 = T({ status: 'Closed', pendingWith: '', closedAt: '2026-12-13T20:00:00+03:00' });
  const c2 = T({ status: 'Closed', pendingWith: '', createdAt: '2026-12-12T08:00:00+03:00', closedAt: '2026-12-13T09:00:00+03:00' });
  const gc = dm.ticketGlance([c1, c2], now, 'x');
  assert.equal(gc.measures.find((m) => m.key === 'within24').percentLabel, '50.0%');
  assert.equal(gc.measures.find((m) => m.key === 'closed').sub, 'Both resolved on the first call');
  const c3 = T({ status: 'Closed', pendingWith: '', fieldVendor: 'SIRTI', closedAt: '2026-12-13T09:00:00+03:00' });
  assert.equal(dm.ticketGlance([c1, c3], now, 'x').measures[0].sub, '1 of 2 resolved on the first call');
  // The stage pills and lines: the reopened share, the callback line.
  const re = dm.ticketGlance([T({ reopenCount: 1 }), T()], now, 'x');
  assert.equal(re.stages[6].value, 1);
  assert.equal(re.stages[6].pill, '50.0%');
  assert.equal(re.stages[6].sub, '1 of 2 tickets');
  assert.equal(re.stages[2].sub, 'None scheduled');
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

test('every At a Glance figure lists exactly the tickets it counts, and is a button that toggles', async () => {
  const dm = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts'));
  const fs = await import('node:fs');
  const now = Date.parse('2026-12-13T12:00:00+03:00');
  let n = 0;
  const T = (o) => ({ ticketId: `T-${++n}`, status: 'Assigned', pendingWith: 'FST Onshore', createdAt: '2026-12-13T08:00:00+03:00', slaDueAt: '2026-12-14T08:00:00+03:00', activities: [], ...o });
  const list = [
    T({}), T({ status: 'Not Solved' }), T({ pendingWith: 'Callback' }), T({ pendingWith: 'GNOC' }), T({ pendingWith: 'Field' }), T({ pendingWith: 'OSN', fieldVendor: 'SIRTI' }), T({ reopenCount: 2 }),
    T({ status: 'Closed', pendingWith: '', closedAt: '2026-12-13T20:00:00+03:00' }), T({ status: 'Closed', pendingWith: '', fieldVendor: 'SIRTI', closedAt: '2026-12-15T20:00:00+03:00' }),
    T({ createdAt: '2026-11-02T08:00:00+03:00' }),
  ];
  const g = dm.ticketGlance(list, now, 'December 2026');
  // The split under the total: each row lists the tickets it counts; open tickets are never more than the total.
  for (const row of g.split) assert.equal(dm.glanceMembers(list, now, row.key).length, row.value, `${row.key}: the list is the figure`);
  assert.ok(g.split[0].value <= g.total && g.split[1].value <= g.split[0].value, 'overdue tickets are open ones');
  const counted = { total: g.total, ...Object.fromEntries(g.stages.map((s) => [s.key, s.value])), ...Object.fromEntries(g.measures.map((m) => [m.key, m.value])) };
  for (const [key, value] of Object.entries(counted)) assert.equal(dm.glanceMembers(list, now, key).length, value, `${key}: the list is the figure`);
  assert.equal(dm.glanceMembers(list, now, 'total').length, 9, 'a November ticket is in no group');
  assert.ok(dm.glanceMembers(list, now, 'total').every((t) => t.createdAt.startsWith('2026-12')));
  // The Field KPI lists the field-assigned tickets, whose share it judges.
  assert.deepEqual(dm.glanceMembers(list, now, 'fieldKpi').map((t) => t.ticketId), dm.glanceMembers(list, now, 'fieldResolution').map((t) => t.ticketId));
  // Each group's members are tickets of the input, never copies or inventions.
  for (const key of Object.keys(counted)) for (const t of dm.glanceMembers(list, now, key)) assert.ok(list.includes(t), key);
  const panel = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsGlance.tsx', 'utf8');
  const hits = (panel.match(/\{\.\.\.hit\(/g) ?? []).length;
  assert.equal(hits, 7, 'in the source: the total, its split rows (mapped), the stages (mapped), closed, the field and technology measures (mapped), closed within 24 hours and the field KPI - 13 buttons in all');
  assert.match(panel, /aria-pressed': active === key/);
  const dash = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(dash, /const next = glanceKey === key \? '' : key;/, 'choosing it again clears it');
  assert.match(dash, /glanceMembers\(kpiTickets, Date\.now\(\), glanceKey, 'all'\)/, 'a figure lists what it counted, from the same My Tickets tickets');
  assert.match(dash, /glanceIds && MINE_SCOPES\.includes\(tab as Scope\)/, 'a figure narrows only the My Tickets list; All Tickets is untouched');
  assert.match(dash, /const pickGlance = [\s\S]*?setTab\('all'\);/, 'choosing one opens My Tickets');
});

test('Workflow Distribution: each stage carries its urgent count and age mix, counted from its own open tickets', async () => {
  const dm = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts'));
  const now = Date.parse('2026-12-13T12:00:00+03:00');
  const h = (n) => new Date(now - n * 3600000).toISOString();
  const T = (o) => ({ status: 'Assigned', pendingWith: 'GNOC', createdAt: h(1), slaDueAt: new Date(now + 10 * 3600000).toISOString(), activities: [], ...o });
  const list = [
    T({ createdAt: h(1) }),                                                       // under 4h, not urgent
    T({ createdAt: h(10), slaDueAt: new Date(now + 3600000).toISOString() }),    // 4-24h, due in 1h: urgent
    T({ createdAt: h(10), slaDueAt: new Date(now - 3600000).toISOString() }),    // 4-24h, overdue: urgent
    T({ createdAt: h(30), slaDueAt: new Date(now + 2 * 3600000).toISOString() }), // over 24h... but must be this month
    T({ status: 'Closed', pendingWith: '', createdAt: h(5), closedAt: h(1), slaDueAt: new Date(now - 9 * 3600000).toISOString() }),
  ];
  const g = dm.ticketGlance(list, now, 'December 2026');
  const net = g.stages.find((s) => s.key === 'network');
  assert.equal(net.value, 4);
  assert.deepEqual(net.ages, [1, 2, 1], 'under 4h, 4 to 24h, over 24h');
  assert.equal(net.urgent, 3, 'overdue or due within 2 hours (the boundary counts)');
  // A closed ticket has no clock: it is in no age bucket and never urgent.
  const closedOnly = dm.ticketGlance([list[4]], now, 'x');
  for (const s of closedOnly.stages) assert.deepEqual([s.urgent, ...s.ages], [0, 0, 0, 0], s.key);
  // Conservation: the age buckets add up to the stage's open tickets; urgent never exceeds them.
  for (const s of g.stages) {
    assert.ok(s.ages[0] + s.ages[1] + s.ages[2] <= s.value, s.key);
    assert.ok(s.urgent <= s.value, s.key);
  }
  assert.equal(g.stageTotal, g.stages.reduce((n, s) => n + s.value, 0));
  const panel = (await import('node:fs')).readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsGlance.tsx', 'utf8');
  for (const must of ['glance-urgent', 'glance-urgent-count', 'glance-seg-label', '>= 3', 'glance-seg-ok', 'st.value - st.urgent', 'glance-legend', 'glance-stage-foot', 'segmentTip(st, share)']) assert.ok(panel.includes(must), must);
  assert.ok(!panel.includes('glance-age'), 'the age bars are not drawn');
  // Every stage has its own colour.
  assert.equal(new Set(g.stages.map((s) => s.tone)).size, 7, 'no colour is used twice among the seven stages');
});

test('Customer Feedback Survey: none until the ticket is Closed, then Awaiting Feedback or Feedback Received with the score', async () => {
  const dm = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts'));
  for (const status of ['Not Solved', 'Assigned', 'Escalate', 'Pending Approval', 'Solved', 'Cancelled', 'Completed']) {
    assert.deepEqual(dm.surveyOf({ status, tnps: 9, closedAt: '2026-12-13T10:00:00Z' }), { state: 'none' }, `${status}: no survey, even with a score`);
  }
  assert.deepEqual(dm.surveyOf({ status: 'Closed', closedAt: '2026-12-13T10:00:00Z', tnps: null }), { state: 'awaiting', triggeredAt: '2026-12-13T10:00:00Z' });
  assert.equal(dm.surveyOf({ status: 'Closed' }).state, 'awaiting', 'a ticket with no score yet is awaiting');
  const got = dm.surveyOf({ status: 'Closed', closedAt: '2026-12-13T10:00:00Z', tnps: 4 });
  assert.deepEqual([got.state, got.score, got.label], ['received', 4, '4 · Detractor']);
  assert.equal(dm.surveyOf({ status: 'Closed', tnps: 0 }).state, 'received', 'a score of 0 is a score');
  const card = (await import('node:fs')).readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketHeaderCard.tsx', 'utf8');
  assert.match(card, /survey\.state !== 'none' && \(/, 'nothing is drawn until closed');
  assert.match(card, /const survey = surveyOf\(ticket\);/, 'read from the ticket each render');
});

test('At a Glance period: Today, This Week (Sunday to Saturday) or This Month, by the day a ticket was created', async () => {
  const dm = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts'));
  assert.deepEqual(dm.GLANCE_PERIODS.map((p) => p.label), ['Today', 'This Week', 'This Month']);
  const now = Date.parse('2026-12-16T12:00:00+03:00'); // a Wednesday
  assert.equal(dm.dayInPeriod('2026-12-16', now, 'today'), true);
  assert.equal(dm.dayInPeriod('2026-12-15', now, 'today'), false);
  for (const d of ['2026-12-13', '2026-12-16', '2026-12-19']) assert.equal(dm.dayInPeriod(d, now, 'week'), true, d);
  for (const d of ['2026-12-12', '2026-12-20']) assert.equal(dm.dayInPeriod(d, now, 'week'), false, d);
  assert.equal(dm.dayInPeriod('2026-12-01', now, 'month'), true);
  assert.equal(dm.dayInPeriod('2026-11-30', now, 'month'), false);
  const T = (id, day) => ({ ticketId: id, status: 'Assigned', pendingWith: 'GNOC', createdAt: `${day}T08:00:00+03:00`, activities: [] });
  const list = [T('a', '2026-12-16'), T('b', '2026-12-14'), T('c', '2026-12-02'), T('d', '2026-11-30')];
  assert.deepEqual(['today', 'week', 'month'].map((p) => dm.ticketGlance(list, now, 'x', p).total), [1, 2, 3]);
  assert.deepEqual(dm.glanceMembers(list, now, 'total', 'week').map((t) => t.ticketId).sort(), ['a', 'b'], 'the list is what the figure counts, in the same period');
});

test('the Date filter applies at once and the figures, charts and tab counts all read the chosen range', async () => {
  const fs = await import('node:fs');
  const dash = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(dash, /useEffect\(\(\) => \{ setApplied\(\(a\) => \(a\.from === dateFrom/, 'a pick is applied without pressing Apply');
  assert.match(dash, /ticketGlance\(kpiTickets, Date\.now\(\), .*year: 'numeric' \}\), 'all'\)/, 'At a Glance counts the filtered tickets, not a fixed month');
  // The range reaches every figure through passing(), the table's own filter (see the KPI parity test).
  for (const name of ['managementCounts', 'workloadByAgent']) assert.match(dash, new RegExp(`${name}\\(teamTickets\\)`), `${name} reads the filtered tickets`);
  assert.match(dash, /rankBy\(teamTickets, \(t\) => t\.actualIssue\)/);
  assert.match(dash, /\[k\]: k === tab \? filtered\.length : passing\(k\)\.length/, 'tab counts follow the range and the filters');
});

test('the Date filter panels: the calendar grid, the weeks of a month, and how two clicks make a range', async () => {
  const m = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/dateMenuModel.ts'));
  const grid = m.monthGrid(2026, 11);
  assert.equal(grid.length, 42);
  assert.equal(grid[0], '2026-11-29', 'December 2026 starts on a Tuesday, so the grid starts on the Sunday before');
  assert.equal(new Date(`${grid[0]}T00:00:00Z`).getUTCDay(), 0);
  assert.deepEqual(m.weekOf('2026-12-14'), { from: '2026-12-13', to: '2026-12-19' });
  const weeks = m.weeksOfMonth(2026, 11);
  assert.equal(weeks[0].from, '2026-11-29', 'a week spanning two months is listed in both');
  assert.equal(weeks.at(-1).to, '2027-01-02');
  assert.ok(weeks.every((w, i) => i === 0 || w.from > weeks[i - 1].from));
  assert.deepEqual(m.shiftMonth({ year: 2026, month: 11 }, 1), { year: 2027, month: 0 });
  assert.deepEqual(m.rangeAfterPick('', '', '2026-12-05'), { from: '2026-12-05', to: '', done: false });
  assert.deepEqual(m.rangeAfterPick('2026-12-05', '', '2026-12-01'), { from: '2026-12-01', to: '2026-12-05', done: true }, 'the earlier day comes first');
  assert.deepEqual(m.rangeAfterPick('2026-12-01', '2026-12-05', '2026-12-09'), { from: '2026-12-09', to: '', done: false }, 'a click after a finished range starts a new one');
  const fs = await import('node:fs');
  const menu = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/DatePeriodMenu.tsx', 'utf8');
  assert.match(menu, /aria-haspopup="dialog"/, 'each option is a trigger');
  assert.match(menu, /date-menu-panel/, 'its panel opens below it, not in a Modal');
  assert.ok(!/Modal|Drawer/.test(menu));
});
