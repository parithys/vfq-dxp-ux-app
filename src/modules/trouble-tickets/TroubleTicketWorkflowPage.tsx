import { useEffect, useMemo } from 'react';
import { startAtTop } from '../../navigation/useRouteScroll';
import { Button, CHEVRON_LEFT, EntityMissing, Icon, PageHeader } from '@vfq-it-stack/dxp-ui';
import { useNavigate, useSearchParams } from '../../lib/router';
import { draftKey } from './troubleshootingStore';
import { useEntityRecords, useKindPending } from '../../services/entityHooks';
import { useRestrictedCustomers } from '../../hooks/useRestrictedCustomers';
import { RestrictedCustomerNotice } from '../../components/patterns/RestrictedCustomerNotice';
import { TroubleshootingCatalogueView } from './TroubleshootingCatalogueView';
import type { WorkspaceStep } from './TroubleshootingWorkspace';
import { GuideRunner } from './GuideRunner';
import { parseSnapshot, queryFlowKey } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { useTroubleshootingCatalogue, useTroubleshootingState } from './useTroubleshooting';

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
  const { catalogue } = useTroubleshootingCatalogue();
  const store = useTroubleshootingState();
  const { state, health } = store;
  const ticketId = customerId && guideId ? state.drafts[draftKey(customerId, guideId)]?.ticketId : undefined;

  // For a customer, only the ticket step lives on this page: the guide itself (and the list of issues) is Customer 360's Overview. A link to any other state of this page - a guide, the
  // list - goes there instead, with the guide chosen so the Overview opens it where it was.
  useEffect(() => {
    if (!customerId || step === 'ticket') return;
    try {
      // The search that led to the guide stays with it: only the chosen issue is set.
      const key = queryFlowKey(customerId);
      if (guideId) sessionStorage.setItem(key, JSON.stringify({ ...parseSnapshot(sessionStorage.getItem(key)), issueId: guideId }));
    } catch {
      /* storage blocked: the Overview simply opens at its search */
    }
    navigate(`/customer/${encodeURIComponent(customerId)}`, { replace: true, state: { navKey: 'customer-search' } });
  }, [customerId, step, guideId, navigate]);

  if (customerId && !customer) {
    return <EntityMissing what="customer" loading={customersPending} backTo="/customer-search" backLabel="Back to Customer Search" />;
  }

  const back = customer ? `/customer/${customer.customerId}` : '/';
  const openGuide = (id: string) => {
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
    setParams({ ...(customerId ? { customerId } : {}), ...(ticketType ? { type: ticketType } : {}) });
  };
  const blocked = !!customerId && guard.ready && guard.isRestricted(customerId);

  const list = catalogue && (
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
  const body = blocked ? (
    <RestrictedCustomerNotice backTo="/customer-search" backLabel="Back to Customer Search" />
  ) : (
    <GuideRunner
      key={`${customerId ?? ''}|${guideId ?? ''}`}
      customerId={customerId}
      guideId={guideId}
      step={step}
      onStep={openStep}
      onBack={() => openCatalogue()}
      onTicketType={(type) => openCatalogue(type)}
      store={store}
      customerBack={back}
      fallback={list}
    />
  );

  return (
    <div className="p-8">
      <PageHeader
        bleed
        level={1}
        title={step === 'ticket' ? (ticketId ? `Create Ticket ${ticketId}` : 'Create Ticket') : 'Troubleshoot Issue'}
        description={customer ? `${customer.name ?? customer.customerId} · ${customer.customerId}` : 'No customer selected'}
        actions={
          // The Create Ticket step has its own Back to Troubleshooting; one back button there.
          step === 'ticket' ? undefined : (
            <Button variant="secondary" onClick={() => navigate(back)}>
              <Icon path={CHEVRON_LEFT} className="icon-xs" />
              {customer ? 'Back to Customer 360' : 'Back to Dashboard'}
            </Button>
          )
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
