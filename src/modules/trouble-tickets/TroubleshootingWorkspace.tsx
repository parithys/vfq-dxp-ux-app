import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Card, CHEVRON_LEFT, Icon, Modal, Select } from '@vfq-it-stack/dxp-ui';
import { useSubmit } from '../../hooks/useSubmit';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { useAction } from '../../stores/hooks';
import { notificationActions } from '../../stores/notificationSlice';
import { currentAgentId } from '../../stores/currentAgent';
import { DEFAULT_QUEUE, buildNewTicketRecord, derivePriorityFromSegment, slaTargetHours } from '../../data/reference/ticketReferenceData';
import {
  actionSummary,
  applyDecisionRules,
  buildEvidence,
  diagnosticSummary,
  logEvent,
  needsTicket,
  prefillFields,
  progressOf,
  renderTemplate,
  runDiagnostics,
  validateTicketFields,
  type FieldError,
} from './troubleshootingEngine';
import { GuidedActionsPanel, OutcomePanel, ProbingPanel, SystemChecksPanel } from './TroubleshootingSections';
import { TICKET_FORM_ID, TroubleTicketTemplateForm } from './TroubleTicketTemplateForm';
import type { CustomerContext } from './useTroubleshooting';
import type { ActionRecord, DecisionOutcome, JourneyDraft, JourneyHistoryEntry, JourneyOutcome, TroubleshootingRecord } from './troubleshootingTypes';

const CHECK_DELAY_MS = 600;

/** The screens of a guide: the guide itself (System Checks, Customer Probing, Guided Actions, the outcome), then, when the issue needs one, the ticket. */
export type WorkspaceStep = 'guide' | 'ticket';

/**
 * The guide workspace: customer context, the guide's source, System Checks, Customer Probing, Guided Actions and the outcome on the guide screen; the
 * ticket from the guide's template on its own next screen. The page's floating action bar carries each screen's next action.
 */
