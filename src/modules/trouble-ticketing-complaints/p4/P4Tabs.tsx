import { useState, type ReactNode } from 'react';
import { Badge, Button, Input, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { badgeVariantFor } from '../../../lib/statusTone';
import { formatSpan, type AuditRecord, type Ticket } from '../screens/ticketDetailModel';
import type { TicketDetailRules } from './ticketDetailRules';
import { isOpenIncident } from './itsmModel';
import { escalationState, manualEscalation, type PauseUnit } from './escalationScheduleModel';
import { categoriesFor, EMPTY_RESOLUTION, issuesFor, subcategoriesFor, validateResolutionForm, withChange, type ResolutionForm } from './resolutionFeedbackModel';
import { slaCycles, slaStrip, teamSegments, timeByTeam, totalTeamTime } from './slaTeamTimeModel';
import type { useP4Actions } from './useP4Actions';

type Actions = ReturnType<typeof useP4Actions>;
const opts = (xs: readonly string[]) => xs.map((x) => ({ value: x, label: x }));

function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="detail-list">
      {rows.map(([label, value]) => (
        <div key={label} className="detail-row">
          <dt className="detail-row-label">{label}</dt>
          <dd className="detail-row-value">{value ?? '-'}</dd>
        </div>
      ))}
    </dl>
  );
}

const SOLVED = new Set(['Solved', 'Completed', 'Closed']);
const DONE = new Set(['Solved', 'Completed', 'Closed', 'Cancelled']);

