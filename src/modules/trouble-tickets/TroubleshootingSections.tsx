import { useState, type ReactNode } from 'react';
import {
  Badge,
  Button,
  Card,
  CHECK,
  DataTable,
  Icon,
  Input,
  REFRESH,
  type BadgeVariant,
} from '@vfq-it-stack/dxp-ui';
import { AccountMsisdnDrawer } from './AccountMsisdnDrawer';
import { SYNTHETIC_CLASS } from '../../data/synthetic/syntheticMarker';
import { PRESENT_LABEL } from '../../engines/presentMsisdn';
import { sameNumber } from '../../workspace/support/createTicketModel';
import { CARD_IDLE, CARD_SELECTED, SelectedTick } from '../../components/primitives/offerCardParts';
import { formatDateTime } from '../../lib/format';
import { stripCountryCode, toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import type {
  ActionStatus,
  DiagnosticResult,
  DiagnosticRun,
  DiagnosticStatus,
} from './troubleshootingTypes';

const STATUS_BADGE: Record<DiagnosticStatus, BadgeVariant> = {
  Checking: 'filled-neutral',
  Pass: 'success',
  Fail: 'danger',
  'Manual check': 'warning',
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

/** How many of the customer's lines Service Selection shows as pills; with more, Change opens the search drawer. */
const MAX_SHOWN_LINES = 3;

/**
 * Service Selection, as one compact bar: a table - the label of each choice in one column and its pills starting at the same place in the next. The System Checks run once a line is chosen; a customer with no line has nothing to choose.
 */
export function ServiceSelectionPanel({
  msisdn,
  msisdns,
  lines,
  atCounter,
  serviceType,
  serviceTypes,
  onMsisdn,
  onServiceType,
}: {
  msisdn: string | undefined;
  msisdns: string[];
  /** The same lines with their kind, for the Change drawer. */
  lines: { identifier: string; tab: string }[];
  /** The line the customer is at the counter with, when it is known. */
  atCounter?: string;
  serviceType: string | undefined;
  serviceTypes: string[];
  onMsisdn: (msisdn: string | undefined) => void;
  onServiceType: (serviceType: string | undefined) => void;
}) {
  // One number is selected at a time and one stays selected: choosing the chosen one again changes nothing (more numbers are added when the ticket is created). At most three numbers are shown - the chosen one first, then the number the customer is at the counter with, then the rest in order. Beyond three, Change opens the side drawer of every line, with search.
  const [drawer, setDrawer] = useState(false);
  const chosen = msisdns.find((m) => sameNumber(m, msisdn ?? ''));
  const atCounterLine = msisdns.find((m) => atCounter && sameNumber(m, atCounter));
  const shown = [...new Set([chosen, atCounterLine, ...msisdns].filter((m): m is string => !!m))].slice(0, MAX_SHOWN_LINES);
  return (
    <section aria-label="Service Selection" className="service-bar mt-4">
      {msisdns.length === 0 && <p className="caption-muted">This customer has no line in service; the checks run for the account.</p>}
      {msisdns.length > 0 && (
        <div className="cluster" role="radiogroup" aria-label="Selected MSISDN">
          <span className="service-pick-label">MSISDN</span>
          <div className="service-bar-pills">
            {shown.map((m) => {
              const selected = sameNumber(m, msisdn ?? '');
              return (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => !selected && onMsisdn(m)}
                  className={selected ? 'service-pill service-pill-number service-pill-selected' : 'service-pill service-pill-number'}
                >
                  {selected && <Icon path={CHECK} className="icon-xs" />}
                  <span>{toLocalMsisdn(m)}</span>
                  {atCounter && sameNumber(m, atCounter) && <span className={`badge badge-tag-blue ${SYNTHETIC_CLASS}`}>{PRESENT_LABEL.qnomy}</span>}
                </button>
              );
            })}
          </div>
          {msisdns.length > MAX_SHOWN_LINES && (
            <Button variant="secondary" size="sm" onClick={() => setDrawer(true)}>
              Change
            </Button>
          )}
        </div>
      )}
      {msisdns.length > 0 && serviceTypes.length > 0 && <span className="service-bar-rule" aria-hidden="true" />}
      {serviceTypes.length > 0 && (
        <div className="cluster" role="radiogroup" aria-label="Query Service Type">
          <span className="service-pick-label">Service Type</span>
          <div className="service-bar-pills">
            {serviceTypes.map((t) => {
              const selected = serviceType === t;
              return (
                <button key={t} type="button" role="radio" aria-checked={selected} onClick={() => onServiceType(selected ? undefined : t)} className={selected ? 'service-pill service-pill-selected' : 'service-pill'}>
                  {selected && <Icon path={CHECK} className="icon-xs" />}
                  <span>{t}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
      <AccountMsisdnDrawer
        open={drawer}
        onClose={() => setDrawer(false)}
        lines={lines}
        onPick={(number) => {
          const line = msisdns.find((m) => sameNumber(m, number));
          if (line) onMsisdn(line);
        }}
      />
    </section>
  );
}

/** The Rerun Checks button: the System Checks card's title row carries it, and so does the Customer Snapshot's System Checks section row. */
export function RerunChecksButton({ run, running, onRerun }: { run: DiagnosticRun; running: boolean; onRerun: () => void }) {
  return (
    <Button variant="secondary" size="sm" onClick={onRerun} disabled={running || run.results.length === 0}>
      <Icon path={REFRESH} className="icon-xs" />
      {running ? 'Checking…' : 'Rerun Checks'}
    </Button>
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
  embedded = false,
}: {
  run: DiagnosticRun;
  running: boolean;
  onRerun: () => void;
  manual: Record<string, string>;
  onManual: (index: number, value: string) => void;
  /** Opens the customer information a check is about, in a side drawer. */
  onOpenCheck: (check: string) => void;
  /** Inside another card (the Customer Snapshot): no card, title or Rerun button of its own (the card's section row carries them: see RerunChecksButton). */
  embedded?: boolean;
}) {
  const manualChecks = run.results.map((r, i) => ({ r, i })).filter(({ r }) => r.status === 'Manual check');
  const rerun = <RerunChecksButton run={run} running={running} onRerun={onRerun} />;
  const body = (
    <>
      {run.results.length === 0 ? (
        <p className="caption-muted mt-2">This guide has no system checks in the source.</p>
      ) : (
        <>
          <p className="caption-muted mt-1" aria-live="polite">
            {running ? 'Running simulated checks…' : `${run.results.length} checks · ${run.fixtureBacked ? 'simulated results' : run.recordBacked ? "from the customer's records" : 'no system results'} · last checked ${formatDateTime(run.ranAt)}`}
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
                { key: 'result', header: 'Result', render: (r) => <span className="caption-secondary">{running ? '—' : stripCountryCode(r.result)}</span> },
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
          {!running && manualChecks.length > 0 && (
            <div className="stack mt-4">
              <p className="caption-strong">Manual Verification</p>
              <p className="caption-muted">
                {run.fixtureBacked || run.recordBacked ? 'The system has no record for some checks.' : 'The system has no records to answer this guide\'s checks.'} Verify each one yourself;
                what you record is kept separately from the system results.
              </p>
              {manualChecks.map(({ r, i }) => (
                <Input key={i} label={r.check} value={manual[String(i)] ?? ''} onChange={(e) => onManual(i, e.target.value)} helperText={r.fallback} />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
  if (embedded) return <div className="stack gap-3">{body}</div>;
  return (
    <Card className="p-5">
      <SectionTitle title="System Checks">{rerun}</SectionTitle>
      {body}
    </Card>
  );
}

/** A row of option cards in the design system's card style (selected: red border, tint and tick). Choosing the chosen one again takes it back: the choice is a toggle. */
export function OptionButtons({ label, options, value, onChange }: { label: string; options: string[]; value: string | undefined; onChange: (value: string | undefined) => void }) {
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

/** The predefined answers as option cards, and Others: choosing it shows a text box for the agent's own answer. An answer that is not one of the options reads as typed. */
export function AnswerPicker({ label, options, answer, onAnswer, onOthers }: { label: string; options: string[]; answer: string | undefined; onAnswer: (value: string) => void; /** Others opens this (a side drawer to choose from) instead of a text box. */ onOthers?: () => void }) {
  const [manualOpen, setManualOpen] = useState(false);
  const isOption = options.includes(answer ?? '');
  const manual = manualOpen || (!!answer && !isOption);
  return (
    <div className="stack gap-3">
      <OptionButtons
        label={label}
        options={[...options, MANUAL]}
        value={isOption ? answer : manual ? MANUAL : undefined}
        onChange={(v) => {
          if (v === MANUAL) {
            if (onOthers) {
              onOthers();
              return;
            }
            setManualOpen(true);
            if (isOption) onAnswer('');
            return;
          }
          setManualOpen(false);
          onAnswer(v ?? '');
        }}
      />
      {manual && <Input aria-label={label} placeholder="Record the customer's response" value={answer ?? ''} onChange={(e) => onAnswer(e.target.value.replace(/;/g, ','))} />}
    </div>
  );
}

export function SourceDetails({ details }: { details: string[] }) {
  return (
    <ul className="bullet-list caption-secondary">
      {details.map((d, i) => (
        <li key={i}>{stripCountryCode(d)}</li>
      ))}
    </ul>
  );
}

export const ACTION_OUTCOMES: ActionStatus[] = ['Completed', 'Not Applicable', 'Unable to Complete'];
