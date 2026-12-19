import { useId, useState, type ReactNode } from 'react';
import {
  ALERT,
  Badge,
  Button,
  Card,
  CHECK,
  CLIPBOARD,
  ChoiceCards,
  DataTable,
  Icon,
  INFO,
  Input,
  PERSON,
  PERSON_ALT,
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
import { CARD_IDLE, CARD_SELECTED, SelectedTick } from '../../components/primitives/offerCardParts';
import { formatDateTime } from '../../lib/format';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { contextualAnswers, isLegacyAnswer, joinParts, splitParts, suggestedAnswers, JOURNEY_OUTCOMES, type AnswerContext } from './troubleshootingEngine';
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

/** Service Selection: the line the troubleshooting is about, and the Query Service Type, as the cards the query flow uses. The System Checks run once a line is chosen. A customer with no mobile line has nothing to choose. */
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
    <section aria-label="Service Selection" className="divider-top mt-4 pt-4">
      <h3 className="title title-sm">Service Selection</h3>
      <p className="caption-muted mt-1">
        {msisdns.length === 0 ? 'This customer has no line in service; the checks run for the account.' : 'Choose the line the issue is about. The system checks run for it.'}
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
    </section>
  );
}

/** System Checks: what the system found, read-only. The agent can rerun them, never change a result. */
export function SystemChecksPanel({
  run,
  running,
  onRerun,
  manual,
  onManual,
  onOpenCheck,
}: {
  run: DiagnosticRun;
  running: boolean;
  onRerun: () => void;
  manual: Record<string, string>;
  onManual: (index: number, value: string) => void;
  /** Opens the customer information a check is about, in a side drawer. */
  onOpenCheck: (check: string) => void;
}) {
  const unavailable = run.results.map((r, i) => ({ r, i })).filter(({ r }) => r.status === 'Unavailable');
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
                {
                  key: 'check',
                  header: 'System Check',
                  render: (r) => (
                    <Button variant="link" className="link text-left" onClick={() => onOpenCheck(r.check)}>
                      {r.check}
                    </Button>
                  ),
                },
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

/** A row of option cards in the design system's card style (selected: red border, tint and tick). Choosing the chosen one again takes it back: the choice is a toggle. */
function OptionButtons({ label, options, value, onChange }: { label: string; options: string[]; value: string | undefined; onChange: (value: string | undefined) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="option-card-row option-card-row-compact">
      {options.map((o) => {
        const selected = value === o;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(selected ? undefined : o)}
            className={`option-card option-card-center option-card-inline px-5 py-2.5 ${selected ? CARD_SELECTED : CARD_IDLE}`}
          >
            {selected && <SelectedTick />}
            <span className="body-text font-semibold">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

const MANUAL = 'Others';

/** A question with no options in the source: suggested answers where the question's form gives them (yes/no), and always the choice to enter the answer manually. */
function FreeTextAnswer({ question, answer, context, onAnswer }: { question: ProbingQuestion; answer: string | undefined; context: AnswerContext; onAnswer: (value: string) => void }) {
  const fromRecords = contextualAnswers(question, context);
  const suggestions = fromRecords.length > 0 ? fromRecords : suggestedAnswers(question);
  const [manualOpen, setManualOpen] = useState(false);
  const input = <Input aria-label={question.text} placeholder="Record the customer's response" value={answer ?? ''} onChange={(e) => onAnswer(e.target.value)} />;
  if (suggestions.length === 0) return input;
  const isSuggestion = suggestions.includes(answer ?? '');
  const manual = manualOpen || (!!answer && !isSuggestion);
  return (
    <div className="stack gap-3">
      <OptionButtons
        label={question.text}
        options={[...suggestions, MANUAL]}
        value={isSuggestion ? answer : manual ? MANUAL : undefined}
        onChange={(v) => {
          if (v === MANUAL) {
            setManualOpen(true);
            if (isSuggestion) onAnswer('');
            return;
          }
          setManualOpen(false);
          onAnswer(v ?? '');
        }}
      />
      {manual && input}
    </div>
  );
}

/** Customer Probing: the answer options a reviewed guide gives, as cards; free text where the source asks for an exact detail. */
export function ProbingPanel({
  questions,
  answers,
  visible,
  context,
  onAnswer,
}: {
  questions: ProbingQuestion[];
  answers: Record<string, string>;
  /** What the customer's records offer as answers to a question about their numbers or billing profiles. */
  context: AnswerContext;
  /** How many questions are shown now: the next one appears when the current one is answered. */
  visible: number;
  onAnswer: (index: number, value: string) => void;
}) {
  return (
    <Card className="p-5">
      <SectionTitle title="Customer Probing" />
      {questions.length === 0 && <p className="caption-muted mt-2">This guide has no probing questions in the source.</p>}
      {questions.length > 0 && <p className="caption-muted mt-1">Answer each question to see the next.</p>}
      <div className="stack mt-3 gap-6">
        {questions.slice(0, visible).map((q, i) => {
          const answer = answers[String(i)];
          return (
            <div key={i} className="step-card">
              <div className="step-card-body">
                <span className="step-card-number" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}/{String(questions.length).padStart(2, '0')}
                </span>
                <div className="stack gap-3 min-w-0 flex-1">
                  <h3 className="title title-md">{q.text}</h3>
                  {q.details.length > 0 && <SourceDetails details={q.details} />}
                  <div className="stack gap-3 divider-top pt-3">
                    {q.parts ? (
                      q.parts.map((p, pi) => {
                        const values = splitParts(q, answer);
                        return (
                          <div key={p.label} className="stack gap-2">
                            <p className="caption-secondary">{p.label}</p>
                            <OptionButtons
                              label={`${q.text} - ${p.label}`}
                              options={p.options}
                              value={values[pi] || undefined}
                              onChange={(v) =>
                                onAnswer(
                                  i,
                                  joinParts(
                                    q,
                                    values.map((x, xi) => (xi === pi ? (v ?? '') : x)),
                                  ),
                                )
                              }
                            />
                          </div>
                        );
                      })
                    ) : q.options ? (
                      <div className="stack gap-2">
                        <p className="caption-secondary">Customer's Answer</p>
                        <OptionButtons label={q.text} options={q.options} value={q.options.includes(answer ?? '') ? answer : undefined} onChange={(v) => onAnswer(i, v ?? '')} />
                      </div>
                    ) : (
                      <FreeTextAnswer question={q} answer={answer} context={context} onAnswer={(v) => onAnswer(i, v)} />
                    )}
                  </div>
                  {isLegacyAnswer(q, answer) && <p className="caption-muted">Previously recorded: {answer}</p>}
                </div>
              </div>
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

const ACTION_OUTCOMES: ActionStatus[] = ['Completed', 'Not Applicable', 'Unable to Complete'];

/** Guided Actions: each step with its source instructions and a Completed / Not Applicable / Unable to Complete card. */
export function GuidedActionsPanel({
  steps,
  actions,
  focus,
  redirects,
  onAction,
  onRedirect,
  onCheck,
  ownerOf,
}: {
  steps: GuidedAction[];
  actions: Record<string, ActionRecord>;
  focus: Map<number, string>;
  redirects: Extract<DecisionOutcome, { kind: 'redirect' }>[];
  onAction: (index: number, value: ActionRecord | undefined) => void;
  onRedirect: (ticketType: string) => void;
  /** Opens the customer's account beside the guide for this action. */
  onCheck: (index: number) => void;
  /** Who performs the action, when that is on record: the Check (the agent's view of the customer's account) is for the agent's actions. */
  ownerOf: (actionText: string) => 'Agent' | 'Customer' | undefined;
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
      <div className="stack mt-3 gap-4">
        {steps.map((s, i) => {
          const a = actions[String(i)];
          const hint = focus.get(i);
          const owner = ownerOf(s.text);
          return (
            <div key={i} className="step-card">
              <div className="step-card-body">
                <span className="step-card-number" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}/{String(steps.length).padStart(2, '0')}
                </span>
                <div className="stack gap-3 min-w-0 flex-1">
                  <div className="row-between">
                    <h3 className="title title-md">Step {i + 1}</h3>
                    {owner && (
                      <Badge variant={owner === 'Agent' ? 'info' : 'warning'}>
                        <Icon path={owner === 'Agent' ? PERSON : PERSON_ALT} className="icon-xs" />
                        {owner}
                      </Badge>
                    )}
                  </div>
                  <div className="split-top gap-4">
                    <p className="body-text min-w-0">{s.text}</p>
                    {owner !== 'Customer' && (
                      <Button size="sm" className="shrink-0" aria-label={`Check customer account for action ${i + 1}`} title="Opens the customer's account in a side drawer." onClick={() => onCheck(i)}>
                        <Icon path={CLIPBOARD} className="icon-xs" />
                        Check
                      </Button>
                    )}
                  </div>
                  {hint && <p className="caption-secondary">{hint}</p>}
                  {s.details.length > 0 && <SourceDetails details={s.details} />}
                  <div className="divider-top pt-3">
                    <OptionButtons
                      label={`Outcome of action ${i + 1}`}
                      options={ACTION_OUTCOMES}
                      value={a?.status}
                      onChange={(status) => onAction(i, status ? { status: status as ActionStatus, reason: status === 'Unable to Complete' ? a?.reason : undefined } : undefined)}
                    />
                  </div>
                  {a?.status === 'Unable to Complete' && (
                    <Input
                      label="Why could it not be completed?"
                      required
                      value={a.reason ?? ''}
                      onChange={(e) => onAction(i, { status: a.status, reason: e.target.value })}
                    />
                  )}
                </div>
              </div>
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
