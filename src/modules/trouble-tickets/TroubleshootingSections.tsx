import { useId, type ReactNode } from 'react';
import {
  ALERT,
  BAN,
  Badge,
  Button,
  Card,
  CHECK,
  ChoiceCards,
  DataTable,
  Icon,
  INFO,
  Input,
  PERSON,
  REFRESH,
  Textarea,
  X_CIRCLE,
  type BadgeVariant,
  type ChoiceCard,
} from '@vfq-it-stack/dxp-ui';
import { SYNTHETIC_CLASS } from '../../data/synthetic/syntheticMarker';
import { PRESENT_LABEL } from '../../engines/presentMsisdn';
import { sameNumber } from '../../workspace/support/createTicketModel';
import { serviceTypeLabel } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { formatDateTime } from '../../lib/format';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { checksPending, isLegacyAnswer, joinParts, splitParts, JOURNEY_OUTCOMES } from './troubleshootingEngine';
import type {
  ActionRecord,
  ActionStatus,
  DecisionOutcome,
  DiagnosticResult,
  DiagnosticRun,
  DiagnosticStatus,
  GuidedAction,
  JourneyOutcome,
  ProbingQuestion,
} from './troubleshootingTypes';

const STATUS_BADGE: Record<DiagnosticStatus, BadgeVariant> = {
  Checking: 'filled-neutral',
  Pass: 'success',
  Fail: 'danger',
  Unavailable: 'warning',
  'Not Applicable': 'filled-neutral',
};

function SectionTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="row-between">
      <h2 className="title title-sm">{title}</h2>
      {children}
    </div>
  );
}

