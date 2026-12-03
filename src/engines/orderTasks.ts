import { canPerformFeature } from './personaEngine';
import { isFibreOrder, isFwaOrder, fwaTypeOf, type RequestOrder } from './connectionRequests';
import { unitOfKid } from '../modules/fixed-line-fibre/fixedActivation/installationAddress';

// Order tasks: the backend work an order waits on after it is submitted. A Home Postpaid activation order gets its tasks automatically, by what it is (Fibre, 5G Home Indoor or Outdoor) and by what the Ready For Service
// check said about its location (a KID in use, a full or unmapped splitter). The Fulfilment persona can add more by hand (Other Operator Approval, IBC), give any task sub-tasks, send each to the right queue and close it with a comment.
//
// DEMO CATALOGUE: the BRSD (FAR_001_AAV_03, RFS_04/06/07/08, RFS_09) names the tasks, the Fulfilment Team and Tech Operations queues and the SLA idea, but its Appendix (task x queue x SLA x escalation) is not part of this
// repository. The queue, SLA hours and escalation contact below are placeholders to be replaced by that Appendix; the behaviour around them does not depend on the values.

export const QUEUES = ['Fulfillment Team', 'Tech Operations', 'Field Operations'] as const;
export type TaskQueue = (typeof QUEUES)[number];

/** Who a task escalates to when its SLA is breached (placeholder, see above). */
export const ESCALATION: Record<TaskQueue, string> = {
  'Fulfillment Team': 'Fulfilment Supervisor',
  'Tech Operations': 'Tech Operations Lead',
  'Field Operations': 'Field Operations Supervisor',
};

export type OrderTaskStatus = 'Open' | 'In Progress' | 'Closed';
export type OrderTaskSource = 'Auto' | 'Manual';

export interface OrderTask {
  taskId: string;
  orderId: string;
  /** The task this is a sub-task of; absent on a top-level task. Sub-tasks go one level deep. */
  parentTaskId?: string | null;
  name: string;
  taskType: string;
  description?: string;
  queue: TaskQueue;
  status: OrderTaskStatus;
  source: OrderTaskSource;
  slaHours: number;
  createdAt: string;
  createdBy?: string;
  /** The department (the adding role's name) of whoever added a Manual task or sub-task; absent on an automatic one. */
  createdByDepartment?: string;
  /** createdAt + slaHours. */
  dueAt: string;
  escalationTo: string;
  closedAt?: string;
  closedBy?: string;
  closureComment?: string;
}

interface TaskSpec {
  name: string;
  taskType: string;
  description: string;
  queue: TaskQueue;
  slaHours: number;
}

/** Tasks an order gets on its own, by connection type. */
const FIBRE_TASKS: TaskSpec[] = [
  { name: 'Fibre Service Provisioning', taskType: 'Provisioning', description: 'Provision the Fibre service on the order\'s KID and confirm it is ready for the installation visit.', queue: 'Fulfillment Team', slaHours: 24 },
  { name: 'Port and Inventory Allocation', taskType: 'Inventory', description: 'Reserve the PON port and the ONT / CPE for the order.', queue: 'Tech Operations', slaHours: 24 },
];
const FWA_TASKS: TaskSpec[] = [
  { name: 'FWA Service Provisioning', taskType: 'Provisioning', description: 'Provision the 5G Home service and allocate the SIM.', queue: 'Fulfillment Team', slaHours: 24 },
  { name: 'Coverage and CPE Check', taskType: 'Inventory', description: 'Confirm coverage at the address and reserve the CPE.', queue: 'Tech Operations', slaHours: 24 },
];
const FWA_OUTDOOR_TASK: TaskSpec = { name: 'Outdoor Unit Installation Planning', taskType: 'Installation', description: 'Plan the outdoor unit installation (mounting and cabling).', queue: 'Field Operations', slaHours: 48 };
const UNKNOWN_TASKS: TaskSpec[] = [
  { name: 'Home Service Provisioning', taskType: 'Provisioning', description: 'Provision the home service for the order.', queue: 'Fulfillment Team', slaHours: 24 },
];
/** From the Ready For Service check (BRSD RFS_04, RFS_07, RFS_08). */
const KID_IN_USE_TASK: TaskSpec = { name: 'KID in Use Approval', taskType: 'Approval', description: 'The KID already carries a service: approve the replacement, then the old connection is disconnected and its inventory released.', queue: 'Fulfillment Team', slaHours: 24 };
const SPLITTER_TASK: TaskSpec = { name: 'Splitter Capacity Review', taskType: 'Network', description: 'The splitter serving the KID is full or not mapped: free or map a port. A ticket is raised in OWS for this task.', queue: 'Tech Operations', slaHours: 72 };

