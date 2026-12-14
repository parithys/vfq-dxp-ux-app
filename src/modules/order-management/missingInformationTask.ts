import { newTaskId } from '../../lib/taskId';

// An order an approver returns as Missing Information becomes a task for the agent who submitted it (the order is assigned back to them): it shows in their Tasks list until they answer
// and resubmit, which closes it. The task is the work item; the order holds the request and the documents.

export const MISSING_INFORMATION_TASK = 'Missing Information';

/** Where the order's approval screen is (the agent answers the request there). */
export const orderDetailPath = (orderId: string): string => `/order-management/order-approval-detail-attachments-order-details-activities-a?id=${orderId}`;

interface TaskRow {
  taskId: string;
  taskType?: string;
  taskStatus?: string;
  relatedOrderId?: string;
}

/** The task for a returned order: assigned to the agent who submitted it, Open, flagged Priority (a customer is waiting on the answer). */
export function missingInformationTask(order: { orderId: string; createdBy?: string; customerId?: string; customerName?: string }, comment: string, requested: string, now: Date = new Date()): Record<string, unknown> {
  return {
    taskId: newTaskId(),
    taskName: `${order.customerName ?? order.customerId ?? 'Customer'} – Missing information for ${order.orderId}`,
    taskDescription: [comment, requested ? `Requested: ${requested}.` : ''].filter(Boolean).join(' '),
    taskType: MISSING_INFORMATION_TASK,
    taskStatus: 'Open',
    priorityFlag: true,
    assignedAgentId: order.createdBy ?? null,
    relatedOrderId: order.orderId,
    createdAt: now.toISOString(),
  };
}

/** The open Missing Information tasks of an order (there is one at a time, but a reload of the data must not leave a stray). */
export const openMissingInformationTasks = <T extends TaskRow>(tasks: readonly T[], orderId: string): T[] =>
  tasks.filter((t) => t.taskType === MISSING_INFORMATION_TASK && t.relatedOrderId === orderId && t.taskStatus !== 'Closed');
