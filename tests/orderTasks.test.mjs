import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// Order tasks of a Home order: created automatically by connection type, added / sub-tasked / assigned / closed by the Fulfilment roles.
let ot;
let outcome;
before(async () => {
  await boot();
  ot = await load('/src/engines/orderTasks.ts');
  outcome = await load('/src/engines/orderOutcome.ts');
});
after(close);

const NOW = new Date('2026-12-02T09:00:00Z');
const home = (extra) => ({ orderId: 'H1', orderType: 'New Fixed Line Activation', status: 'Submitted for Approval', ...extra });
const names = (tasks) => tasks.map((t) => t.name);
const personas = JSON.parse(fs.readFileSync('public/config/personas.json', 'utf8'));

test('a Fibre order gets the Fibre tasks, a 5G Home order the FWA ones, an Outdoor order one more, and an order that says neither only the generic one', () => {
  assert.deepEqual(names(ot.autoTasksFor(home({ serviceType: 'Fiber' }), 'A', NOW)), ['Fibre Service Provisioning', 'Port and Inventory Allocation']);
  assert.deepEqual(names(ot.autoTasksFor(home({ serviceType: 'FWA Indoor' }), 'A', NOW)), ['FWA Service Provisioning', 'Coverage and CPE Check']);
  assert.deepEqual(names(ot.autoTasksFor(home({ serviceType: 'FWA Outdoor' }), 'A', NOW)), ['FWA Service Provisioning', 'Coverage and CPE Check', 'Outdoor Unit Installation Planning']);
  assert.deepEqual(names(ot.autoTasksFor(home({}), 'A', NOW)), ['Home Service Provisioning'], 'unknown stays unknown');
});

test('what the RFS check said of the location adds tasks: a KID in use goes to the Fulfilment Team, a full or unmapped splitter to Tech Operations', () => {
  const inUse = ot.autoTasksFor(home({ serviceType: 'Fiber', kid: 'KID-55830120-201', existingConnection: { kid: 'KID-55830120-201' } }), 'A', NOW);
  assert.ok(inUse.some((t) => t.name === 'KID in Use Approval' && t.queue === 'Fulfillment Team'));
  const full = ot.autoTasksFor(home({ serviceType: 'Fiber', kid: 'KID-55830120-102' }), 'A', NOW); // splitter full
  assert.ok(full.some((t) => t.name === 'Splitter Capacity Review' && t.queue === 'Tech Operations' && t.slaHours === 72));
  const unmapped = ot.autoTasksFor(home({ serviceType: 'Fiber', kid: 'KID-66840240-1402' }), 'A', NOW);
  assert.ok(unmapped.some((t) => t.name === 'Splitter Capacity Review'));
  assert.ok(!ot.autoTasksFor(home({ serviceType: 'Fiber', kid: 'KID-55830120-101' }), 'A', NOW).some((t) => t.name === 'Splitter Capacity Review'), 'a clean KID adds nothing');
});

test('every task has a queue, an SLA, a due time and an escalation contact; ids are distinct', () => {
  const tasks = ot.autoTasksFor(home({ serviceType: 'FWA Outdoor', existingConnection: {}, kid: 'KID-55830120-102' }), 'A', NOW);
  assert.equal(new Set(tasks.map((t) => t.taskId)).size, tasks.length);
  for (const t of tasks) {
    assert.ok(ot.QUEUES.includes(t.queue));
    assert.equal(t.status, 'Open');
    assert.equal(t.source, 'Auto');
    assert.equal(new Date(t.dueAt).getTime() - new Date(t.createdAt).getTime(), t.slaHours * 3600_000);
    assert.equal(t.escalationTo, ot.ESCALATION[t.queue]);
  }
});

test('a manual task takes the queue the persona chose; a sub-task belongs to its parent\'s order, one level deep', () => {
  const t = ot.manualTask('H1', { name: 'IBC', queue: 'Field Operations' }, 'U', NOW);
  assert.deepEqual([t.source, t.queue, t.taskType, t.parentTaskId], ['Manual', 'Field Operations', 'IBC', null]);
  const s = ot.subTask(t, { name: 'Survey the riser', queue: 'Tech Operations' }, 'U', NOW);
  assert.deepEqual([s.orderId, s.parentTaskId, s.taskType], ['H1', t.taskId, 'Sub-task']);
  assert.throws(() => ot.subTask(s, { name: 'x', queue: 'Tech Operations' }, 'U', NOW), /sub-task cannot have sub-tasks/);
  assert.deepEqual(ot.MANUAL_TASK_TYPES.map((m) => m.name), ['Other Operator Approval', 'IBC']);
});

