import { useState } from 'react';
import { Badge, Button, CHECK, CHEVRON_DOWN, CHEVRON_RIGHT, COPY, DataTable, Icon, Input, PLUS, Select, Textarea, type Column } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../capabilities';
import { formatDateTime } from '../../lib/format';
import { badgeVariantFor } from '../../lib/statusTone';
import { logActivity } from '../../engines/activityEngine';
import { canManageOrderTasks, closePatch, MANUAL_TASK_TYPES, manualTask, openSubTasksOf, QUEUES, slaStateOf, SLA_VARIANT, subTask, taskTree, type OrderTask, type TaskQueue } from '../../engines/orderTasks';
import { notificationActions } from '../../stores/notificationSlice';
import { useAction, useAppSelector } from '../../stores/hooks';
import { getPersona } from '../../engines/configEngine';
import { currentAgentId } from '../../stores/currentAgent';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';

// The Tasks tab of an order: the backend tasks it waits on (created automatically when it was submitted, by its connection type) and the ones the Fulfilment persona added by hand - each with its queue, status, SLA and
// escalation contact, and sub-tasks one level down. The Fulfilment roles add tasks and sub-tasks, send them to the right queue and close them with a comment; everyone else with access to the order reads.

type Draft = { mode: 'task' } | { mode: 'sub'; parent: OrderTask };

