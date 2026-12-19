import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Card, CHEVRON_LEFT, Icon, Modal } from '@vfq-it-stack/dxp-ui';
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
  checksPending,
  pendingDiagnostics,
  actionOwnerOf,
  impliedServiceType,
  probingComplete,
  troubleshootingComplete,
  visibleQuestionCount,
  serviceTypesForGuide,
  runDiagnostics,
  validateTicketFields,
  type FieldError,
} from './troubleshootingEngine';
import { interactionClosure } from '../../workspace/customer360/queryFlow/interactionModel';
import { lineFitsServiceType } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { CustomerAccountPanel } from './CustomerAccountPanel';
import { systemCheckTargetFor } from './customerAccountChecks';
import { RedirectGuidesDrawer } from './RedirectGuidesDrawer';
import { GuidedActionsPanel, OutcomePanel, ProbingPanel, ServiceSelectionPanel, SystemChecksPanel } from './TroubleshootingSections';
import { CustomerSnapshotPanel } from './CustomerSnapshotPanel';
import { TICKET_FORM_ID, TroubleTicketTemplateForm } from './TroubleTicketTemplateForm';
import { useActionOwners, type CustomerContext } from './useTroubleshooting';
import type { ActionRecord, DecisionOutcome, JourneyDraft, JourneyHistoryEntry, JourneyOutcome, TroubleshootingRecord } from './troubleshootingTypes';

const CHECK_DELAY_MS = 600;

/** The screens of a guide: the guide itself (Service Selection, System Checks, Customer Probing, Guided Actions, the outcome), then, when the issue needs one, the ticket. */
export type WorkspaceStep = 'guide' | 'ticket';