/** Tasks the Fulfilment persona may add by hand after submission (BRSD RFS_09); the queue is a default the persona can change. */
export const MANUAL_TASK_TYPES: { name: string; description: string; queue: TaskQueue; slaHours: number }[] = [
  { name: 'Other Operator Approval', description: 'Approval needed from another operator before the service can be installed.', queue: 'Fulfillment Team', slaHours: 48 },
  { name: 'IBC', description: 'In-building cabling work needed for the installation.', queue: 'Tech Operations', slaHours: 72 },
];

export const newOrderTaskId = (now: Date = new Date()): string => `OTASK-${now.getTime().toString().slice(-8)}${Math.floor(Math.random() * 90 + 10)}`;

const addHours = (iso: string, hours: number): string => new Date(new Date(iso).getTime() + hours * 3600_000).toISOString();

function build(orderId: string, spec: TaskSpec, source: OrderTaskSource, by: string | undefined, now: Date, parentTaskId?: string, department?: string): OrderTask {
  const createdAt = now.toISOString();
  return {
    taskId: newOrderTaskId(now),
    orderId,
    parentTaskId: parentTaskId ?? null,
    name: spec.name,
    taskType: spec.taskType,
    description: spec.description,
    queue: spec.queue,
    status: 'Open',
    source,
    slaHours: spec.slaHours,
    createdAt,
    createdBy: by,
    ...(department ? { createdByDepartment: department } : {}),
    dueAt: addHours(createdAt, spec.slaHours),
    escalationTo: ESCALATION[spec.queue],
  };
}

/**
 * The tasks a newly submitted Home order gets, by its connection type: Fibre, 5G Home Indoor or Outdoor, or - when the order does not say which - the generic provisioning task (unknown stays unknown). Added to them,
 * from the location's own data: a KID in use (the order carries the connection it replaces) and a full or unmapped splitter.
 */
export function autoTasksFor(order: RequestOrder, by: string | undefined, now: Date = new Date()): OrderTask[] {
  let specs: TaskSpec[];
  if (isFibreOrder(order)) specs = [...FIBRE_TASKS];
  else if (isFwaOrder(order)) specs = [...FWA_TASKS, ...(fwaTypeOf(order) === 'Outdoor' ? [FWA_OUTDOOR_TASK] : [])];
  else specs = [...UNKNOWN_TASKS];
  if (order.existingConnection) specs.push(KID_IN_USE_TASK);
  const splitter = unitOfKid(typeof order.kid === 'string' ? order.kid : undefined)?.unit.splitter;
  if (splitter) specs.push(SPLITTER_TASK);
  return specs.map((s, i) => build(order.orderId, s, 'Auto', by, new Date(now.getTime() + i)));
}

/** A task the Fulfilment persona adds by hand: a catalogue type or a free name, sent to the queue chosen. */
export function manualTask(orderId: string, input: { name: string; description?: string; queue: TaskQueue; slaHours?: number; taskType?: string; department?: string }, by: string | undefined, now: Date = new Date()): OrderTask {
  const known = MANUAL_TASK_TYPES.find((t) => t.name === input.name);
  return build(orderId, { name: input.name, taskType: input.taskType ?? (known ? known.name : 'Manual'), description: input.description ?? known?.description ?? '', queue: input.queue, slaHours: input.slaHours ?? known?.slaHours ?? 48 }, 'Manual', by, now, undefined, input.department);
}

