import { useMemo, useState } from 'react';
import { Badge, EmptyState, OptionToggle } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { useEntityRecords } from '../../../services/entityHooks';
import { currentStepId, preSubmissionLog, workflowLog, type IntegrationRecord, type RecordTicket, type StepStatus } from '../ticketRecordsModel';
import { stripCountryCode } from '../../../components/domain/msisdnPickerModel';

interface Props {
  ticket: RecordTicket;
  messages: IntegrationRecord[];
  /** Marks the stage the ticket is at (the Ticket Lifecycle card); the Workflow Log lists the steps as they are. */
  showCurrent?: boolean;
}

const STATUS_BADGE = { Completed: 'success', Failed: 'danger', Retrying: 'warning', Pending: 'filled-neutral' } as const;
const LAYER_BADGE = { Process: 'tag-primary', Routing: 'tag-violet', 'SLA Timer': 'tag-amber', Integration: 'tag-blue' } as const;
type Filter = 'all' | 'issues';
const FILTERS: { key: Filter; label: string }[] = [{ key: 'all', label: 'All Steps' }, { key: 'issues', label: 'Issues Only' }];
const ISSUE: ReadonlySet<StepStatus> = new Set(['Failed', 'Retrying', 'Pending']);

// The technical run of the ticket, step by step: the process events and user tasks, the routing rule it took, its SLA timers, and every OSS/BSS call made
// for it (the integration log, osb-notifications). Each step opens to the values it ran with and, for a failed call, the error.
export function TicketWorkflowTab({ ticket, messages, showCurrent = false }: Props) {
  const agents = useEntityRecords<{ userId: string; firstName: string; lastName: string }>('users-agents');
  // oxlint-disable-next-line react/purity -- whether an SLA deadline has passed is a wall-clock question, re-asked on every render
  const steps = useMemo(() => {
    if (!ticket.createdAt) return preSubmissionLog(ticket); // a ticket still being created: every step is to come
    const byId = new Map((agents ?? []).map((a) => [a.userId.toLowerCase(), `${a.firstName} ${a.lastName}`]));
    return workflowLog(ticket, messages, Date.now(), (id) => byId.get(id.toLowerCase()) ?? id);
  }, [ticket, messages, agents]);
  const [filter, setFilter] = useState<Filter>('all');
  const counts = useMemo(() => {
    const c: Record<StepStatus, number> = { Completed: 0, Failed: 0, Retrying: 0, Pending: 0 };
    for (const s of steps) c[s.status]++;
    return c;
  }, [steps]);
  const current = showCurrent ? currentStepId(steps) : undefined;
  const shown = filter === 'issues' ? steps.filter((s) => ISSUE.has(s.status)) : steps;

  if (steps.length === 0) return <EmptyState compact message="No workflow steps recorded yet." />;
  return (
    <div className="stack">
      <div className="row-between flex-wrap gap-3">
        <ul className="cluster" aria-label="Steps by status">
          {(Object.keys(counts) as StepStatus[]).map((k) => (
            <li key={k}><Badge variant={STATUS_BADGE[k]}>{counts[k]} {k}</Badge></li>
          ))}
        </ul>
        <OptionToggle label="Steps Shown" items={FILTERS} active={filter} onChange={setFilter} />
      </div>
      {shown.length === 0 ? (
        <EmptyState compact message="No failed, retrying or pending steps." />
      ) : (
        <ol className="flex flex-col gap-2" aria-label="Workflow steps">
          {shown.map((s) => (
            <li key={s.id} aria-current={s.id === current ? 'step' : undefined}>
              <details className="workflow-step" data-status={s.status} data-current={s.id === current || undefined}>
                <summary className="workflow-step-head">
                  <span className="workflow-step-no" aria-hidden="true">{steps.indexOf(s) + 1}</span>
                  <span className="timeline-body">
                    <span className="body-text font-semibold">{s.name}</span>
                    <span className="caption-secondary">{s.system}</span>
                  </span>
                  <span className="workflow-step-tags">
                    {s.id === current && <Badge variant="info">Current Stage</Badge>}
                    <Badge variant={LAYER_BADGE[s.layer]}>{s.layer}</Badge>
                    <Badge variant={STATUS_BADGE[s.status]}>{s.status}</Badge>
                  </span>
                  {s.at ? <time className="caption-secondary whitespace-nowrap" dateTime={s.at}>{formatDateTime(s.at)}</time> : <span className="caption-secondary">Not Yet</span>}
                </summary>
                <div className="workflow-step-detail">
                  {s.error && (
                    <p className="notice-danger" role="note">
                      <strong>{s.error.code}</strong> {s.error.message}
                    </p>
                  )}
                  <dl className="payload-list" aria-label="Payload">
                    {Object.entries(s.detail).map(([key, value]) => (
                      <div key={key} className="payload-row">
                        <dt>{key}</dt>
                        <dd>{value === null || value === '' ? '—' : stripCountryCode(String(value))}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </details>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