test('closing needs a comment and records who and when; closing a task closes its open sub-tasks with it', () => {
  const parent = ot.manualTask('H1', { name: 'IBC', queue: 'Tech Operations' }, 'U', NOW);
  // A later instant for the child: a task id is its creation time plus two random digits, so two tasks made at the very same instant can (rarely) collide.
  const child = ot.subTask(parent, { name: 'Survey', queue: 'Tech Operations' }, 'U', new Date(NOW.getTime() + 1));
  const done = { ...child, ...ot.closePatch('  Done  ', 'U2', NOW) };
  assert.deepEqual(ot.openSubTasksOf(parent, [parent, child]).map((t) => t.taskId), [child.taskId]);
  assert.deepEqual(ot.openSubTasksOf(parent, [parent, done]), []);
  assert.deepEqual(ot.openSubTasksOf(child, [parent, child]), []);
  assert.deepEqual([done.status, done.closedBy, done.closureComment], ['Closed', 'U2', 'Done']);
});

test('SLA state: on track, due soon (a quarter or less left), overdue; closed ones met or breached it', () => {
  const t = { status: 'Open', createdAt: '2026-12-02T00:00:00Z', dueAt: '2026-12-03T00:00:00Z' };
  assert.equal(ot.slaStateOf(t, new Date('2026-12-02T06:00:00Z')), 'On Track');
  assert.equal(ot.slaStateOf(t, new Date('2026-12-02T19:00:00Z')), 'Due Soon');
  assert.equal(ot.slaStateOf(t, new Date('2026-12-03T00:00:01Z')), 'Overdue');
  assert.equal(ot.slaStateOf({ ...t, status: 'Closed', closedAt: '2026-12-02T20:00:00Z' }), 'Met');
  assert.equal(ot.slaStateOf({ ...t, status: 'Closed', closedAt: '2026-12-04T00:00:00Z' }), 'Breached');
});

test('the tree, and the summary Customer 360 shows: open of total and the soonest SLA', () => {
  const a = ot.manualTask('H1', { name: 'IBC', queue: 'Tech Operations' }, 'U', new Date('2026-12-02T09:00:00Z'));
  const b = ot.subTask(a, { name: 'Survey', queue: 'Tech Operations', slaHours: 4 }, 'U', new Date('2026-12-02T09:01:00Z'));
  const other = ot.manualTask('H2', { name: 'IBC', queue: 'Tech Operations' }, 'U', NOW);
  const tree = ot.taskTree([a, b, other], 'H1');
  assert.deepEqual(tree.map((n) => [n.task.taskId, n.subTasks.map((s) => s.taskId)]), [[a.taskId, [b.taskId]]]);
  const sum = ot.taskSummary([a, b, other], 'H1');
  assert.deepEqual([sum.total, sum.open, sum.nextDueAt], [2, 2, b.dueAt]);
});

test('every open task is closed when the order is cancelled; the closed ones are left as they were', async () => {
  const rows = [
    { taskId: 'T1', orderId: 'H1', status: 'Open' },
    { taskId: 'T2', orderId: 'H1', status: 'In Progress' },
    { taskId: 'T3', orderId: 'H1', status: 'Closed', closureComment: 'earlier' },
    { taskId: 'T4', orderId: 'H2', status: 'Open' },
  ];
  const ops = {
    list: async (k) => (k === 'order-tasks' ? rows : []),
    update: async (k, f, id, patch) => void Object.assign(rows.find((r) => r.taskId === id), patch),
    create: async () => undefined,
  };
  const notes = await outcome.releaseOrder({ orderId: 'H1', orderType: 'New Fixed Line Activation' }, ops, 'Customer changed mind');
  assert.ok(notes.some((n) => /2 open order tasks closed/.test(n)));
  assert.deepEqual(rows.map((r) => r.status), ['Closed', 'Closed', 'Closed', 'Open']);
  assert.equal(rows[2].closureComment, 'earlier');
  assert.match(rows[0].closureComment, /Order ended: Customer changed mind/);
});

test('only the Fulfilment roles manage order tasks (Fulfilment, Dispatcher, Supervisor); every other role reads', () => {
  const who = personas.filter((p) => ot.canManageOrderTasks(p.id)).map((p) => p.name).sort();
  assert.deepEqual(who, ['Dispatcher', 'Fulfilment', 'Supervisor']);
});

test('the seeded Home orders carry their tasks, each with a known queue and a real order', () => {
  const tasks = JSON.parse(fs.readFileSync('public/mock-data/order-tasks.json', 'utf8'));
  const orders = JSON.parse(fs.readFileSync('public/mock-data/orders.json', 'utf8'));
  assert.ok(tasks.length > 0);
  for (const t of tasks) {
    assert.ok(orders.some((o) => o.orderId === t.orderId), t.taskId);
    assert.ok(ot.QUEUES.includes(t.queue), t.taskId);
    assert.ok(t.status !== 'Closed' || (t.closedAt && t.closureComment), `${t.taskId}: a closed task says when and why`);
  }
});