/** ITSM: create, refresh, update and reopen the (simulated) incident. A resolved incident hands the ticket to Back Office. */
export function TicketItsmTab({ ticket, rules, canAct, actions }: { ticket: Ticket; rules: TicketDetailRules; canAct: boolean; actions: Actions }) {
  const incidents = ticket.itsmIncidents ?? [];
  const open = incidents.some(isOpenIncident);
  const [form, setForm] = useState({ team: '', priority: '', comments: '' });
  const [note, setNote] = useState<Record<string, string>>({});
  const blocked = !canAct || DONE.has(ticket.status);
  return (
    <div className="stack">
      <p className="caption-muted">Simulated ITSM: nothing leaves the browser. One incident can be open at a time; when ITSM resolves it, the ticket goes to {rules.itsm.backOfficeTeam}.</p>
      {incidents.length === 0 && <p className="body-text">No incident has been raised for this ticket.</p>}
      {incidents.map((i) => (
        <div key={i.incidentId} className="stack">
          <div className="row-between">
            <h3 className="title title-md">{i.incidentId}</h3>
            <Badge variant={badgeVariantFor(i.status)}>{i.status}</Badge>
          </div>
          <Rows rows={[['Team', i.team], ['Priority', i.priority], ['Created', `${formatDateTime(i.createdAt)} by ${i.createdBy}`], ['Last Updated', formatDateTime(i.updatedAt)], ['Resolved', i.resolvedAt ? formatDateTime(i.resolvedAt) : '-']]} />
          <div className="stack">
            {i.history.map((h, n) => (
              <p key={n} className="caption-muted">{formatDateTime(h.at)} - {h.note}</p>
            ))}
          </div>
          {!blocked && (
            <div className="stack">
              {isOpenIncident(i) && (
                <>
                  <Textarea label="Add Comment" value={note[i.incidentId] ?? ''} onChange={(e) => setNote({ ...note, [i.incidentId]: e.target.value })} />
                  <div className="actions-end">
                    <Button variant="secondary" onClick={() => void actions.refreshItsm(i.incidentId)}>Refresh from ITSM</Button>
                    <Button
                      onClick={async () => {
                        if (await actions.updateItsm(i.incidentId, { comment: note[i.incidentId] })) setNote({ ...note, [i.incidentId]: '' });
                      }}
                    >
                      Update Incident
                    </Button>
                  </div>
                </>
              )}
              {!isOpenIncident(i) && (
                <>
                  <Textarea label="Reason to Reopen" value={note[i.incidentId] ?? ''} onChange={(e) => setNote({ ...note, [i.incidentId]: e.target.value })} />
                  <div className="actions-end">
                    <Button variant="secondary" onClick={() => void actions.reopenItsm(i.incidentId, note[i.incidentId] ?? '')}>Reopen Incident</Button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      ))}
      {!blocked && !open && (
        <div className="stack">
          <h3 className="title title-md">Create Incident</h3>
          <Select label="Team" required value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} placeholder="Select team" options={opts(rules.itsm.teams)} />
          <Select label="Priority" required value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} placeholder="Select priority" options={opts(rules.itsm.priorities)} />
          <Textarea label="Comments" required value={form.comments} onChange={(e) => setForm({ ...form, comments: e.target.value })} />
          <div className="actions-end">
            <Button
              onClick={async () => {
                if (await actions.createItsm(form)) setForm({ team: '', priority: '', comments: '' });
              }}
            >
              Create Incident
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Escalation: the history, the level the SLA position has reached, and a pause of the automatic sequence. */
export function TicketEscalationTab({ ticket, rules, now, canAct, actions }: { ticket: Ticket; rules: TicketDetailRules; now: Date; canAct: boolean; actions: Actions }) {
  const st = escalationState(ticket, now, rules);
  const [amount, setAmount] = useState('4');
  const [unit, setUnit] = useState<PauseUnit>('Hours');
  const [reason, setReason] = useState('');
  const history = ticket.escalations ?? [];
  return (
    <div className="stack">
      <Rows
        rows={[
          ['Automatic Escalation', st.stopped === 'manual' ? 'Stopped: escalated manually' : st.stopped === 'closed' ? 'Stopped: ticket is closed' : st.paused ? `Paused until ${formatDateTime(st.paused.until)}` : 'Running'],
          ['Level Reached', st.reachedLevel ? `Level ${st.reachedLevel}` : 'None yet'],
          ['SLA Used', st.percent === undefined ? '-' : `${Math.round(st.percent)}%`],
          ['Next Level', st.next ? `Level ${st.next.level} (${st.next.team}) at ${formatDateTime(st.next.dueAt)}` : '-'],
        ]}
      />
      {canAct && !st.stopped && (
        <div className="stack">
          <h3 className="title title-md">{st.paused ? 'Resume' : 'Pause Automatic Escalation'}</h3>
          {st.paused ? (
            <div className="actions-end">
              <Button variant="secondary" onClick={() => void actions.resumeEscalation()}>Resume Escalation</Button>
            </div>
          ) : (
            <>
              <Input label="Duration" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
              <Select label="Unit" value={unit} onChange={(e) => setUnit(e.target.value as PauseUnit)} options={opts(['Hours', 'Days'])} />
              <Textarea label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
              <div className="actions-end">
                <Button variant="secondary" onClick={() => void actions.pauseEscalation({ amount: Number(amount), unit, reason })}>Pause Escalation</Button>
              </div>
            </>
          )}
        </div>
      )}
      <h3 className="title title-md">Escalation History</h3>
      {history.length === 0 && <p className="body-text">The ticket has not been escalated.</p>}
      {history.map((e, i) => (
        <p key={i} className="body-text">
          {formatDateTime(e.escalatedAt)} - {e.escalatedBy}{manualEscalation({ escalations: [e] }) ? ' (manual)' : ' (automatic)'}{e.reason ? ` - ${e.reason}` : ''}
        </p>
      ))}
      {(ticket.escalationPauses ?? []).map((p, i) => (
        <p key={`p${i}`} className="caption-muted">Paused {p.amount} {p.unit.toLowerCase()} from {formatDateTime(p.startedAt)} by {p.by}{p.reason ? ` - ${p.reason}` : ''}</p>
      ))}
    </div>
  );
}

/** Resolution & Feedback: the dependent lists, saved with the ticket, and the survey the resolution triggers. */
export function TicketResolutionTab({ ticket, rules, issues, customer, canAct, actions }: { ticket: Ticket; rules: TicketDetailRules; issues: readonly string[]; customer: unknown; canAct: boolean; actions: Actions }) {
  const [form, setForm] = useState<ResolutionForm>(ticket.resolutionDetails ?? { ...EMPTY_RESOLUTION, actualIssue: ticket.actualIssue && issues.includes(ticket.actualIssue) ? ticket.actualIssue : '' });
  const [attempted, setAttempted] = useState(false);
  const [score, setScore] = useState('');
  const scoped = issuesFor(ticket.queue, issues, rules);
  const errors = attempted ? validateResolutionForm(form, rules, scoped) : {};
  const edit = canAct && !DONE.has(ticket.status);
  void customer;
  const s = ticket.survey;
  return (
    <div className="stack">
      <Select label="Actual Issue" required disabled={!edit} value={form.actualIssue} onChange={(e) => setForm(withChange(form, 'actualIssue', e.target.value, rules))} placeholder="Select issue" options={opts(scoped)} error={errors.actualIssue} />
      <Textarea label="Root Cause" required disabled={!edit} value={form.rootCause} onChange={(e) => setForm(withChange(form, 'rootCause', e.target.value, rules))} error={errors.rootCause} />
      <Select label="Resolution Category" required disabled={!edit || !form.actualIssue} value={form.category} onChange={(e) => setForm(withChange(form, 'category', e.target.value, rules))} placeholder="Select category" options={opts(categoriesFor(form.actualIssue, rules))} error={errors.category} />
      <Select label="Resolution Subcategory" required disabled={!edit || !form.category} value={form.subcategory} onChange={(e) => setForm(withChange(form, 'subcategory', e.target.value, rules))} placeholder="Select subcategory" options={opts(subcategoriesFor(form.category, rules))} error={errors.subcategory} />
      <Textarea label="Customer Comments" disabled={!edit} value={form.customerComments} onChange={(e) => setForm(withChange(form, 'customerComments', e.target.value, rules))} />
      {edit && (
        <div className="actions-end">
          <Button
            onClick={async () => {
              setAttempted(true);
              await actions.saveResolution(form, scoped);
            }}
          >
            Save Resolution Details
          </Button>
        </div>
      )}
      <h3 className="title title-md">Customer Survey</h3>
      {!SOLVED.has(ticket.status) && <p className="body-text">A survey is triggered once the ticket is resolved.</p>}
      {SOLVED.has(ticket.status) && !s && canAct && (
        <div className="actions-end">
          <Button variant="secondary" onClick={() => void actions.triggerSurvey()}>Trigger Survey</Button>
        </div>
      )}
      {s && (
        <>
          <Rows rows={[['Status', s.status], ['Triggered', formatDateTime(s.triggeredAt)], ['Skipped Because', s.reason ?? '-'], ['Score', s.score === undefined ? '-' : `${s.score} / 10`]]} />
          {s.status === 'Sent' && canAct && (
            <div className="stack">
              <Input label="Simulated Customer Score (0-10)" type="number" min={0} max={10} value={score} onChange={(e) => setScore(e.target.value)} />
              <div className="actions-end">
                <Button variant="secondary" onClick={() => void actions.answerSurvey(Number(score))}>Record Response</Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** SLA & Team Time: the SLA strip, the SLA cycles (a reopen starts a new one) and the time each team held the ticket. */
export function TicketSlaTab({ ticket, rules, now, auditRecords }: { ticket: Ticket; rules: TicketDetailRules; now: Date; auditRecords: AuditRecord[] }) {
  const strip = slaStrip(ticket, now, rules);
  const cycles = slaCycles(ticket, auditRecords);
  const segs = teamSegments(ticket, auditRecords, now);
  return (
    <div className="stack">
      <Rows
        rows={[
          ['SLA Duration', strip.durationHours !== undefined ? `${strip.durationHours}h` : '-'],
          ['Target Due', strip.dueAt ? formatDateTime(strip.dueAt) : '-'],
          ['Elapsed', strip.elapsedMs !== undefined ? formatSpan(strip.elapsedMs) : '-'],
          [strip.breached ? 'Overdue By' : 'Remaining', strip.breached && strip.overdueMs !== undefined ? formatSpan(strip.overdueMs) : strip.remainingMs !== undefined && strip.remainingMs >= 0 ? formatSpan(strip.remainingMs) : '-'],
          ['RAG', strip.rag],
          ['Breached', strip.breached ? 'Yes' : 'No'],
          ['SLA Clock', 'Running (no approved rule pauses it)'],
          ['Reopen Cycles', String(ticket.reopenCount ?? 0)],
        ]}
      />
      <h3 className="title title-md">SLA Cycles</h3>
      {cycles.map((c) => (
        <p key={c.cycle} className="body-text">Cycle {c.cycle} ({c.start}): {formatDateTime(c.from)} to {c.to ? formatDateTime(c.to) : 'open'}</p>
      ))}
      <h3 className="title title-md">Time by Team</h3>
      {segs.map((g, i) => (
        <p key={i} className="body-text">{g.team}: {formatSpan(g.durationMs)} ({formatDateTime(g.from)} to {g.to ? formatDateTime(g.to) : 'now'}) - {g.how}</p>
      ))}
      <Rows rows={[...timeByTeam(segs).map((x): [string, ReactNode] => [`Total in ${x.team}`, formatSpan(x.durationMs)]), ['Total', formatSpan(totalTeamTime(segs))]]} />
    </div>
  );
}
