import { useEffect, useMemo, useRef, useState } from 'react';
import { startAtTop } from '../../navigation/useRouteScroll';
import { Button, Card, CHEVRON_LEFT, EntityMissing, ErrorBanner, Icon, PageHeader, Spinner } from '@vfq-it-stack/dxp-ui';
import { Link, useNavigate, useSearchParams } from '../../lib/router';
import { useEntityOps, useEntityRecords, useKindPending } from '../../services/entityHooks';
import { useRestrictedCustomers } from '../../hooks/useRestrictedCustomers';
import { RestrictedCustomerNotice } from '../../components/patterns/RestrictedCustomerNotice';
import { currentAgentId } from '../../stores/currentAgent';
import { buildGuideInteraction, listedGuides, newDraft } from './troubleshootingEngine';
import { canSeeQnomyTicketNumber } from '../../engines/agentPrivilegeEngine';
import { useAppSelector } from '../../stores/hooks';
import { draftKey } from './troubleshootingStore';
import { TroubleshootingCatalogueView } from './TroubleshootingCatalogueView';
import { TroubleshootingWorkspace, type WorkspaceStep } from './TroubleshootingWorkspace';
import { useCustomerContext, useTroubleshootingCatalogue, useTroubleshootingState } from './useTroubleshooting';
import type { JourneyHistoryEntry } from './troubleshootingTypes';

const TICKET_DETAIL_PATH = '/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications';

interface CustomerSummary {
  customerId: string;
  name?: string;
}

/**
 * Troubleshoot Issue: find a guide in the Trouble Ticket Guide catalogue (all 404 records), run it for the customer, and either record the
 * resolution or raise a ticket from the guide's template. Opened from Customer 360 > Tickets & Support > Create Ticket with `?customerId=`;
 * `&guide=TT-nnn` opens a guide, `&step=ticket` its ticket screen (for an outcome that needs a ticket), `&type=` pre-filters the catalogue by ticket type.
 */
export function TroubleTicketWorkflowPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const customerId = params.get('customerId') ?? undefined;
  const guideId = params.get('guide') ?? undefined;
  const step: WorkspaceStep = params.get('step') === 'ticket' ? 'ticket' : 'guide';
  const typeFilter = params.get('type') ?? undefined;

  const records = useEntityRecords('customers');
  const customersPending = useKindPending('customers');
  const customer = useMemo(
    () => (customerId ? ((records ?? []) as unknown as CustomerSummary[]).find((c) => c.customerId === customerId) : undefined),
    [records, customerId],
  );
  const guard = useRestrictedCustomers();
  const { catalogue, failed, retry } = useTroubleshootingCatalogue();
  const { state, health, putDraft, dropDraft, finish } = useTroubleshootingState();
  const context = useCustomerContext(customer?.customerId);
  const [finished, setFinished] = useState<JourneyHistoryEntry>();

  const record = guideId ? catalogue?.records.find((r) => r.id === guideId) : undefined;
  const draft = customerId && guideId ? state.drafts[draftKey(customerId, guideId)] : undefined;
  const defaultLine = context.msisdns.length === 1 ? context.msisdns[0] : undefined;

  // A guide opened by link (or after Start Over) with no draft yet starts one: the system checks run as the guide opens when the line is known (the only one, or none to choose), otherwise once the agent selects the service.
  const { createRecord } = useEntityOps();
  const startedFor = useRef('');
  const personaId = useAppSelector((st) => st.persona.activePersonaId);
  const agentId = useAppSelector((st) => st.auth.profile?.userId);
  // The interaction is created the moment the customer and the issue are known: the draft carries its id, and its record is saved with the guide's classification.
  useEffect(() => {
    if (draft) startedFor.current = '';
    if (!record || !customerId || context.loading || draft || finished) return;
    // One start per guide and customer (a re-run of the effect before the draft is stored must not create a second interaction).
    if (startedFor.current === `${customerId}|${record.id}`) return;
    startedFor.current = `${customerId}|${record.id}`;
    const started = newDraft(record, customerId, defaultLine, currentAgentId(), new Date(), !!defaultLine || context.msisdns.length === 0, context.lines.find((l) => l.identifier === defaultLine)?.tab);
    putDraft(started);
    void createRecord('customer-activities', buildGuideInteraction(record, started, { accountId: context.data?.accounts[0]?.accountId, channel: canSeeQnomyTicketNumber(personaId) ? 'Store' : 'Call Center', agentId }));
  }, [record, customerId, context.loading, context.data, draft, finished, defaultLine, context.msisdns.length, context.lines, putDraft, createRecord, personaId, agentId]);

  if (customerId && !customer) {
    return <EntityMissing what="customer" loading={customersPending} backTo="/customer-search" backLabel="Back to Customer Search" />;
  }

  const back = customer ? `/customer/${customer.customerId}` : '/';
  const openGuide = (id: string) => {
    setFinished(undefined);
    setParams({ ...(customerId ? { customerId } : {}), guide: id });
    // A guide is a different screen behind the same path: it opens at its top, not where the list was scrolled to.
    startAtTop();
  };
  // The ticket is the guide's next screen behind the same path (`&step=ticket`): the browser's Back returns to the guide, and it opens at its top.
  const openStep = (next: WorkspaceStep) => {
    if (!guideId) return;
    setParams({ ...(customerId ? { customerId } : {}), guide: guideId, ...(next === 'ticket' ? { step: 'ticket' } : {}) });
    startAtTop();
  };
  const openCatalogue = (ticketType?: string) => {
    setFinished(undefined);
    setParams({ ...(customerId ? { customerId } : {}), ...(ticketType ? { type: ticketType } : {}) });
  };
  const blocked = !!customerId && guard.ready && guard.isRestricted(customerId);

  let body;
  if (blocked) body = <RestrictedCustomerNotice backTo="/customer-search" backLabel="Back to Customer Search" />;
  else if (failed)
    body = (
      <div className="stack">
        <ErrorBanner message="The troubleshooting guides could not be loaded." />
        <div>
          <Button variant="secondary" onClick={retry}>
            Try Again
          </Button>
        </div>
      </div>
    );
  else if (!catalogue) body = <Spinner label="Loading Troubleshooting Guides" />;
  else if (finished) body = <FinishedJourney entry={finished} customerBack={back} onCatalogue={() => openCatalogue()} />;
  else if (guideId && !record)
    body = (
      <Card className="p-5">
        <p role="alert" className="notice-warning p-3 body-text">
          Guide {guideId} is not in the catalogue.
        </p>
        <div className="actions-end mt-3">
          <Button variant="secondary" onClick={() => openCatalogue()}>
            All Guides
          </Button>
        </div>
      </Card>
    );
  else if (record && customerId && draft)
    body = (
      <TroubleshootingWorkspace
        key={`${customerId}|${record.id}|${draft.startedAt}`}
        record={record}
        draft={draft}
        context={context}
        step={step}
        onStep={openStep}
        onDraft={putDraft}
        onFinish={(entry) => {
          finish(entry);
          setFinished(entry);
        }}
        onReset={() => dropDraft(customerId, record.id)}
        onBack={() => openCatalogue()}
        guides={listedGuides(catalogue?.records ?? [])}
        onOpenGuide={openGuide}
      />
    );
  else if (record && customerId) body = <Spinner label="Running System Checks" />;
  else
    body = (
      <>
        {!customerId && (
          <p role="status" className="notice-info mb-4 p-3 body-text">
            Browse the guides here. To run one, open the customer in Customer 360 and choose Tickets &amp; Support &gt; Create Ticket.
          </p>
        )}
        <TroubleshootingCatalogueView
          key={typeFilter ?? 'all'}
          catalogue={catalogue}
          drafts={Object.values(state.drafts).filter((d) => d.customerId === customerId)}
          initialTicketType={typeFilter}
          onStart={(id) => (customerId ? openGuide(id) : navigate('/customer-search'))}
        />
      </>
    );

  return (
    <div className="p-8">
      <PageHeader
        bleed
        level={1}
        title="Troubleshoot Issue"
        description={customer ? `${customer.name ?? customer.customerId} · ${customer.customerId}` : 'No customer selected'}
        actions={
          <Button variant="secondary" onClick={() => navigate(back)}>
            <Icon path={CHEVRON_LEFT} className="icon-xs" />
            {customer ? 'Back to Customer 360' : 'Back to Dashboard'}
          </Button>
        }
      />
      {health !== 'ok' && (
        <p role="status" className="notice-warning mb-4 p-3 body-text">
          {health === 'unavailable'
            ? 'Browser storage is unavailable: this session continues in memory and drafts will not survive a refresh.'
            : 'Saved troubleshooting drafts on this device could not be read and were set aside; new work is saved normally.'}
        </p>
      )}
      {body}
    </div>
  );
}

function FinishedJourney({ entry, customerBack, onCatalogue }: { entry: JourneyHistoryEntry; customerBack: string; onCatalogue: () => void }) {
  return (
    <Card className="p-6">
      <div role="status" className="notice-success p-4">
        <p className="title title-sm">{entry.ticketId ? `Ticket ${entry.ticketId} created` : 'Resolution recorded'}</p>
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
        <Link to={customerBack} className="btn btn-secondary btn-md">
          Back to Customer 360
        </Link>
        {entry.ticketId && (
          <Link to={`${TICKET_DETAIL_PATH}?id=${entry.ticketId}`} className="btn btn-primary btn-md">
            Open Ticket
          </Link>
        )}
      </div>
    </Card>
  );
}