export function OrderTasksPanel({ order }: { order: { orderId: string; customerId?: string; customerName?: string } }) {
  const tasks = (useEntityRecords('order-tasks') ?? []) as unknown as OrderTask[];
  const { createRecord, updateRecord } = useEntityOps();
  const pushToast = useAction(notificationActions.pushToast);
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const mayManage = canManageOrderTasks(personaId);
  const tree = taskTree(tasks, order.orderId);
  const all = tasks.filter((t) => t.orderId === order.orderId);
  const open = all.filter((t) => t.status !== 'Closed').length;

  const [draft, setDraft] = useState<Draft | null>(null);
  const [typeName, setTypeName] = useState(MANUAL_TASK_TYPES[0].name);
  const [subName, setSubName] = useState('');
  const [queue, setQueue] = useState<TaskQueue>(MANUAL_TASK_TYPES[0].queue);
  const [description, setDescription] = useState('');
  const [closing, setClosing] = useState<OrderTask | null>(null);
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);

  const ctx = { journey: 'Order Tasks', orderId: order.orderId, customerId: order.customerId, customerName: order.customerName };
  const openDraft = (d: Draft) => {
    setTypeName(MANUAL_TASK_TYPES[0].name);
    setQueue(d.mode === 'task' ? MANUAL_TASK_TYPES[0].queue : d.parent.queue);
    setSubName('');
    setDescription('');
    setDraft(d);
  };
  const name = draft?.mode === 'sub' ? subName.trim() : typeName;

  const save = async () => {
    if (!draft || !name || saving) return;
    setSaving(true);
    try {
      const by = currentAgentId();
      const department = getPersona(personaId)?.name;
      const task = draft.mode === 'sub' ? subTask(draft.parent, { name, description: description.trim(), queue, department }, by) : manualTask(order.orderId, { name, description: description.trim() || undefined, queue, department }, by);
      await createRecord('order-tasks', task as never);
      await logActivity({ ...ctx, trigger: 'workflow-event', name: draft.mode === 'sub' ? 'Order Sub-task Created' : 'Order Task Created', reason: `${task.name} created for ${order.orderId}${draft.mode === 'sub' ? ` under ${draft.parent.name}` : ''} in the ${task.queue} queue; the queue was notified by email.` });
      pushToast('success', draft.mode === 'sub' ? 'Sub-task created' : 'Task created', { detail: `${task.name} - ${task.queue}` });
      setDraft(null);
    } finally {
      setSaving(false);
    }
  };

  const close = async () => {
    if (!closing || !comment.trim() || saving) return;
    setSaving(true);
    try {
      // Completing a task completes its open sub-tasks with it, under the same comment.
      const subs = openSubTasksOf(closing, all);
      const patch = closePatch(comment, currentAgentId()) as never;
      for (const sub of subs) await updateRecord('order-tasks', 'taskId', sub.taskId, patch);
      await updateRecord('order-tasks', 'taskId', closing.taskId, patch);
      const withSubs = subs.length > 0 ? ` with its ${subs.length} open sub-task${subs.length === 1 ? '' : 's'}` : '';
      await logActivity({ ...ctx, trigger: 'workflow-event', name: 'Order Task Closed', reason: `${closing.name} on ${order.orderId} closed${withSubs}: ${comment.trim()} The Fulfillment Team was notified by email.` });
      pushToast('success', 'Task closed', { detail: closing.name });
      setClosing(null);
      setComment('');
    } finally {
      setSaving(false);
    }
  };

  // The tree read top to bottom: each task, then its sub-tasks (unless the task is collapsed). The table keeps this order, so no column sorts.
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) => setCollapsed((c) => { const n = new Set(c); if (!n.delete(id)) n.add(id); return n; });
  const rows = tree.flatMap(({ task, subTasks }) => [task, ...(collapsed.has(task.taskId) ? [] : subTasks)]);
  const subCount = (t: OrderTask) => all.filter((x) => x.parentTaskId === t.taskId).length;
  const hasSubTasks = (t: OrderTask) => subCount(t) > 0;
  const columns: Column<OrderTask>[] = [
    {
      key: 'name',
      header: 'Task',
      sortable: false,
      cellClassName: 'w-[44%]',
      render: (t) => {
        const sub = Boolean(t.parentTaskId);
        return (
          <div className={sub ? 'task-cell task-cell-sub' : 'task-cell'}>
            {/* A task with sub-tasks opens and closes them; a sub-task hangs from its parent by an elbow and a sub-task icon; a task without sub-tasks keeps the same gutter. */}
            {sub ? (
              <span className="task-elbow" aria-hidden="true" />
            ) : hasSubTasks(t) ? (
              <Button variant="ghost" size="icon-sm" aria-label={`${collapsed.has(t.taskId) ? 'Show' : 'Hide'} sub-tasks of ${t.name}`} aria-expanded={!collapsed.has(t.taskId)} onClick={() => toggle(t.taskId)}>
                <Icon path={collapsed.has(t.taskId) ? CHEVRON_RIGHT : CHEVRON_DOWN} className="size-4" />
              </Button>
            ) : (
              <span className="task-gutter" aria-hidden="true" />
            )}
            <div className="min-w-0">
              <div className="row gap-2">
                {sub && <Icon path={COPY} className="task-sub-icon" />}
                <span className="value-text font-bold">{t.name}</span>
                {subCount(t) > 0 && <span className="caption-muted">{subCount(t)} sub-task{subCount(t) === 1 ? '' : 's'}</span>}
              </div>
              {t.description && <p className="caption-secondary mt-1">{t.description}</p>}
              <p className="caption-muted mt-1">
                Queue: {t.queue} · {t.status === 'Closed' ? `Closed ${formatDateTime(t.closedAt)}` : `Due ${formatDateTime(t.dueAt)}`} · Escalates to {t.escalationTo}
              </p>
              {t.status === 'Closed' && t.closureComment && <p className="caption-secondary mt-1">Closed: {t.closureComment}</p>}
            </div>
          </div>
        );
      },
    },
    { key: 'status', header: 'Status', sortable: false, render: (t) => <Badge variant={badgeVariantFor(t.status)}>{t.status}</Badge> },
    // The department that added a manual task; an automatic one has none to show.
    { key: 'createdByDepartment', header: 'Added By', sortable: false, render: (t) => (t.source === 'Manual' && t.createdByDepartment ? <span>{t.createdByDepartment}</span> : null) },
    { key: 'sla', header: 'SLA', sortable: false, render: (t) => <Badge variant={SLA_VARIANT[slaStateOf(t)]}>{slaStateOf(t)}</Badge> },
    {
      key: 'actions',
      header: 'Actions',
      sortable: false,
      cellClassName: 'w-[22%]',
      render: (t) => {
        if (!mayManage || t.status === 'Closed') return null;
        return (
          <div className="wrap-loose gap-2">
            {!t.parentTaskId && <Button variant="secondary" size="sm" aria-label={`Add sub-task to ${t.name}`} onClick={() => openDraft({ mode: 'sub', parent: t })}><Icon path={PLUS} className="size-4" />Add Sub-Task</Button>}
            <Button variant="secondary" size="sm" onClick={() => { setComment(''); setClosing(t); }}><Icon path={CHECK} className="size-4" />Mark as Completed</Button>
          </div>
        );
      },
    },
  ];

  return (
    <section className="card p-5" aria-label="Order tasks">
      <div className="row-between mb-4 divider-bottom pb-3">
        <div className="row gap-3">
          <h3 className="title title-md font-semibold">Order Tasks</h3>
          <span className="caption-muted">{all.length === 0 ? 'None' : `${open} open of ${all.length}`}</span>
        </div>
        {mayManage && <Button size="sm" onClick={() => openDraft({ mode: 'task' })}>Add Task</Button>}
      </div>
      {tree.length === 0 ? (
        <p className="muted-body">This order has no tasks.</p>
      ) : (
        <DataTable<OrderTask> fixedLayout variant="plain" pageSize={Infinity} columns={columns} rows={rows} rowKey={(t) => t.taskId} />
      )}

      <Drawer open={Boolean(draft)} onClose={() => setDraft(null)} title={draft?.mode === 'sub' ? `Add Sub-Task - ${draft.parent.name}` : `Add Task - ${order.orderId}`}
        footer={<div className="actions-end"><Button variant="secondary" onClick={() => setDraft(null)}>Cancel</Button><Button onClick={() => void save()} disabled={!name || saving}>{draft?.mode === 'sub' ? 'Create Sub-Task' : 'Create Task'}</Button></div>}
      >
        <div className="stack gap-3">
          <p className="caption-secondary">Created after submission and sent to the queue chosen, which is told by email. It has its own SLA and escalation contact.</p>
          {draft?.mode === 'sub' ? (
            <Input label="Task Name" value={subName} onChange={(e) => setSubName(e.target.value)} />
          ) : (
            <Select
              label="Task"
              value={typeName}
              onChange={(e) => {
                setTypeName(e.target.value);
                setQueue(MANUAL_TASK_TYPES.find((t) => t.name === e.target.value)?.queue ?? queue);
              }}
              options={MANUAL_TASK_TYPES.map((t) => ({ value: t.name, label: t.name }))}
            />
          )}
          <Select label="Assign To" value={queue} onChange={(e) => setQueue(e.target.value as TaskQueue)} options={QUEUES.map((q) => ({ value: q, label: q }))} />
          <Textarea label="Description (Optional)" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
      </Drawer>

      <Drawer open={Boolean(closing)} onClose={() => setClosing(null)} title={`Mark as Completed - ${closing?.name ?? ''}`}
        footer={<div className="actions-end"><Button variant="secondary" onClick={() => setClosing(null)}>Cancel</Button><Button onClick={() => void close()} disabled={!comment.trim() || saving}>Mark as Completed</Button></div>}
      >
        <p className="caption-secondary mb-3">Record what was done. The Fulfillment Team is told by email when the task is closed.</p>
        {closing && openSubTasksOf(closing, all).length > 0 && (
          <p className="caption-secondary mb-3">Its {openSubTasksOf(closing, all).length} open sub-task{openSubTasksOf(closing, all).length === 1 ? ' is' : 's are'} marked as completed too.</p>
        )}
        <Textarea label="Closing Comment" value={comment} onChange={(e) => setComment(e.target.value)} />
      </Drawer>
    </section>
  );
}