/** A sub-task of a top-level task (never of a sub-task). Its order is the parent's. */
export function subTask(parent: OrderTask, input: { name: string; description?: string; queue: TaskQueue; slaHours?: number; department?: string }, by: string | undefined, now: Date = new Date()): OrderTask {
  if (parent.parentTaskId) throw new Error('A sub-task cannot have sub-tasks.');
  return build(parent.orderId, { name: input.name, taskType: 'Sub-task', description: input.description ?? '', queue: input.queue, slaHours: input.slaHours ?? 24 }, 'Manual', by, now, parent.taskId, input.department);
}

/** The sub-tasks of a task that are still open: closing the task closes them with it. */
export const openSubTasksOf = (task: OrderTask, all: readonly OrderTask[]): OrderTask[] => all.filter((t) => t.parentTaskId === task.taskId && t.status !== 'Closed');

/** What closing a task writes. The comment is required. */
export function closePatch(comment: string, by: string | undefined, now: Date = new Date()): Record<string, unknown> {
  return { status: 'Closed', closedAt: now.toISOString(), closedBy: by, closureComment: comment.trim() };
}

export type SlaState = 'On Track' | 'Due Soon' | 'Overdue' | 'Met' | 'Breached';

/** Where a task stands against its SLA: open ones are on track, due soon (a quarter of the SLA or less left) or overdue; closed ones met it or breached it. */
export function slaStateOf(task: Pick<OrderTask, 'status' | 'createdAt' | 'dueAt' | 'closedAt'>, now: Date = new Date()): SlaState {
  const due = new Date(task.dueAt).getTime();
  if (task.status === 'Closed') return task.closedAt && new Date(task.closedAt).getTime() > due ? 'Breached' : 'Met';
  const left = due - now.getTime();
  if (left < 0) return 'Overdue';
  const total = due - new Date(task.createdAt).getTime();
  return left <= total / 4 ? 'Due Soon' : 'On Track';
}

export const SLA_VARIANT: Record<SlaState, 'success' | 'info' | 'warning' | 'danger'> = { 'On Track': 'info', 'Due Soon': 'warning', Overdue: 'danger', Met: 'success', Breached: 'danger' };

/** The order's tasks as a tree: top-level tasks oldest first, each with its sub-tasks. */
export function taskTree(tasks: readonly OrderTask[], orderId: string): { task: OrderTask; subTasks: OrderTask[] }[] {
  const mine = tasks.filter((t) => t.orderId === orderId);
  const byAge = (a: OrderTask, b: OrderTask) => a.createdAt.localeCompare(b.createdAt) || a.taskId.localeCompare(b.taskId);
  return mine.filter((t) => !t.parentTaskId).sort(byAge).map((task) => ({ task, subTasks: mine.filter((t) => t.parentTaskId === task.taskId).sort(byAge) }));
}

/** How many of the order's tasks are still open and the soonest SLA among them - what Customer 360 shows the agent. */
export function taskSummary(tasks: readonly OrderTask[], orderId: string): { total: number; open: number; nextDueAt?: string; overdue: number } {
  const mine = tasks.filter((t) => t.orderId === orderId);
  const open = mine.filter((t) => t.status !== 'Closed');
  const nextDueAt = open.map((t) => t.dueAt).sort()[0];
  return { total: mine.length, open: open.length, nextDueAt, overdue: open.filter((t) => slaStateOf(t) === 'Overdue').length };
}

interface TaskOps {
  list: (kind: string) => Promise<Record<string, unknown>[]>;
  update: (kind: string, idField: string, id: string, patch: Record<string, unknown>) => Promise<unknown>;
}

/** An order that is completed, cancelled or rejected has nothing left to wait on: every task still open is closed, with the reason. Returns how many. */
export async function closeOpenOrderTasks(ops: TaskOps, orderId: string, reason: string, by: string | undefined, now: Date = new Date()): Promise<number> {
  const open = (await ops.list('order-tasks')).filter((t) => t.orderId === orderId && t.status !== 'Closed');
  for (const t of open) await ops.update('order-tasks', 'taskId', String(t.taskId), closePatch(reason, by, now));
  return open.length;
}

/** The Fulfilment roles (the ones that run installations: Fulfilment, Dispatcher, Supervisor) add, assign and close order tasks; every other role that can open the order only reads them. */
export const canManageOrderTasks = (personaId: string): boolean => canPerformFeature(personaId, 'fwa.appointment-booking', 'Edit');
