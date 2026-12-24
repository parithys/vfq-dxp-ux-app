import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button, Card, ErrorBanner, Spinner } from '@vfq-it-stack/dxp-ui';
import { Link, useNavigate } from '../../lib/router';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { canSeeCtiReferenceNumber } from '../../engines/agentPrivilegeEngine';
import { CHANNEL_OF_SOURCE, presentMsisdn, type CtiCallRecord } from '../../engines/presentMsisdn';
import { SHOW_DEMO_CONTENT } from '../../data/synthetic/syntheticMarker';
import { sameNumber } from '../../workspace/support/createTicketModel';
import { currentAgentId } from '../../stores/currentAgent';
import { canSeeQnomyTicketNumber } from '../../engines/agentPrivilegeEngine';
import { useAppSelector } from '../../stores/hooks';
import { buildGuideInteraction, listedGuides, newDraft } from './troubleshootingEngine';
import { draftKey } from './troubleshootingStore';
import { TroubleshootingWorkspace, type WorkspaceStep } from './TroubleshootingWorkspace';
import { useCustomerContext, useTroubleshootingCatalogue, type useTroubleshootingState } from './useTroubleshooting';
import type { JourneyDraft, JourneyHistoryEntry } from './troubleshootingTypes';
import { nextTicketId } from './ticketCreationModel';

const TICKET_DETAIL_PATH = '/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications';

/**
 * Runs one guide for a customer: loads the guide catalogue, starts the guide's draft and interaction when it opens, shows the guide workspace (its ticket screen when `step` is
 * 'ticket') and, when the guide ends, the outcome. With no guide to run it shows `fallback` (the page's own guide list). It is the one implementation of "open a guide for a
 * customer", used by the Troubleshoot Issue page and by Customer 360's "How can we help today?" - the caller owns where the step and the guide live (a URL, or component state).
 */