/** Service (MSISDN) Selection: the line the troubleshooting is about, and the Query Service Type, as the cards the query flow uses. The System Checks run once a line is chosen. A customer with no mobile line has nothing to choose. */
export function ServiceSelectionPanel({
  msisdn,
  msisdns,
  atCounter,
  serviceType,
  serviceTypes,
  onMsisdn,
  onServiceType,
}: {
  msisdn: string | undefined;
  msisdns: string[];
  /** The line the customer is at the counter with, when it is known. */
  atCounter?: string;
  serviceType: string | undefined;
  serviceTypes: string[];
  onMsisdn: (msisdn: string | undefined) => void;
  onServiceType: (serviceType: string | undefined) => void;
}) {
  return (
    <Card className="p-5">
      <SectionTitle title="Service (MSISDN) Selection" />
      <p className="caption-muted mt-1">
        {msisdns.length === 0 ? 'This customer has no mobile line in service; the checks run for the account.' : 'Choose the line the issue is about. The system checks run for it.'}
      </p>
      {(msisdns.length > 0 || serviceTypes.length > 0) && (
        <div className="service-pick mt-3">
          {msisdns.length > 0 && (
            <div className="service-pick-group" role="radiogroup" aria-label="Selected MSISDN">
              <span className="service-pick-label">MSISDN</span>
              <div className="service-pick-options">
              {msisdns.map((m) => {
                const selected = sameNumber(m, msisdn ?? '');
                return (
                  <button key={m} type="button" role="radio" aria-checked={selected} onClick={() => onMsisdn(selected ? undefined : m)} className={selected ? 'service-pill service-pill-selected' : 'service-pill'}>
                    {selected && <Icon path={CHECK} className="icon-xs" />}
                    <span>{toLocalMsisdn(m)}</span>
                    {atCounter && sameNumber(m, atCounter) && <span className={`badge badge-tag-blue ${SYNTHETIC_CLASS}`}>{PRESENT_LABEL.qnomy}</span>}
                  </button>
                );
              })}
              </div>
            </div>
          )}
          {serviceTypes.length > 0 && (
            <div className="service-pick-group" role="radiogroup" aria-label="Query Service Type">
              <span className="service-pick-label">Service Type</span>
              <div className="service-pick-options">
              {serviceTypes.map((t) => {
                const selected = serviceType === t;
                return (
                  <button key={t} type="button" role="radio" aria-checked={selected} onClick={() => onServiceType(selected ? undefined : t)} className={selected ? 'service-pill service-pill-selected' : 'service-pill'}>
                    {selected && <Icon path={CHECK} className="icon-xs" />}
                    <span>{serviceTypeLabel(t)}</span>
                  </button>
                );
              })}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

/** System Checks: what the system found, read-only. The agent can rerun them, never change a result. */
export function SystemChecksPanel({
  run,
  running,
  onRerun,
  manual,
  onManual,
}: {
  run: DiagnosticRun;
  running: boolean;
  onRerun: () => void;
  manual: Record<string, string>;
  onManual: (index: number, value: string) => void;
}) {
  const unavailable = run.results.map((r, i) => ({ r, i })).filter(({ r }) => r.status === 'Unavailable');
  if (checksPending(run) && !running) {
    return (
      <Card className="p-5">
        <SectionTitle title="System Checks" />
        <p className="caption-muted mt-2">Select a service above to run the system checks for it.</p>
      </Card>
    );
  }
  return (
    <Card className="p-5">
      <SectionTitle title="System Checks">
        <Button variant="secondary" size="sm" onClick={onRerun} disabled={running || run.results.length === 0}>
          <Icon path={REFRESH} className="icon-xs" />
          {running ? 'Checking…' : 'Rerun Checks'}
        </Button>
      </SectionTitle>
      {run.results.length === 0 ? (
        <p className="caption-muted mt-2">This guide has no system checks in the source.</p>
      ) : (
        <>
          <p className="caption-muted mt-1" aria-live="polite">
            {running ? 'Running simulated checks…' : `${run.results.length} checks · simulated results · last checked ${formatDateTime(run.ranAt)}`}
          </p>
          <div className="mt-3">
            <DataTable<DiagnosticResult & { i: number }>
              dense
              variant="plain"
              rows={run.results.map((r, i) => ({ ...r, i }))}
              rowKey={(r) => String(r.i)}
              columns={[
                { key: 'check', header: 'System Check', render: (r) => r.check },
                { key: 'result', header: 'Result', render: (r) => <span className="caption-secondary">{running ? '—' : r.result}</span> },
                {
                  key: 'status',
                  header: 'Status',
                  render: (r) => {
                    const status: DiagnosticStatus = running ? 'Checking' : r.status;
                    return <Badge variant={STATUS_BADGE[status]}>{status}</Badge>;
                  },
                },
              ]}
            />
          </div>
          {!running && unavailable.length > 0 && (
            <div className="stack mt-4">
              <p className="caption-strong">Manual Verification</p>
              <p className="caption-muted">
                {run.fixtureBacked ? 'Some checks had no local result.' : 'No local diagnostic results exist for this guide yet.'} Verify each one yourself;
                what you record is kept separately from the system results.
              </p>
              {unavailable.map(({ r, i }) => (
                <Input key={i} label={r.check} value={manual[String(i)] ?? ''} onChange={(e) => onManual(i, e.target.value)} helperText={r.fallback} />
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

const cards = (options: string[]): ChoiceCard[] =>
  options.map((o) => ({ key: o, label: o, icon: /^not (sure|tested)$/i.test(o) ? INFO : PERSON, tone: 'neutral' as const }));

function ClearButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="link" className="link" onClick={onClick} aria-label={label}>
      Clear
    </Button>
  );
}

/** Customer Probing: the answer options a reviewed guide gives, as cards; free text where the source asks for an exact detail. */
export function ProbingPanel({
  questions,
  answers,
  onAnswer,
}: {
  questions: ProbingQuestion[];
  answers: Record<string, string>;
  onAnswer: (index: number, value: string) => void;
}) {
  return (
    <Card className="p-5">
      <SectionTitle title="Customer Probing" />
      {questions.length === 0 && <p className="caption-muted mt-2">This guide has no probing questions in the source.</p>}
      <div className="stack mt-3 gap-6">
        {questions.map((q, i) => {
          const answer = answers[String(i)];
          return (
            <div key={i} className="stack pb-6 divider-bottom choice-compact choice-text">
              <div className="row-between">
                <span className="caption-strong">{q.text}</span>
                {answer ? (
                  <ClearButton label={`Clear answer to ${q.text}`} onClick={() => onAnswer(i, '')} />
                ) : (
                  <span className="caption-muted">Not Answered</span>
                )}
              </div>
              {q.details.length > 0 && <SourceDetails details={q.details} />}
              {q.parts ? (
                q.parts.map((p, pi) => {
                  const values = splitParts(q, answer);
                  return (
                    <ChoiceCards
                      key={p.label}
                      legend={p.label}
                      name={`${q.text} - ${p.label}`}
                      items={cards(p.options)}
                      value={values[pi] || undefined}
                      onChange={(v) =>
                        onAnswer(
                          i,
                          joinParts(
                            q,
                            values.map((x, xi) => (xi === pi ? v : x)),
                          ),
                        )
                      }
                    />
                  );
                })
              ) : q.options ? (
                <ChoiceCards
                  legend="Customer's answer"
                  name={q.text}
                  items={cards(q.options)}
                  value={q.options.includes(answer ?? '') ? answer : undefined}
                  onChange={(v) => onAnswer(i, v)}
                />
              ) : (
                <Input aria-label={q.text} placeholder="Record the customer's response" value={answer ?? ''} onChange={(e) => onAnswer(i, e.target.value)} />
              )}
              {isLegacyAnswer(q, answer) && <p className="caption-muted">Previously recorded: {answer}</p>}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function SourceDetails({ details }: { details: string[] }) {
  return (
    <ul className="bullet-list caption-secondary">
      {details.map((d, i) => (
        <li key={i}>{d}</li>
      ))}
    </ul>
  );
}

const ACTION_CARDS: ChoiceCard<ActionStatus>[] = [
  { key: 'Completed', label: 'Completed', icon: CHECK, tone: 'success' },
  { key: 'Not Applicable', label: 'Not Applicable', icon: BAN, tone: 'neutral' },
  { key: 'Unable to Complete', label: 'Unable to Complete', icon: ALERT, tone: 'warn' },
];

/** Guided Actions: each step with its source instructions and a Completed / Not Applicable / Unable to Complete card. */
export function GuidedActionsPanel({
  steps,
  actions,
  focus,
  redirects,
  onAction,
  onRedirect,
}: {
  steps: GuidedAction[];
  actions: Record<string, ActionRecord>;
  focus: Map<number, string>;
  redirects: Extract<DecisionOutcome, { kind: 'redirect' }>[];
  onAction: (index: number, value: ActionRecord | undefined) => void;
  onRedirect: (ticketType: string) => void;
}) {
  return (
    <Card className="p-5">
      <SectionTitle title="Guided Actions" />
      <p className="caption-muted mt-1">Mark each action once you have done it, or why not. Skip what does not apply.</p>
      {redirects.map((r) => (
        <div key={r.ticketType} role="status" className="notice-info row-between mt-3 p-3">
          <span className="body-text">{r.text}</span>
          <Button variant="secondary" size="sm" onClick={() => onRedirect(r.ticketType)}>
            Open {r.ticketType} Guides
          </Button>
        </div>
      ))}
      {steps.length === 0 && (
        <p className="caption-muted mt-2">This guide has no troubleshooting steps in the source. Follow the source text shown alongside.</p>
      )}
      <div className="stack mt-3 gap-6">
        {steps.map((s, i) => {
          const a = actions[String(i)];
          const hint = focus.get(i);
          return (
            <div key={i} className="stack pb-6 divider-bottom choice-compact choice-text choice-no-legend">
              <div className="row-between">
                <span className="caption-strong">
                  {i + 1}. {s.text}
                </span>
                {a ? <ClearButton label={`Clear action ${s.text}`} onClick={() => onAction(i, undefined)} /> : <span className="caption-muted">Pending</span>}
              </div>
              {hint && (
                <p className="row-start caption-secondary">
                  <Badge variant="info">Relevant</Badge> {hint}
                </p>
              )}
              {s.details.length > 0 && <SourceDetails details={s.details} />}
              <ChoiceCards
                legend="Outcome"
                name={`Outcome of action ${i + 1}`}
                items={ACTION_CARDS}
                value={a?.status}
                onChange={(status) => onAction(i, { status, reason: status === 'Unable to Complete' ? a?.reason : undefined })}
              />
              {a?.status === 'Unable to Complete' && (
                <Input
                  label="Why could it not be completed?"
                  required
                  value={a.reason ?? ''}
                  error={a.reason?.trim() ? undefined : 'Give the reason to record this action.'}
                  onChange={(e) => onAction(i, { status: a.status, reason: e.target.value })}
                />
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

const OUTCOME_CARDS: ChoiceCard<JourneyOutcome>[] = [
  { key: 'Resolved', label: 'Resolved', icon: CHECK, tone: 'success' },
  { key: 'Not Resolved', label: 'Not Resolved', icon: X_CIRCLE, tone: 'danger' },
  { key: 'Unable to Complete Troubleshooting', label: 'Unable to Complete', icon: ALERT, tone: 'warn' },
  { key: 'Escalation Required', label: 'Escalation Required', icon: INFO, tone: 'neutral' },
];

/** Resolution validation: the agent says how the guide ended. Resolved records the resolution; anything else leads to a ticket. */
export function OutcomePanel({
  outcome,
  resolutionNotes,
  onOutcome,
  onNotes,
}: {
  outcome: JourneyOutcome | undefined;
  resolutionNotes: string;
  onOutcome: (o: JourneyOutcome) => void;
  onNotes: (v: string) => void;
}) {
  const notesId = useId();
  return (
    <Card className="p-5">
      <SectionTitle title="Resolution" />
      <div className="mt-3 choice-compact">
        <ChoiceCards
          legend="Is the customer's issue resolved?"
          name="Journey outcome"
          items={OUTCOME_CARDS.filter((c) => JOURNEY_OUTCOMES.includes(c.key))}
          value={outcome}
          onChange={onOutcome}
        />
      </div>
      {outcome === 'Resolved' && (
        <div className="stack mt-4">
          <Textarea id={notesId} label="Resolution Details" required value={resolutionNotes} onChange={(e) => onNotes(e.target.value)} />
        </div>
      )}
    </Card>
  );
}
