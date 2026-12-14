import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// An order returned as Missing Information is a task for the agent who submitted it, until they answer and resubmit.
let mod, agentTasks;
before(async () => {
  await boot();
  mod = await load('/src/modules/order-management/missingInformationTask.ts');
  agentTasks = await load('/src/engines/agentTaskEngine.ts');
});
after(close);

const order = { orderId: 'ORD-451016', createdBy: 'USR-1101', customerId: 'CUST-1', customerName: 'Farhan Chaudhry' };

test('the task is assigned to the order\'s creator, Open and Priority, linked to the order, and carries the approver\'s comment and what was requested', () => {
  const t = mod.missingInformationTask(order, 'ID photo is blurred', 'Recapture: Qatar ID (QID) - Front');
  assert.equal(t.taskType, 'Missing Information');
  assert.equal(t.taskStatus, 'Open');
  assert.equal(t.priorityFlag, true);
  assert.equal(t.assignedAgentId, 'USR-1101');
  assert.equal(t.relatedOrderId, 'ORD-451016');
  assert.match(String(t.taskName), /^Farhan Chaudhry – /, 'the "<customer> – <work>" name the list splits');
  assert.match(String(t.taskDescription), /ID photo is blurred.*Requested: Recapture: Qatar ID \(QID\) - Front\./);
  assert.match(String(t.taskId), /^TASK-\d+$/);
});

test('only the creator sees the task in their list (it is assigned to them); nobody else', () => {
  const t = mod.missingInformationTask(order, 'x', '');
  assert.equal(agentTasks.isVisibleToAgent(t.assignedAgentId, 'USR-1101'), true);
  assert.equal(agentTasks.isVisibleToAgent(t.assignedAgentId, 'USR-1103'), false);
});

test('answering the request closes the order\'s open Missing Information tasks and nothing else', () => {
  const tasks = [
    { taskId: 'T1', taskType: 'Missing Information', taskStatus: 'Open', relatedOrderId: 'ORD-1' },
    { taskId: 'T2', taskType: 'Missing Information', taskStatus: 'In Progress', relatedOrderId: 'ORD-1' },
    { taskId: 'T3', taskType: 'Missing Information', taskStatus: 'Closed', relatedOrderId: 'ORD-1' },
    { taskId: 'T4', taskType: 'Missing Information', taskStatus: 'Open', relatedOrderId: 'ORD-2' },
    { taskId: 'T5', taskType: 'Draft Order', taskStatus: 'Open', relatedOrderId: 'ORD-1' },
  ];
  assert.deepEqual(mod.openMissingInformationTasks(tasks, 'ORD-1').map((t) => t.taskId), ['T1', 'T2']);
});

test('the approval screen creates the task on Missing Information and closes it on resubmit; the Tasks list opens the order', () => {
  const detail = fs.readFileSync('src/modules/order-management/OrderApprovalDetail.tsx', 'utf8');
  assert.match(detail, /createRecord\('tasks', missingInformationTask\(/);
  assert.equal((detail.match(/await closeMissingInformationTasks\(\)/g) ?? []).length, 2, 'both resubmit paths close it');
  assert.match(fs.readFileSync('src/workspace/tasks/TaskListView.tsx', 'utf8'), /MISSING_INFORMATION_TASK && t\.relatedOrderId\) return \{ to: orderDetailPath/);
  const taskDetail = fs.readFileSync('src/workspace/tasks/TaskDetailView.tsx', 'utf8');
  assert.match(taskDetail, /taskType !== MISSING_INFORMATION_TASK && task\.taskStatus !== 'Closed'/, 'no Close Task by hand for a returned order');
});