export function TroubleshootingWorkspace({
  record,
  draft,
  context,
  step: requestedStep,
  onStep,
  onDraft,
  onFinish,
  onReset,
  onBack,
  onRedirect,
}: {
  record: TroubleshootingRecord;
  draft: JourneyDraft;
  context: CustomerContext;
  onDraft: (d: JourneyDraft) => void;
  onFinish: (entry: JourneyHistoryEntry) => void;
  onReset: () => void;
  onBack: () => void;
  step: WorkspaceStep;
  onStep: (step: WorkspaceStep) => void;
  onRedirect: (ticketType: string) => void;
}) {
  const s = record.structured;
  const actor = currentAgentId();
  const now = () => new Date().toISOString();
  const [running, setRunning] = useState(false);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  // The agent's "troubleshooting is complete" confirmation: ticked in the form, it enables Create Ticket in the floating action bar.
  const [ticketConfirmed, setTicketConfirmed] = useState(false);
  const ticketForm = needsTicket(draft.outcome);
  // The ticket screen is reached only for an outcome that needs a ticket: a link to it for any other outcome shows the guide.
  const step: WorkspaceStep = requestedStep === 'ticket' && ticketForm ? 'ticket' : 'guide';
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const customer = context.data?.customer;
  const rules = useMemo(() => applyDecisionRules(s.decisionRules, draft.answers), [s.decisionRules, draft.answers]);
  const redirects = rules.map((r) => r.outcome).filter((o): o is Extract<DecisionOutcome, { kind: 'redirect' }> => o.kind === 'redirect');
  const focus = new Map(rules.flatMap((r) => (r.outcome.kind === 'focus-step' ? [[r.outcome.step, r.outcome.text] as const] : [])));
  const { done, total } = progressOf(record, draft);

  // Fields the agent already has are filled in the first time the ticket form appears; what the agent typed is never overwritten.
  const summary = actionSummary(record, draft);
  const prefill = prefillFields(s.fields, { customerName: customer?.name, msisdn: draft.msisdn, accountNumber: context.accountNumber }, summary);
  const values = { ...prefill, ...draft.fields };

  const update = (patch: Partial<JourneyDraft>, event?: { event: string; previous?: string; value?: string }) => {
    const next = { ...draft, ...patch, updatedAt: now() };
    onDraft(event ? logEvent(next, { at: now(), actor, ...event }) : next);
  };

  const rerun = () => {
    setRunning(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setRunning(false);
      const diagnostics = runDiagnostics(record, new Date(), draft.diagnostics.run);
      onDraft(
        logEvent({ ...draft, diagnostics }, { at: diagnostics.ranAt, actor: 'System', event: 'Diagnostics rerun', value: diagnosticSummary(diagnostics) }),
      );
    }, CHECK_DELAY_MS);
  };

  const answer = (i: number, value: string) => {
    const q = s.questions[i];
    const previous = draft.answers[String(i)];
    if (previous === value) return;
    update(
      { answers: { ...draft.answers, [String(i)]: value } },
      {
        event: value ? (previous ? 'Customer response changed' : 'Customer response recorded') : 'Customer response cleared',
        previous,
        value: `${q.text}: ${value || '-'}`,
      },
    );
  };

  const act = (i: number, value: ActionRecord | undefined) => {
    const previous = draft.actions[String(i)];
    const actions = { ...draft.actions };
    if (value) actions[String(i)] = value;
    else delete actions[String(i)];
    const statusChanged = previous?.status !== value?.status;
    update(
      { actions },
      statusChanged
        ? {
            event: value ? (previous ? 'Guided action changed' : 'Guided action recorded') : 'Guided action cleared',
            previous: previous?.status,
            value: `${s.steps[i].text}: ${value?.status ?? '-'}`,
          }
        : undefined,
    );
  };

  const setOutcome = (outcome: JourneyOutcome) => update({ outcome }, { event: 'Outcome selected', previous: draft.outcome, value: outcome });

  const confirmResolved = () => {
    const at = now();
    const final = logEvent(draft, { at, actor, event: 'Issue resolved', value: draft.resolutionNotes });
    onDraft(final);
    onFinish({
      id: `TS-${Date.now()}`,
      recordId: record.id,
      title: s.title,
      customerId: draft.customerId,
      msisdn: draft.msisdn,
      outcome: 'Resolved',
      at,
      resolutionNotes: draft.resolutionNotes,
      evidence: buildEvidence(record, final),
    });
  };

  const { createRecord } = useEntityOps();
  const existingTickets = useEntityRecords('trouble-tickets');
  const pushToast = useAction(notificationActions.pushToast);
  const { run: createTicket, pending: creating } = useSubmit(async () => {
    const errs = validateTicketFields(s.fields, values);
    setErrors(errs);
    if (errs.length) return;
    const taken = new Set((existingTickets ?? []).map((t) => String(t.ticketId)));
    let n = Date.now();
    while (taken.has(`TT-${String(n).slice(-6)}`)) n += 1;
    const ticketId = `TT-${String(n).slice(-6)}`;
    const at = now();
    const outcome = draft.outcome ?? 'Not Resolved';
    const finalDraft = logEvent({ ...draft, fields: values }, { at, actor, event: 'Ticket created', value: ticketId });
    const base = buildNewTicketRecord({
      ticketId,
      customerId: draft.customerId,
      issueType: record.ttCategory,
      area: record.area,
      template: s.title,
      templateContent: renderTemplate(s.title, s.fields, values),
      queue: DEFAULT_QUEUE,
      priority: derivePriorityFromSegment(customer?.segment),
      slaTargetHours: slaTargetHours(customer?.nationality),
      createdBy: actor,
    });
    await createRecord('trouble-tickets', {
      ...base,
      msisdns: draft.msisdn ? [draft.msisdn] : [],
      source: record.source,
      ttCategory: record.ttCategory,
      subArea: record.subArea,
      activities: [
        ...(base.activities as unknown[]),
        {
          type: 'Auto',
          description: `Raised from troubleshooting guide ${record.id} (source row ${record.sourceRow}): ${outcome}.`,
          createdAt: at,
          createdBy: 'System',
          open: false,
        },
      ],
      troubleshooting: buildEvidence(record, finalDraft),
    });
    onDraft(finalDraft);
    const entry: JourneyHistoryEntry = {
      id: `TS-${n}`,
      recordId: record.id,
      title: s.title,
      customerId: draft.customerId,
      msisdn: draft.msisdn,
      outcome,
      at,
      ticketId,
    };
    onFinish(entry);
    pushToast('success', `Ticket ${ticketId} created from ${record.id}.`);
  });

  return (
    <div className="stack">
      <div className="row-between">
        <Button variant="secondary" onClick={step === 'ticket' ? () => onStep('guide') : onBack}>
          <Icon path={CHEVRON_LEFT} className="icon-xs" />
          {step === 'ticket' ? 'Back to Guide' : 'All Guides'}
        </Button>
        <Button variant="link" className="link" onClick={() => setConfirmReset(true)}>
          Start Over
        </Button>
      </div>

      <Card className="p-5">
        <div className="split-top gap-4">
          <div>
            <h2 className="title title-md">{s.title}</h2>
            <p className="caption-secondary mt-1">
              {record.ticketType} / {record.issue} / {record.subIssue}
            </p>
            <p className="caption-muted mt-1">Draft saved on this device</p>
          </div>
          <Badge variant={done === total ? 'success' : 'info'} aria-label={`Progress: ${done} of ${total} items done`}>
            {done} / {total} Done
          </Badge>
        </div>
      </Card>

      <div className="split-pane">
        {step === 'guide' ? (
          <div className="split-pane-main">
            <SystemChecksPanel
              run={draft.diagnostics}
              running={running}
              onRerun={rerun}
              manual={draft.manualVerification}
              onManual={(i, v) => update({ manualVerification: { ...draft.manualVerification, [String(i)]: v } })}
            />
            <ProbingPanel questions={s.questions} answers={draft.answers} onAnswer={answer} />
            <GuidedActionsPanel steps={s.steps} actions={draft.actions} focus={focus} redirects={redirects} onAction={act} onRedirect={onRedirect} />
            <OutcomePanel
              outcome={draft.outcome}
                resolutionNotes={draft.resolutionNotes ?? ''}
              onOutcome={setOutcome}
              onNotes={(resolutionNotes) => update({ resolutionNotes })}
            />
          </div>
        ) : (
          <div className="split-pane-main">
            <TroubleTicketTemplateForm
              record={record}
              values={values}
              errors={errors}
              confirmed={ticketConfirmed}
              onConfirm={setTicketConfirmed}
              onChange={(id, v) => {
                update({ fields: { ...values, [id]: v } });
                if (errors.length) setErrors(validateTicketFields(s.fields, { ...values, [id]: v }));
              }}
              onSubmit={() => void createTicket()}
            />
          </div>
        )}
        <aside className="split-pane-side split-pane-half" aria-label="Customer and guide source">
          <Card className="p-5">
            <h2 className="title title-sm">Customer</h2>
            <dl className="stack mt-3">
              <div>
                <dt className="caption-muted">Name</dt>
                <dd className="body-text">{customer?.name ?? draft.customerId}</dd>
              </div>
              <div>
                <dt className="caption-muted">Customer ID</dt>
                <dd className="body-text">{draft.customerId}</dd>
              </div>
              {customer?.segment && (
                <div>
                  <dt className="caption-muted">Segment</dt>
                  <dd className="body-text">{customer.segment}</dd>
                </div>
              )}
              <div>
                <dt className="caption-muted">Account</dt>
                <dd className="body-text">{context.accountNumber ?? (context.data ? `${context.data.accounts.length} accounts` : '—')}</dd>
              </div>
              <div>
                <dt className="caption-muted">Open Tickets</dt>
                <dd className="body-text">{context.openTickets}</dd>
              </div>
            </dl>
            <div className="mt-3">
              <Select
                label="Service (MSISDN)"
                value={draft.msisdn ?? ''}
                options={[
                  { value: '', label: context.msisdns.length ? 'Select a line' : 'No mobile line in service' },
                  ...context.msisdns.map((m) => ({ value: m, label: m })),
                ]}
                onChange={(e) =>
                  update({ msisdn: e.target.value || undefined }, { event: 'Service selected', previous: draft.msisdn, value: e.target.value || '-' })
                }
              />
            </div>
          </Card>
          <SourcePanel record={record} />
          <Card className="p-5">
            <h2 className="title title-sm">Journey Activity</h2>
            <ol className="stack mt-3">
              {[...draft.activity]
                .reverse()
                .slice(0, 8)
                .map((a, i) => (
                  <li key={i}>
                    <span className="caption-strong block">{a.event}</span>
                    {/* Drafts saved before 2026-12-17 carry the guide's source row in their first entry; it is not shown. */}
                    <span className="caption-muted block">{a.value?.replace(/ \(source row \d+\)$/, '')}</span>
                  </li>
                ))}
            </ol>
          </Card>
        </aside>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Start this guide over?"
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              Keep Draft
            </Button>
            <Button
              onClick={() => {
                setConfirmReset(false);
                onReset();
              }}
            >
              Start Over
            </Button>
          </div>
        }
      >
        <p className="body-text">The answers, actions and ticket details recorded on this device for this guide are cleared and the system checks run again.</p>
      </Modal>

      {step === 'guide' && draft.outcome === 'Resolved' && (
        <div className="actions-end floating-actions">
          {!draft.resolutionNotes?.trim() && (
            <span className="caption-secondary mr-auto" role="status">
              Add the resolution details to confirm the resolution.
            </span>
          )}
          <Button onClick={confirmResolved} disabled={!draft.resolutionNotes?.trim()}>
            Confirm Resolution
          </Button>
        </div>
      )}
      {step === 'guide' && ticketForm && (
        <div className="actions-end floating-actions">
          <Button onClick={() => onStep('ticket')}>Continue to Ticket</Button>
        </div>
      )}
      {step === 'ticket' && s.fields.length > 0 && (
        <div className="actions-end floating-actions">
          {!ticketConfirmed && (
            <span className="caption-secondary mr-auto" role="status">
              Confirm troubleshooting is complete to create the ticket.
            </span>
          )}
          <Button type="submit" form={TICKET_FORM_ID} disabled={!ticketConfirmed || creating}>
            {creating ? 'Creating…' : 'Create Ticket'}
          </Button>
        </div>
      )}
    </div>
  );
}

/** The guide's source text, as transcribed: what the agent follows when a record is not structured, and the trace for one that is. */
function SourcePanel({ record }: { record: TroubleshootingRecord }) {
  const [open, setOpen] = useState(record.structured.structuring === 'raw-only');
  return (
    <Card className="p-5">
      <div className="row-between">
        <h2 className="title title-sm">Source Guide</h2>
        <Button variant="link" className="link" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Hide' : 'Show'}
        </Button>
      </div>
      <p className="caption-muted mt-1">
        {record.ttCategory} / {record.area} / {record.subArea}
      </p>
      {open && (
        <div className="stack mt-3">
          {record.generalNotes.trim() && record.generalNotes.trim() !== 'N/A' && <SourceText title="General Notes" text={record.generalNotes} />}
          <SourceText title="Notes" text={record.notes} />
          <SourceText title="TT Template" text={record.ttTemplate} />
        </div>
      )}
    </Card>
  );
}

function SourceText({ title, text }: { title: string; text: string }) {
  return (
    <div>
      <p className="caption-strong">{title}</p>
      <p className="caption-secondary whitespace-pre-wrap">{text.trim() || '—'}</p>
    </div>
  );
}