export function GuideRunner({
  customerId,
  guideId,
  step,
  onStep,
  onBack,
  onTicketType,
  backInHost,
  onViewTickets,
  store,
  customerBack,
  fallback,
}: {
  customerId: string | undefined;
  guideId: string | undefined;
  step: WorkspaceStep;
  onStep: (next: WorkspaceStep) => void;
  /** Leaves the guide for the list of guides. */
  onBack: () => void;
  /** Lists every issue of a Ticket Type. */
  onTicketType?: (ticketType: string) => void;
  /** The host shows the All Issues button itself (see TroubleshootingWorkspace). */
  backInHost?: boolean;
  /** Opens the customer's Tickets & Support tab, where the host has one (Customer 360). */
  onViewTickets?: () => void;
  /** The drafts and history, owned by the caller (one instance, so what the caller lists and what the guide saves are the same). */
  store: ReturnType<typeof useTroubleshootingState>;
  /** Where "Back to Customer 360" goes when a guide ends; omitted when the guide runs inside Customer 360 already. */
  customerBack?: string;
  fallback: ReactNode;
}) {
  const { catalogue, failed, retry } = useTroubleshootingCatalogue();
  const { state, putDraft, finish } = store;
  const navigate = useNavigate();
  const context = useCustomerContext(customerId);
  const [finished, setFinished] = useState<JourneyHistoryEntry>();

  const record = guideId ? catalogue?.records.find((r) => r.id === guideId) : undefined;
  const draft = customerId && guideId ? state.drafts[draftKey(customerId, guideId)] : undefined;
  // The line a new guide starts on: the customer's only line, else the number the customer is on - the Qnomy ticket's number at the counter (Retail Sales) or the call in progress
  // (Customer Care); the demo, with neither, treats the customer's own number as the one at the counter (the line Service Selection marks "At counter").
  const personaId = useAppSelector((st) => st.persona.activePersonaId);
  const kioskMobileNumber = useAppSelector((st) => st.qnomyQueue.kioskMobileNumber);
  const assignedQTicketId = useAppSelector((st) => st.qnomyQueue.assignedQTicketId);
  const ctiCalls = useEntityRecords<CtiCallRecord>('cti-calls');
  const takenTickets = useEntityRecords('trouble-tickets');
  const present = useMemo(
    () => presentMsisdn({ kioskMobileNumber, assignedQTicketId, calls: canSeeCtiReferenceNumber(personaId) ? ctiCalls : undefined, customerId }),
    [kioskMobileNumber, assignedQTicketId, ctiCalls, personaId, customerId],
  );
  const presentNumber = present?.msisdn ?? (SHOW_DEMO_CONTENT ? context.data?.customer.phone : undefined);
  const presentLine = presentNumber ? context.lines.find((l) => sameNumber(l.identifier, presentNumber))?.identifier : undefined;
  const defaultLine = context.msisdns.length === 1 ? context.msisdns[0] : presentLine;

  // A guide opened with no draft yet starts one: the system checks run as the guide opens when the line is known (the only one, or none to choose), otherwise once the agent selects the service.
  const { createRecord } = useEntityOps();
  const startedFor = useRef('');
  const agentId = useAppSelector((st) => st.auth.profile?.userId);
  // The interaction is created the moment the customer and the issue are known: the draft carries its id, and its record is saved with the guide's classification.
  useEffect(() => {
    if (draft) startedFor.current = '';
    if (!record || !customerId || context.loading || draft || finished) return;
    // One start per guide and customer (a re-run of the effect before the draft is stored must not create a second interaction).
    if (startedFor.current === `${customerId}|${record.id}`) return;
    startedFor.current = `${customerId}|${record.id}`;
    const base = newDraft(record, customerId, defaultLine, currentAgentId(), new Date(), !!defaultLine || context.msisdns.length === 0, context.lines.find((l) => l.identifier === defaultLine)?.tab);
    // A link straight to the ticket screen (`&step=ticket`) with no draft starts one that is ready for the ticket: the guide is recorded as Not Resolved, and the activity says it was opened directly.
    const direct: Partial<JourneyDraft> =
      step === 'ticket' ? { outcome: 'Not Resolved', ticketOpenedAt: new Date().toISOString(), ticketId: nextTicketId(new Set((takenTickets ?? []).map((t) => String(t.ticketId)))), activity: [...base.activity, { at: base.updatedAt, actor: currentAgentId(), event: 'Ticket screen opened directly', value: 'Not Resolved' }] } : {};
    const started: JourneyDraft = { ...base, ...direct, ...(present ? { startedFrom: present.source } : {}) };
    putDraft(started);
    void createRecord('customer-activities', buildGuideInteraction(record, started, { accountId: context.data?.accounts[0]?.accountId, channel: present ? CHANNEL_OF_SOURCE[present.source].channel : canSeeQnomyTicketNumber(personaId) ? 'Store' : 'Call Center', agentId }));
  }, [record, customerId, context.loading, context.data, draft, finished, defaultLine, context.msisdns.length, context.lines, putDraft, createRecord, personaId, agentId, present, step, takenTickets]);

  if (failed)
    return (
      <div className="stack">
        <ErrorBanner message="The troubleshooting guides could not be loaded." />
        <div>
          <Button variant="secondary" onClick={retry}>
            Try Again
          </Button>
        </div>
      </div>
    );
  if (!catalogue) return <Spinner label="Loading Troubleshooting Guides" />;
  if (finished) return <FinishedJourney entry={finished} customerBack={customerBack} onCatalogue={() => { setFinished(undefined); onBack(); }} />;
  if (guideId && !record)
    return (
      <Card className="p-5">
        <p role="alert" className="notice-warning p-3 body-text">
          Guide {guideId} is not in the catalogue.
        </p>
        <div className="actions-end mt-3">
          <Button variant="secondary" onClick={onBack}>
            All Issues
          </Button>
        </div>
      </Card>
    );
  if (record && customerId && draft)
    return (
      <TroubleshootingWorkspace
        key={`${customerId}|${record.id}|${draft.startedAt}`}
        record={record}
        draft={draft}
        context={context}
        step={step}
        onStep={onStep}
        onDraft={putDraft}
        onFinish={(entry) => {
          finish(entry);
          setFinished(entry);
          // A ticket that was raised opens; the outcome card stays only for a guide that ended without one.
          if (entry.ticketId) navigate(`${TICKET_DETAIL_PATH}?id=${encodeURIComponent(entry.ticketId)}`);
        }}
        onBack={onBack}
        onTicketType={onTicketType}
        backInHost={backInHost}
        onViewTickets={onViewTickets}
        guides={listedGuides(catalogue.records)}
      />
    );
  if (record && customerId) return <Spinner label="Running System Checks" />;
  return <>{fallback}</>;
}

function FinishedJourney({ entry, customerBack, onCatalogue }: { entry: JourneyHistoryEntry; customerBack?: string; onCatalogue: () => void }) {
  return (
    <Card className="p-6">
      <div role="status" className="notice-success p-4">
        <p className="title title-sm">{entry.ticketId ? `Ticket ${entry.ticketId} created` : entry.outcome === 'Resolved' ? 'Resolution recorded' : 'Interaction closed'}</p>
        <p className="body-text mt-1">
          {entry.title} · {entry.outcome}
          {entry.ticketId
            ? '. The ticket carries the system checks, the customer’s answers, the guided actions and the guide record it came from.'
            : '. The checks, answers and actions are kept in this customer’s troubleshooting history.'}
        </p>
      </div>
      <div className="actions-end mt-4">
        <Button variant="secondary" onClick={onCatalogue}>
          Back to Guides
        </Button>
        {customerBack && (
          <Link to={customerBack} className="btn btn-secondary btn-md">
            Back to Customer 360
          </Link>
        )}
        {entry.ticketId && (
          <Link to={`${TICKET_DETAIL_PATH}?id=${entry.ticketId}`} className="btn btn-primary btn-md">
            Open Ticket
          </Link>
        )}
      </div>
    </Card>
  );
}
