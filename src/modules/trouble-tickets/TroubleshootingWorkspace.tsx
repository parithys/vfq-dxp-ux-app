import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Card } from '@vfq-it-stack/dxp-ui';
import { useSubmit } from '../../hooks/useSubmit';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { useAppSelector } from '../../stores/hooks';
import { canSeeCtiReferenceNumber } from '../../engines/agentPrivilegeEngine';
import { presentMsisdn, type CtiCallRecord } from '../../engines/presentMsisdn';
import { SHOW_DEMO_CONTENT } from '../../data/synthetic/syntheticMarker';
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
  renderTemplate,
  checksPending,
  pendingDiagnostics,
  actionOwnerOf,
  serviceTypeForLine,
  troubleshootingComplete,
  serviceTypesForGuide,
  runDiagnostics,
  validateTicketFields,
  changeAnswer,
  type FieldError,
} from './troubleshootingEngine';
import { classificationChoices, interactionClosure } from '../../workspace/customer360/queryFlow/interactionModel';
import { queryAreaOfGuide, queryTypeOfGuide } from './customerSnapshotModel';
import { CloseInteractionDrawer } from '../../workspace/customer360/queryFlow/CloseInteractionDrawer';
import { useInteractionClosureConfig } from '../../workspace/customer360/queryFlow/interactionClosureConfig';
import type { CloseInteractionDetails, InteractionFacts } from '../../workspace/customer360/queryFlow/CloseInteractionDrawer';
import { lineFitsServiceType, meaningful, useQueryIssueCatalogue } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { CustomerAccountPanel } from './CustomerAccountPanel';
import { TROUBLE_TICKET_WORKFLOW_PATH } from './troubleTicketRoutes';
import { GuideDocumentDrawer } from './GuideDocumentDrawer';
import { ServiceSelectionPanel } from './TroubleshootingSections';
import { GuidedConversationPanel } from './GuidedConversationPanel';
import { PerformedWorkflowPanel } from './PerformedWorkflowPanel';
import { PageFloatingBar } from '../../workspace/customer360/queryFlow/PageFloatingBar';
import { CustomerSnapshotPanel } from './CustomerSnapshotPanel';
import { TICKET_FORM_ID, TroubleTicketTemplateForm } from './TroubleTicketTemplateForm';
import { useActionOwners, useAskPrompts, type CustomerContext } from './useTroubleshooting';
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
  onBack,
  onTicketType,
  backInHost = false,
  guides,
  onViewTickets,
}: {
  record: TroubleshootingRecord;
  draft: JourneyDraft;
  context: CustomerContext;
  onDraft: (d: JourneyDraft) => void;
  onFinish: (entry: JourneyHistoryEntry) => void;
  onBack: () => void;
  /** Lists every issue of a Ticket Type (the guide's Ticket Type is a link to this). */
  onTicketType?: (ticketType: string) => void;
  /** The host (Customer 360's "How can we help today?") carries the All Issues button itself: the guide step then shows none. */
  backInHost?: boolean;
  step: WorkspaceStep;
  onStep: (step: WorkspaceStep) => void;
  /** The listed guides, for a decision rule's "Open ... Guides" drawer (a guide opens from it in a separate tab). */
  guides: TroubleshootingRecord[];
  /** Opens the customer's Tickets & Support tab in Customer 360 (the Recent Tickets' View All); none when the host has no such tab. */
  onViewTickets?: () => void;
}) {
  const s = record.structured;
  const actor = currentAgentId();
  const now = () => new Date().toISOString();
  const [, setRunning] = useState(false);
  const [errors, setErrors] = useState<FieldError[]>([]);
  // The Customer Snapshot column can be folded to a slim strip in the same row: the guide then takes the rest of the width (60:40 when it is open).
  const [snapshotOpen, setSnapshotOpen] = useState(true);
  const serviceSelectionDone = !!draft.msisdn || !!draft.serviceType || !checksPending(draft.diagnostics);
  // The guided action whose Check opened the Customer Account side drawer.
  // The ticket type whose guides a decision rule's button opened in a side drawer.
  const [redirectType, setRedirectType] = useState<string | undefined>();
  // The system check whose link opened the customer information in a side drawer.
  const [accountCheck, setAccountCheck] = useState<number | undefined>();
  // The agent's "troubleshooting is complete" confirmation: ticked in the form, it enables Create Ticket in the floating action bar.
  const [ticketConfirmed, setTicketConfirmed] = useState(false);
  // The Resolved button opens the resolution details to confirm.
  const [resolving, setResolving] = useState(false);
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

  // The number the customer is on: the Qnomy ticket's number at the counter (Retail Sales) or the call in progress (Customer Care). The demo, with neither, treats the customer's own number as the
  // one at the counter - the same one Service Selection marks - so the default is visible; with demo content off it is not assumed.
  const personaId = useAppSelector((st) => st.persona.activePersonaId);
  const kioskMobileNumber = useAppSelector((st) => st.qnomyQueue.kioskMobileNumber);
  const assignedQTicketId = useAppSelector((st) => st.qnomyQueue.assignedQTicketId);
  const ctiCalls = useEntityRecords<CtiCallRecord>('cti-calls');
  const present = useMemo(
    () => presentMsisdn({ kioskMobileNumber, assignedQTicketId, calls: canSeeCtiReferenceNumber(personaId) ? ctiCalls : undefined, customerId: draft.customerId }),
    [kioskMobileNumber, assignedQTicketId, ctiCalls, personaId, draft.customerId],
  );
  const presentNumber = present?.msisdn ?? (SHOW_DEMO_CONTENT ? context.data?.customer.phone : undefined);

  const owners = useActionOwners();
  const prompts = useAskPrompts();
  // What the customer's records offer as answers to a probing question about their numbers or billing profiles.
  const answerContext = {
    msisdns: context.lines.filter((l) => l.tab === 'mobile').map((l) => toLocalMsisdn(l.identifier)),
    billingProfiles: (context.data?.billingProfiles ?? []).map((b) => String(b.name ?? '')).filter(Boolean),
  };
  const customer = context.data?.customer;
  const rules = useMemo(() => applyDecisionRules(s.decisionRules, draft.answers), [s.decisionRules, draft.answers]);
  const redirects = rules.map((r) => r.outcome).filter((o): o is Extract<DecisionOutcome, { kind: 'redirect' }> => o.kind === 'redirect');
  // What the guide was asking when it redirected: that question and its answer, which the guide drawer opens at.
  const redirectTopic = rules
    .filter((r) => r.outcome.kind === 'redirect' && r.outcome.ticketType === redirectType)
    .map((r) => `${s.questions[r.rule.when.question]?.text ?? ''} ${draft.answers[String(r.rule.when.question)] ?? ''}`)
    .join(' ');
  const focus = new Map(rules.flatMap((r) => (r.outcome.kind === 'focus-step' ? [[r.outcome.step, r.outcome.text] as const] : [])));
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

  const tabOf = (id: string | undefined) => context.lines.find((l) => l.identifier === id)?.tab;
  const guideTypes = serviceTypesForGuide(record, context.lines);
  // The lines the guide offers: with a Query Service Type chosen, only the ones it can be raised on.
  const offeredLines = context.lines.filter((l) => lineFitsServiceType(l.tab, draft.serviceType));

  // Choosing a service runs the checks for that line; choosing another line checks it afresh, and clearing the line takes the results away.
  // A changed line re-derives the Query Service Type from the line (the Customer Snapshot follows the line and the type by itself).
  // A new selection (line or Query Service Type) starts the troubleshooting over: the customer's answers, the actions taken and the outcome belong to the previous selection, so they are
  // cleared and the probing begins again from its first question. The Relevant Details follow the selection by themselves.
  const FRESH_PROGRESS = { answers: {}, actions: {}, outcome: undefined, resolutionNotes: undefined } as const;
  const hadProgress = Object.keys(draft.answers).length > 0 || Object.keys(draft.actions).length > 0 || draft.outcome !== undefined;
  const selectService = (msisdn: string | undefined) => {
    if (msisdn === draft.msisdn) return;
    const at = now();
    let chosen = logEvent({ ...draft, ...FRESH_PROGRESS, msisdn, updatedAt: at }, { at, actor, event: 'Service selected', previous: draft.msisdn, value: msisdn || '-' });
    if (hadProgress) chosen = logEvent(chosen, { at, actor: 'System', event: 'Probing restarted', value: 'The selection changed' });
    const tab = tabOf(msisdn);
    if (tab) {
      const serviceType = serviceTypeForLine(record, guideTypes, tab);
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
      const typed = logEvent({ ...draft, ...FRESH_PROGRESS, serviceType, msisdn: undefined, diagnostics: pendingDiagnostics(), manualVerification: {} }, { at, actor, event: 'Service type selected', previous: draft.serviceType, value: serviceType || '-' });
      onDraft(logEvent(typed, { at, actor, event: 'Service selected', previous: draft.msisdn, value: '-' }));
      return;
    }
    if (serviceType === draft.serviceType) return;
    update({ ...FRESH_PROGRESS, serviceType }, { event: 'Service type selected', previous: draft.serviceType, value: serviceType || '-' });
  };

  const answer = (i: number, value: string) => {
    const q = s.questions[i];
    const previous = draft.answers[String(i)];
    if (previous === value) return;
    // An earlier answer can be changed: when the change alters the flow, the answers after it and the actions taken are cleared and the guide loads afresh from this answer.
    const changed = changeAnswer(s.decisionRules, draft.answers, draft.actions, i, value);
    const downstream = changed.flowChanged && (Object.keys(draft.answers).some((k) => Number(k) > i) || Object.keys(draft.actions).length > 0 || draft.outcome !== undefined);
    const at = now();
    let next = logEvent(
      { ...draft, answers: changed.answers, actions: changed.actions, ...(downstream ? { outcome: undefined, resolutionNotes: undefined } : {}), updatedAt: at },
      {
        at,
        actor,
        event: value ? (previous ? 'Customer response changed' : 'Customer response recorded') : 'Customer response cleared',
        previous,
        value: `${q.text}: ${value || '-'}`,
      },
    );
    if (downstream) next = logEvent(next, { at, actor: 'System', event: 'Probing restarted', value: 'The answer changed the flow: the later answers and actions were cleared' });
    onDraft(next);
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

  // Create Ticket: the guide ends Not Resolved and the ticket form opens.
  const openTicket = () => {
    setOutcome('Not Resolved');
    onStep('ticket');
  };

  // Close Interaction: the interaction's own details (read-only) and what the agent enters. The Description is the resolution recorded with the guide.
  const closureConfig = useInteractionClosureConfig();
  const issueCatalogue = useQueryIssueCatalogue();
  const activities = useEntityRecords('customer-activities') as unknown as Record<string, unknown>[] | undefined;
  const activity = draft.interactionId ? activities?.find((a) => a.activityNumber === draft.interactionId) : undefined;
  const text = (v: unknown): string => (typeof v === 'string' ? v : '');
  const guideKey = { summary: record.summary ?? '', subSummary: record.subSummary ?? '' };
  const guideCategory = issueCatalogue ? queryTypeOfGuide(issueCatalogue.issues, guideKey) : undefined;
  const guideArea = issueCatalogue ? queryAreaOfGuide(issueCatalogue.issues, guideKey) : undefined;
  const facts: InteractionFacts = {
    activityNumber: draft.interactionId,
    transactionDate: text(activity?.transactionDate) || undefined,
    lastModifiedDate: text(activity?.closedAt) || text(activity?.transactionDate) || undefined,
    msisdn: text(activity?.msisdn) || draft.msisdn,
    serviceMsisdn: text(activity?.msisdn) || draft.msisdn,
    createdBy: text(activity?.agentId) || undefined,
    // The Query Category and Area of the query issue the guide belongs to (unknown stays blank).
    category: guideCategory,
    area: guideArea,
  };
  const closeInitial: CloseInteractionDetails = {
    resolution: 'Resolved',
    activityType: text(activity?.activityType) || text(activity?.type) || (closureConfig?.activityTypes.length === 1 ? closureConfig.activityTypes[0] : ''),
    channel: text(activity?.channel),
    contactRole: text(activity?.contactRole),
    language: text(activity?.language) || closureConfig?.defaultLanguage || '',
    // The Topic and Sub-Topic are the guide's Summary and Sub-Summary (the query issue's), as the interaction is classified elsewhere.
    topic: meaningful(record.summary) ?? text(activity?.topic),
    subTopic: meaningful(record.subSummary) ?? text(activity?.subTopic),
    interactionType: text(activity?.interactionType),
    description: '',
    comments: '',
  };
  const closeIssues = issueCatalogue?.issues ?? [];
  const interactionTypes = [...new Set(closeIssues.map((i) => meaningful(i.ticketCategory)).filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));

  const confirmResolved = async (d: CloseInteractionDetails) => {
    const at = now();
    const final = logEvent({ ...draft, resolutionNotes: d.description.trim(), updatedAt: at }, { at, actor, event: 'Issue resolved', value: d.description.trim() });
    onDraft(final);
    if (draft.interactionId) {
      const { resolution, comments, ...details } = d;
      await updateRecord('customer-activities', 'activityNumber', draft.interactionId, interactionClosure(resolution, comments, details));
    }
    onFinish({
      id: `TS-${Date.now()}`,
      recordId: record.id,
      title: s.title,
      customerId: draft.customerId,
      msisdn: draft.msisdn,
      outcome: 'Resolved',
      at,
      resolutionNotes: d.description.trim(),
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
      {(step === 'ticket' || !backInHost) && (
        <div className="row-between">
          <Button variant="secondary" onClick={step === 'ticket' ? () => onStep('guide') : onBack}>
            {step === 'ticket' ? 'Back to Troubleshooting' : 'All Issues'}
          </Button>
        </div>
      )}

      {/* The guide's header and Service Selection span the whole width; the guide and its snapshot share the width below them. */}
      {step === 'guide' && (
        <Card className="p-5">
          <div className="split-top gap-4">
            <div>
              <p className="caption-secondary">
                {onTicketType ? (
                  <Button variant="link" className="link" onClick={() => onTicketType(record.ticketType)}>
                    {record.ticketType}
                  </Button>
                ) : (
                  record.ticketType
                )}{' '}
                {'>'} {record.subIssue}
              </p>
              <h2 className="title title-md mt-1">{s.title}</h2>
            </div>
            <div className="stack stack-end gap-1">
              {draft.interactionId && (
                <span className="caption-secondary">
                  Interaction <b className="text-fg">{draft.interactionId}</b>
                </span>
              )}
              <Badge variant="success">Draft Saved</Badge>
            </div>
          </div>
          <ServiceSelectionPanel
            msisdn={draft.msisdn}
            msisdns={offeredLines.map((l) => l.identifier)}
            lines={offeredLines}
            atCounter={customer?.phone}
            serviceType={draft.serviceType}
            serviceTypes={guideTypes}
            onMsisdn={selectService}
            onServiceType={selectServiceType}
          />
        </Card>
      )}

      <div className={snapshotOpen || step === 'ticket' ? 'split-pane split-pane-60-40' : 'split-pane split-pane-60-40 split-pane-collapsed'}>
        {step === 'guide' ? (
          <div className="split-pane-main">
            {/* The guide unfolds in order: the System Checks (in the Customer Snapshot) once a service is selected, then - when the checks have run - Customer Probing, Guided Actions and the Resolution. */}
            {!checksPending(draft.diagnostics) && (
              <>
                <GuidedConversationPanel
                  key={`${draft.msisdn ?? ''}|${draft.serviceType ?? ''}`}
                  questions={s.questions}
                  steps={s.steps}
                  answers={draft.answers}
                  actions={draft.actions}
                  rules={s.decisionRules}
                  focus={focus}
                  redirects={redirects}
                  context={answerContext}
                  accountLines={context.lines}
                  presentNumber={presentNumber}
                  onAnswer={answer}
                  onAction={act}
                  onRedirect={setRedirectType}
                  onCheck={checkAccount}
                  ownerOf={(text: string) => actionOwnerOf(owners, record.id, text)}
                  askOf={(text: string) => prompts?.[text.trim()]}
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
                    {record.ticketType} {'>'} {record.subIssue}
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
        {/* The right-hand column: on the guide the customer snapshot (details, checks, tickets, network); on the ticket screen the workflow performed to get there. */}
        {/* The Customer Snapshot stays hidden until Service Selection is done: an MSISDN or a Service Type chosen, or the checks started (a customer with no line has nothing to choose). The guide takes the full width meanwhile. */}
        {step === 'ticket' ? (
          <PerformedWorkflowPanel record={record} draft={draft} accountNumber={context.accountNumber} />
        ) : serviceSelectionDone ? (
        <CustomerSnapshotPanel
          open={snapshotOpen}
          onToggle={() => setSnapshotOpen((o) => !o)}
          summary={record.summary}
          subSummary={record.subSummary}
          queryServiceType={record.queryServiceType}
          serviceType={draft.serviceType}
          customerId={draft.customerId}
          initial={context.data}
          msisdn={draft.msisdn}
          onViewTickets={onViewTickets}
        />
        ) : null}
      </div>

      {redirectType && <GuideDocumentDrawer ticketType={redirectType} guides={guides} current={record} topic={redirectTopic} onOpen={(id) => window.open(`${TROUBLE_TICKET_WORKFLOW_PATH}?customerId=${encodeURIComponent(draft.customerId)}&guide=${encodeURIComponent(id)}`, '_blank', 'noopener')} onClose={() => setRedirectType(undefined)} />}
      {accountCheck !== undefined && context.data && (
        <CustomerAccountPanel initial={context.data} actionText={s.steps[accountCheck]?.text ?? ''} msisdn={draft.msisdn} onClose={() => setAccountCheck(undefined)} />
      )}

      {/* No action is offered until Service Selection is done; Create Ticket waits for the checks to have run and the probing and every guided action to be complete. */}
      {step === 'guide' && serviceSelectionDone && (
        <PageFloatingBar>
          {troubleshootingDone && !checksPending(draft.diagnostics) && (
            <Button variant="secondary" onClick={openTicket}>
              Create Ticket
            </Button>
          )}
          <Button onClick={() => setResolving(true)}>Close Interaction</Button>
        </PageFloatingBar>
      )}
      {resolving && (
        <CloseInteractionDrawer
          open
          title={s.title}
          initial={closeInitial}
          facts={facts}
          activityTypes={closureConfig?.activityTypes ?? []}
          channels={closureConfig?.channels ?? []}
          contactRoles={closureConfig?.contactRoles ?? []}
          languages={closureConfig?.languages ?? []}
          resolutions={['Resolved']}
          topics={classificationChoices(closeIssues, undefined).topics}
          subTopicsOf={(topic) => classificationChoices(closeIssues, topic).subTopics}
          interactionTypes={interactionTypes}
          onClose={() => setResolving(false)}
          onSubmit={async (d) => {
            setResolving(false);
            await confirmResolved(d);
          }}
        />
      )}
      {step === 'ticket' && s.fields.length > 0 && (
        <PageFloatingBar>
          {!troubleshootingDone && (
            <span className="caption-secondary mr-auto" role="status">
              Complete Customer Probing and every Guided Action to create the ticket.
            </span>
          )}
          <Button type="submit" form={TICKET_FORM_ID} disabled={!troubleshootingDone || !ticketConfirmed || creating}>
            {creating ? 'Creating…' : 'Create Ticket'}
          </Button>
        </PageFloatingBar>
      )}
      {/* The action bar is fixed to the bottom of the page: this keeps the last of the page's content clear of it. */}
      <div className="floating-bar-gap" aria-hidden="true" />
    </div>
  );
}