/**
 * The guide workspace: customer context, the guide's source, Service Selection, System Checks, Customer Probing, Guided Actions and the outcome on the guide screen; the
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
  guides,
  onOpenGuide,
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
  /** The listed guides, for a decision rule's "Open ... Guides" drawer, and how to open one for this customer. */
  guides: TroubleshootingRecord[];
  onOpenGuide: (recordId: string) => void;
}) {
  const s = record.structured;
  const actor = currentAgentId();
  const now = () => new Date().toISOString();
  const [running, setRunning] = useState(false);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [confirmReset, setConfirmReset] = useState(false);
  // The Customer Snapshot column can be folded to a slim strip in the same row: the guide then takes the rest of the width (60:40 when it is open).
  const [snapshotOpen, setSnapshotOpen] = useState(true);
  // The guided action whose Check opened the Customer Account side drawer.
  // The ticket type whose guides a decision rule's button opened in a side drawer.
  const [redirectType, setRedirectType] = useState<string | undefined>();
  // The system check whose link opened the customer information in a side drawer.
  const [systemCheck, setSystemCheck] = useState<string | undefined>();
  const [accountCheck, setAccountCheck] = useState<number | undefined>();
  // The agent's "troubleshooting is complete" confirmation: ticked in the form, it enables Create Ticket in the floating action bar.
  const [ticketConfirmed, setTicketConfirmed] = useState(false);
  const ticketForm = needsTicket(draft.outcome);
  // The ticket screen is reached only for an outcome that needs a ticket: a link to it for any other outcome shows the guide.
  const step: WorkspaceStep = requestedStep === 'ticket' && ticketForm ? 'ticket' : 'guide';
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  // The interaction follows the agent's choices: a changed line or Query Service Type is written to its record (the first values were saved when it was created).
  const { updateRecord: saveInteraction } = useEntityOps();
  const savedChoices = useRef(`${draft.msisdn ?? ''}|${draft.serviceType ?? ''}`);
  useEffect(() => {
    const now = `${draft.msisdn ?? ''}|${draft.serviceType ?? ''}`;
    if (now === savedChoices.current) return;
    savedChoices.current = now;
    if (draft.interactionId) void saveInteraction('customer-activities', 'activityNumber', draft.interactionId, { msisdn: draft.msisdn ?? null, serviceType: draft.serviceType ?? null });
  }, [draft.interactionId, draft.msisdn, draft.serviceType, saveInteraction]);

  const owners = useActionOwners();
  // What the customer's records offer as answers to a probing question about their numbers or billing profiles.
  const answerContext = {
    msisdns: context.lines.filter((l) => l.tab === 'mobile').map((l) => toLocalMsisdn(l.identifier)),
    billingProfiles: (context.data?.billingProfiles ?? []).map((b) => String(b.name ?? '')).filter(Boolean),
  };
  const customer = context.data?.customer;
  const rules = useMemo(() => applyDecisionRules(s.decisionRules, draft.answers), [s.decisionRules, draft.answers]);
  const redirects = rules.map((r) => r.outcome).filter((o): o is Extract<DecisionOutcome, { kind: 'redirect' }> => o.kind === 'redirect');
  const focus = new Map(rules.flatMap((r) => (r.outcome.kind === 'focus-step' ? [[r.outcome.step, r.outcome.text] as const] : [])));
  const { done, total } = progressOf(record, draft);
  const probingDone = probingComplete(s.questions, draft.answers, s.decisionRules);
  // A ticket waits for the required troubleshooting: the probing complete and every guided action given its outcome.
  const troubleshootingDone = troubleshootingComplete(record, draft);

  // Fields the agent already has are filled in the first time the ticket form appears; what the agent typed is never overwritten.
  const summary = actionSummary(record, draft);
  const prefill = prefillFields(s.fields, { customerName: customer?.name, msisdn: draft.msisdn, accountNumber: context.accountNumber, serviceType: draft.serviceType }, summary);
  const values = { ...prefill, ...draft.fields };

  const update = (patch: Partial<JourneyDraft>, event?: { event: string; previous?: string; value?: string }) => {
    const next = { ...draft, ...patch, updatedAt: now() };
    onDraft(event ? logEvent(next, { at: now(), actor, ...event }) : next);
  };

  // Runs the checks for `base` (the draft with its service already chosen) after the short simulated delay; the first run is "Diagnostics completed", later ones are reruns.
  const runChecks = (base: JourneyDraft) => {
    setRunning(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setRunning(false);
      const diagnostics = runDiagnostics(record, new Date(), base.diagnostics.run, { orders: context.data?.orders ?? [], tonCases: context.data?.tonCases ?? [], msisdn: base.msisdn });
      const event = base.diagnostics.run === 0 ? 'Diagnostics completed' : 'Diagnostics rerun';
      onDraft(logEvent({ ...base, diagnostics }, { at: diagnostics.ranAt, actor: 'System', event, value: diagnosticSummary(diagnostics) }));
    }, CHECK_DELAY_MS);
  };
  const rerun = () => runChecks(draft);

  const tabOf = (id: string | undefined) => context.lines.find((l) => l.identifier === id)?.tab;
  const guideTypes = serviceTypesForGuide(record, context.lines);
  // The lines the guide offers: with a Query Service Type chosen, only the ones it can be raised on.
  const offeredLines = context.lines.filter((l) => lineFitsServiceType(l.tab, draft.serviceType));

  // Choosing a service runs the checks for that line; choosing another line checks it afresh, and clearing the line takes the results away.
  // The chosen line settles the Query Service Type when only one type fits it; a type the agent picked that still fits the line is kept.
  const selectService = (msisdn: string | undefined) => {
    if (msisdn === draft.msisdn) return;
    const at = now();
    let chosen = logEvent({ ...draft, msisdn, updatedAt: at }, { at, actor, event: 'Service selected', previous: draft.msisdn, value: msisdn || '-' });
    const tab = tabOf(msisdn);
    if (tab) {
      const keep = draft.serviceType && lineFitsServiceType(tab, draft.serviceType) ? draft.serviceType : undefined;
      const serviceType = keep ?? impliedServiceType(guideTypes, tab);
      if (serviceType !== draft.serviceType) {
        chosen = logEvent({ ...chosen, serviceType }, { at, actor: 'System', event: 'Service type selected', previous: draft.serviceType, value: serviceType || '-' });
      }
    }
    if (!msisdn) {
      clearTimeout(timer.current);
      setRunning(false);
      onDraft({ ...chosen, diagnostics: pendingDiagnostics(), manualVerification: {} });
      return;
    }
    onDraft(chosen);
    runChecks({ ...chosen, diagnostics: draft.diagnostics });
  };

  // Choosing a Query Service Type narrows the lines; a chosen line it cannot be raised on is dropped, and its checks go with it.
  const selectServiceType = (serviceType: string | undefined) => {
    const tab = tabOf(draft.msisdn);
    if (draft.msisdn && tab && !lineFitsServiceType(tab, serviceType)) {
      const at = now();
      clearTimeout(timer.current);
      setRunning(false);
      const typed = logEvent({ ...draft, serviceType, msisdn: undefined, diagnostics: pendingDiagnostics(), manualVerification: {} }, { at, actor, event: 'Service type selected', previous: draft.serviceType, value: serviceType || '-' });
      onDraft(logEvent(typed, { at, actor, event: 'Service selected', previous: draft.msisdn, value: '-' }));
      return;
    }
    update({ serviceType }, { event: 'Service type selected', previous: draft.serviceType, value: serviceType || '-' });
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

  const checkAccount = (i: number) => {
    setAccountCheck(i);
    update({}, { event: 'Customer account checked', value: s.steps[i].text });
  };

  const setOutcome = (outcome: JourneyOutcome) => update({ outcome }, { event: 'Outcome selected', previous: draft.outcome, value: outcome });

  const confirmResolved = () => {
    const at = now();
    const final = logEvent(draft, { at, actor, event: 'Issue resolved', value: draft.resolutionNotes });
    onDraft(final);
    if (draft.interactionId) void updateRecord('customer-activities', 'activityNumber', draft.interactionId, interactionClosure('Resolved', draft.resolutionNotes ?? ''));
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

  const { createRecord, updateRecord } = useEntityOps();
  const existingTickets = useEntityRecords('trouble-tickets');
  const pushToast = useAction(notificationActions.pushToast);
  const { run: createTicket, pending: creating } = useSubmit(async () => {
    if (!troubleshootingDone) return;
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
      ...(draft.interactionId ? { interactionId: draft.interactionId } : {}),
      msisdns: draft.msisdn ? [draft.msisdn] : [],
      ...(draft.serviceType ? { serviceType: draft.serviceType } : {}),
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
    if (draft.interactionId) await updateRecord('customer-activities', 'activityNumber', draft.interactionId, { ...interactionClosure('Unresolved', ''), ticketId, linkedTicketId: ticketId });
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
        <div className="cluster">
          <Badge variant={done === total ? 'success' : 'info'} aria-label={`Progress: ${done} of ${total} items done`}>
            {done} / {total} Done
          </Badge>
          <Button variant="link" className="link" onClick={() => setConfirmReset(true)}>
            Start Over
          </Button>
        </div>
      </div>

      <div className={snapshotOpen ? 'split-pane split-pane-60-40' : 'split-pane split-pane-60-40 split-pane-collapsed'}>
        {step === 'guide' ? (
          <div className="split-pane-main">
            <Card className="p-5">
              <div className="split-top gap-4">
                <div>
                  <h2 className="title title-md">{s.title}</h2>
                  <p className="caption-secondary mt-1">
                    {record.ticketType} / {record.issue} / {record.subIssue}
                  </p>
                  {draft.interactionId && (
                    <p className="caption-secondary mt-1">
                      Interaction ID: <b className="text-fg">{draft.interactionId}</b>
                    </p>
                  )}
                </div>
                <Badge variant="success">Draft Saved</Badge>
              </div>
              <ServiceSelectionPanel
                msisdn={draft.msisdn}
                msisdns={offeredLines.map((l) => l.identifier)}
                atCounter={customer?.phone}
                serviceType={draft.serviceType}
                serviceTypes={guideTypes}
                onMsisdn={selectService}
                onServiceType={selectServiceType}
              />
            </Card>
            {/* The guide unfolds in order: the System Checks once a service is selected, then - when the checks have run - Customer Probing, Guided Actions and the Resolution. */}
            {(running || !checksPending(draft.diagnostics)) && (
              <SystemChecksPanel
                run={draft.diagnostics}
                running={running}
                onRerun={rerun}
                manual={draft.manualVerification}
                onManual={(i, v) => update({ manualVerification: { ...draft.manualVerification, [String(i)]: v } })}
                onOpenCheck={(check) => {
                  setSystemCheck(check);
                  update({}, { event: 'System check opened', value: check });
                }}
              />
            )}
            {!checksPending(draft.diagnostics) && (
              <>
                <ProbingPanel questions={s.questions} answers={draft.answers} visible={visibleQuestionCount(s.questions, draft.answers, s.decisionRules)} context={answerContext} onAnswer={answer} />
                {probingDone && (
  <GuidedActionsPanel steps={s.steps} actions={draft.actions} focus={focus} redirects={redirects} onAction={act} onRedirect={setRedirectType} onCheck={checkAccount} ownerOf={(text) => actionOwnerOf(owners, record.id, text)} />
                )}
                <OutcomePanel
                  outcome={draft.outcome}
                    resolutionNotes={draft.resolutionNotes ?? ''}
                  onOutcome={setOutcome}
                  onNotes={(resolutionNotes) => update({ resolutionNotes })}
                />
              </>
            )}
          </div>
        ) : (
          <div className="split-pane-main">
            <Card className="p-5">
              <div className="split-top gap-4">
                <div>
                  <h2 className="title title-md">{s.title}</h2>
                  <p className="caption-secondary mt-1">
                    {record.ticketType} / {record.issue} / {record.subIssue}
                  </p>
                  {draft.interactionId && (
                    <p className="caption-secondary mt-1">
                      Interaction ID: <b className="text-fg">{draft.interactionId}</b>
                    </p>
                  )}
                </div>
                <Badge variant="success">Draft Saved</Badge>
              </div>
            </Card>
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
        {/* The customer snapshot, in the right-hand column: the customer's details, the line's recent tickets and its network details. */}
        <CustomerSnapshotPanel
          open={snapshotOpen}
          onToggle={() => setSnapshotOpen((o) => !o)}
          title={s.title}
          guideTitle={s.title}
          subtitle={`${record.ttCategory} · ${record.area}`}
          customerId={draft.customerId}
          initial={context.data}
          msisdn={draft.msisdn}
          serviceType={draft.serviceType}
        />
      </div>

      {redirectType && <RedirectGuidesDrawer ticketType={redirectType} guides={guides} onOpen={(id) => { setRedirectType(undefined); onOpenGuide(id); }} onClose={() => setRedirectType(undefined)} />}
      {systemCheck && context.data && (
        <CustomerAccountPanel initial={context.data} actionText={systemCheck} target={systemCheckTargetFor(systemCheck)} msisdn={draft.msisdn} onClose={() => setSystemCheck(undefined)} />
      )}
      {accountCheck !== undefined && context.data && (
        <CustomerAccountPanel initial={context.data} actionText={s.steps[accountCheck]?.text ?? ''} msisdn={draft.msisdn} onClose={() => setAccountCheck(undefined)} />
      )}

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
          {!troubleshootingDone && (
            <span className="caption-secondary mr-auto" role="status">
              Complete Customer Probing and every Guided Action to create a ticket.
            </span>
          )}
          <Button onClick={() => onStep('ticket')} disabled={!troubleshootingDone}>
            Continue to Ticket
          </Button>
        </div>
      )}
      {step === 'ticket' && s.fields.length > 0 && (
        <div className="actions-end floating-actions">
          {!troubleshootingDone ? (
            <span className="caption-secondary mr-auto" role="status">
              Complete Customer Probing and every Guided Action to create the ticket.
            </span>
          ) : (
            !ticketConfirmed && (
              <span className="caption-secondary mr-auto" role="status">
                Confirm troubleshooting is complete to create the ticket.
              </span>
            )
          )}
          <Button type="submit" form={TICKET_FORM_ID} disabled={!troubleshootingDone || !ticketConfirmed || creating}>
            {creating ? 'Creating…' : 'Create Ticket'}
          </Button>
        </div>
      )}
    </div>
  );
}
