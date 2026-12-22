import { useEffect, useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useKeptState } from './useKeptState';
import { Badge, Button, Card, CHEVRON_DOWN, CHEVRON_RIGHT, Icon, PanelIcon, REFRESH } from '@vfq-it-stack/dxp-ui';
import { Link } from '../../lib/router';
import { IC } from '../../workspace/customer360/sections/c360KitModel';
import { formatDateTime } from '../../lib/format';
import { getCustomer360, type Customer360Data } from '../../engines/customer360Engine';
import { listEntities } from '../../services/entityOps';
import { badgeVariantFor } from '../../lib/statusTone';
import { stripCountryCode, toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { possibleDuplicateTickets, queryTypeOfGuide, showsNetworkDetails, snapshotSectionKeys, ticketModifiedAt, recentTicketsOfLine, RECENT_TICKET_LIMIT } from './customerSnapshotModel';
import { useNetworkCategories } from './useTroubleshooting';
import { useQueryIssueCatalogue } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { lineDetailsOf, resolvePreviewRule } from '../../workspace/customer360/queryFlow/lineDetailsModel';
import type { LineDetails } from '../../workspace/customer360/queryFlow/lineDetailsModel';
import { makePreviewResolver } from '../../workspace/customer360/queryFlow/previewFieldResolver';
import { useActiveServices } from '../trouble-ticketing-complaints/screens/useCustomerMobileNumbers';
import { useEntityOps, useEntityRecords, useReloadEntities } from '../../services/entityHooks';
import type { EntityKind } from '../../services/types';
import { useSubmit } from '../../hooks/useSubmit';
import { useTicketRules } from '../../workspace/support/ticketRules';
import { fetchCaptures, keepWithEarlier } from '../trouble-ticketing-complaints/networkDetailsModel';
import type { ExternalSystemRecord, NetworkCapture } from '../trouble-ticketing-complaints/networkDetailsModel';

type Rec = Record<string, unknown>;
const NOT_AVAILABLE = 'Not available';
const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));
const TICKET_PATH = '/trouble-ticketing-complaints/ticket-homepage';

/** The sections of the snapshot, in order: each has a row in the open panel and an icon in the folded strip. */
/** The lists the snapshot reads through hooks (the account's services, the line details, the bell notifications): a Refresh reads each again. */
const REFRESHED_KINDS: EntityKind[] = ['customers', 'accounts', 'installed-assets', 'gigahome-osntv-subscriptions', 'iptv-stb-bundles', 'smart-devices', 'ticket-line-details', 'bell-notifications'];

const SECTIONS = [
  { key: 'details', title: 'Relevant Details', icon: IC.clipboard },
  { key: 'tickets', title: 'Recent Tickets', icon: IC.headset },
  { key: 'network', title: 'Network Details', icon: IC.globe },
] as const;
type SectionKey = (typeof SECTIONS)[number]['key'];

/**
 * One section of the snapshot, as a row like the Journey Summary's: its icon, its title and a chevron that folds it open or shut on its own. Folding one never touches
 * another or the panel's width. A section's own action (Fetch Network Details) sits at the row's right. Folded content is hidden, not removed.
 */
function SnapshotSection({
  id,
  title,
  icon,
  open,
  onToggle,
  action,
  children,
}: {
  id: SectionKey;
  title: string;
  icon: string;
  open: boolean;
  onToggle: () => void;
  action?: ReactNode;
  children: ReactNode;
}) {
  const bodyId = useId();
  return (
    <section id={`snapshot-${id}`} className="divider-bottom">
      <div className="snapshot-row">
        <button type="button" className="row gap-3 text-left focus-ring snapshot-row-button" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
          <Icon path={icon} className="icon-md text-secondary" />
          <span className="title title-sm">{title}</span>
          <Icon path={open ? CHEVRON_DOWN : CHEVRON_RIGHT} className="icon-sm" />
        </button>
        {action}
      </div>
      <div id={bodyId} className="snapshot-body" hidden={!open}>
        {children}
      </div>
    </section>
  );
}

function Rows({ rows }: { rows: { label: string; value: string | undefined }[] }) {
  return (
    <dl className="data-rows-ruled">
      {rows.map((r) => (
        <div key={r.label} className="split-top gap-4 data-row body-text">
          <dt className="text-secondary">{r.label}</dt>
          <dd className={r.value === undefined ? 'value-right text-muted' : 'value-right font-semibold'}>{r.value === undefined ? NOT_AVAILABLE : stripCountryCode(r.value)}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The customer snapshot of a guide, in the page's right-hand column: the customer details the guide's query issue and the chosen service type call for (the Auto-Fetch
 * rule), the guide's System Checks, the line's recent tickets under the same Query Category when there are any (a possible duplicate), and the network details the agent can fetch. Every value is read
 * from the customer's own records; one with no source reads "Not available" (nothing is invented). Refresh reads the customer again.
 */
export function CustomerSnapshotPanel({
  summary,
  subSummary,
  queryServiceType,
  serviceType: chosenServiceType,
  customerId,
  initial,
  msisdn,
  interactionId,
  onViewTickets,
  open,
  onToggle,
}: {
  /** The guide's Summary and Sub-Summary (Trouble Ticket Guide workbook): they name the query issue, so its Query Type. */
  summary: string;
  subSummary: string;
  /** The guide's Query Service Type (Trouble Ticket Guide workbook): with the Query Type it picks the Relevant Details. */
  queryServiceType: string;
  /** The Service Type the agent selected in Service Selection, if any: it takes the place of the guide's own for the rule. */
  serviceType?: string;
  customerId: string;
  initial: Customer360Data | undefined;
  msisdn: string | undefined;
  /** The interaction the troubleshooting belongs to: what the agent saves from the Network Details is kept on it. */
  interactionId?: string;
  /** Opens the customer's Tickets & Support tab (all their tickets), when the host has one; without it no View All is offered. */
  onViewTickets?: () => void;
  /** Open: the full snapshot. Folded: a slim strip in the same row with only the button that opens it, and the guide takes the width. */
  open: boolean;
  onToggle: () => void;
}) {
  // What a Refresh read, in place of what the guide loaded; kept only for this customer.
  const [fresh, setFresh] = useState<Customer360Data | undefined>();
  const data = fresh?.customer.customerId === customerId ? fresh : initial;
  const [refreshedAt, setRefreshedAt] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);
  // Which sections are folded: each on its own, kept while the whole panel is folded to its strip. Network Details starts folded: opening it is what retrieves the data.
  const [folded, setFolded] = useKeptState<Partial<Record<SectionKey, boolean>>>(interactionId && `${interactionId}:snapshot-folded`, { network: true });
  const toggle = (k: SectionKey) => setFolded((f) => ({ ...f, [k]: !f[k] }));
  // A section's own action opens the section it belongs to, so its result is in view.
  const expand = (k: SectionKey) => setFolded((f) => ({ ...f, [k]: false }));
  const isOpen = (k: SectionKey) => !folded[k];
  const rules = useTicketRules();
  const systems = rules?.externalSystems ?? [];
  const [records, setRecords] = useState<ExternalSystemRecord[]>([]);
  const [fetchedFor, setFetchedFor] = useKeptState<{ msisdn: string; captures: NetworkCapture[]; saved: boolean } | null>(interactionId && `${interactionId}:snapshot-network`, null);
  // A fetch belongs to the line it was made for: choosing another line shows none.
  const fetched = fetchedFor && fetchedFor.msisdn === msisdn ? fetchedFor.captures : null;
  const fetchSaved = !!fetchedFor && fetchedFor.msisdn === msisdn && fetchedFor.saved;
  const setFetched = (captures: NetworkCapture[] | null) => setFetchedFor(captures && msisdn ? { msisdn, captures, saved: false } : null);
  useEffect(() => {
    void listEntities<ExternalSystemRecord>('external-system-data').then(setRecords);
  }, []);

  // The customer's tickets of the last three months; the duplicates (this line, this Query Category) are picked below, once the guide's category is known.
  const recentTickets = useMemo(() => {
    if (!data) return [];
    const since = new Date(refreshedAt.getTime() - 92 * 24 * 3600 * 1000).toISOString();
    return (data.tickets as Rec[]).filter((t) => String(t.createdAt ?? '') >= since).sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
  }, [data, refreshedAt]);

  // The customer details the guide's issue calls for: the Auto-Fetch rule (Auto-Fetch-Requirements.xlsx) for the issue's Query Type and Service Type, resolved from the customer's
  // records exactly as the query flow's Preview reads them. No Query Type, or no rule for the pair, means no details are shown: nothing falls back to a generic set.
  const services = useActiveServices(customerId);
  const service = msisdn ? services.find((x) => x.identifier === msisdn) : undefined;
  const catalogue = useQueryIssueCatalogue();
  const networkCategories = useNetworkCategories();
  const category = catalogue ? queryTypeOfGuide(catalogue.issues, { summary, subSummary }) : undefined;
  // The Relevant Details wait for the agent's selection: an MSISDN, a Service Type, or both. The rule is for the Service Type they chose, else the guide's own.
  const selected = !!msisdn || !!chosenServiceType;
  const serviceType = chosenServiceType || queryServiceType || undefined;
  const rule = catalogue && category && serviceType ? resolvePreviewRule(catalogue, category, serviceType) : undefined;
  const lineDetailRecords = useEntityRecords<LineDetails>('ticket-line-details');
  const bellRecords = useEntityRecords<{ customerId?: string; status?: string; message?: string; publishedAt?: string; expiresAt?: string }>('bell-notifications');
  const ruleRows = useMemo(() => {
    if (!data || !rule) return undefined;
    const { resolveField } = makePreviewResolver({
      data,
      service,
      services,
      lineDetails: lineDetailsOf(lineDetailRecords, service?.identifier),
      bellNotifications: bellRecords?.filter((b) => b.customerId === customerId),
      now: refreshedAt.toISOString(),
    });
    return rule.fields.map((f) => ({ label: f, value: resolveField(f) }));
  }, [data, rule, service, services, lineDetailRecords, bellRecords, customerId, refreshedAt]);
  const duplicates = useMemo(() => possibleDuplicateTickets(recentTickets as (Rec & { msisdns?: string[] })[], msisdn, category), [recentTickets, msisdn, category]);
  // The Recent Tickets section: this line's tickets of the last six months, newest first; the first three are listed.
  const lineTickets = useMemo(() => recentTicketsOfLine((data?.tickets ?? []) as (Rec & { msisdns?: string[] })[], msisdn, refreshedAt), [data, msisdn, refreshedAt]);
  const duplicateIds = new Set(duplicates.map((t) => String(t.ticketId)));
  const shownKeys: SectionKey[] = snapshotSectionKeys(selected, showsNetworkDetails(category, networkCategories));
  const shown = SECTIONS.filter((sec) => shownKeys.includes(sec.key));
  const allOpen = shownKeys.every((k) => !folded[k]);

  // What was fetched is shown first, and the agent decides: Save keeps it on the interaction (every saved fetch stays, the earlier ones too), Discard drops it.
  const { updateRecord } = useEntityOps();
  const activities = useEntityRecords<{ activityNumber?: string; externalSystemDetails?: NetworkCapture[] }>('customer-activities');
  const { run: saveFetched, pending: savingFetched } = useSubmit(async () => {
    if (!interactionId || !fetched) return;
    const earlier = activities?.find((a) => a.activityNumber === interactionId)?.externalSystemDetails;
    await updateRecord('customer-activities', 'activityNumber', interactionId, { externalSystemDetails: keepWithEarlier(earlier, fetched) });
    setFetchedFor((f) => (f ? { ...f, saved: true } : f));
  });
  const reload = useReloadEntities();
  const refresh = async () => {
    setRefreshing(true);
    try {
      // Every source the snapshot reads is read again, not the cached lists: the customer's records, the line details and bell notifications behind the Relevant Details, the services
      // of the account, and the external systems' data. A network fetch already made for the line is made again from them.
      await Promise.all(REFRESHED_KINDS.map((k) => reload(k)));
      const systemRecords = await listEntities<ExternalSystemRecord>('external-system-data', { fresh: true });
      setRecords(systemRecords);
      if (fetchedFor && msisdn) setFetched(fetchCaptures(systemRecords, msisdn, systems));
      setFresh(await getCustomer360(customerId, { fresh: true }));
      setRefreshedAt(new Date());
    } finally {
      setRefreshing(false);
    }
  };

  if (!open)
    return (
      <aside id="customer-snapshot" className="split-pane-side split-pane-half" aria-label="Customer snapshot">
        <Card className="snapshot-strip">
          <Button variant="ghost" size="icon-sm" aria-label="Expand Customer Snapshot" aria-expanded={false} aria-controls="customer-snapshot" onClick={onToggle}>
            <PanelIcon expanded={false} className="size-6 -scale-x-100" />
          </Button>
          {shown.map((sec) => (
            <Button
              key={sec.key}
              variant="ghost"
              size="icon-sm"
              aria-label={`Open ${sec.title}`}
              title={sec.title}
              onClick={() => {
                setFolded((f) => ({ ...f, [sec.key]: false }));
                onToggle();
                // Scroll only the snapshot's own column to the section, never the page.
                setTimeout(() => {
                  const column = document.querySelector('.snapshot-scroll');
                  const target = document.getElementById(`snapshot-${sec.key}`);
                  if (column && target) column.scrollTo({ top: target.offsetTop - (column as HTMLElement).offsetTop });
                }, 0);
              }}
            >
              <Icon path={sec.icon} className="icon-md" />
            </Button>
          ))}
        </Card>
      </aside>
    );
  const meta = (k: SectionKey) => SECTIONS.find((x) => x.key === k)!;
  // Network Details are retrieved on demand: when the agent opens the section (or presses the button again for a fresh read), for the chosen line.
  const fetchNetwork = () => {
    if (msisdn && systems.length > 0) setFetched(fetchCaptures(records, msisdn, systems));
  };
  const onSectionToggle = (k: SectionKey) => {
    if (k === 'network' && !isOpen(k) && !fetched) fetchNetwork();
    toggle(k);
  };
  const section = (k: SectionKey, children: ReactNode, action?: ReactNode, title: string = meta(k).title) =>
    !shownKeys.includes(k) ? null : (
    <SnapshotSection id={k} title={title} icon={meta(k).icon} open={isOpen(k)} onToggle={() => onSectionToggle(k)} action={action}>
      {children}
    </SnapshotSection>
  );
  return (
    <aside id="customer-snapshot" className="split-pane-side split-pane-half snapshot-aside" aria-label="Customer snapshot">
      <Card className="snapshot-card">
        <div className="snapshot-head">
          <span className="snapshot-head-tile" aria-hidden="true">
            <Icon path={IC.clipboard} className="icon-md" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="title title-md snapshot-head-title">Customer Snapshot</h2>
          </div>
          <Button variant="ghost" size="icon-sm" className="snapshot-head-toggle" aria-label="Collapse Customer Snapshot" aria-expanded aria-controls="customer-snapshot" onClick={onToggle}>
            <PanelIcon expanded className="size-6 -scale-x-100" />
          </Button>
        </div>
        {!data ? (
          <p className="caption-muted p-5">Loading the customer…</p>
        ) : (
          <div className="snapshot-scroll">
            {/* Expand or collapse every section at once: Collapse All when every shown section is open, Expand All otherwise. */}
            <div className="snapshot-all-row">
              <Button variant="link" className="link" onClick={() => setFolded(Object.fromEntries(shownKeys.map((k) => [k, allOpen])))}>
                {allOpen ? 'Collapse All' : 'Expand All'}
              </Button>
            </div>
            {section(
              'details',
              <div className="stack gap-3">
                {catalogue && !rule && (
                  <p className="caption-muted" aria-live="polite">
                    {!category
                      ? 'This issue has no Query Type in the guide data, so no Relevant Details apply.'
                      : !serviceType
                        ? 'This issue has no Service Type in the guide data, so no Relevant Details apply.'
                        : `No Relevant Details are defined for ${category} with ${serviceType}.`}
                  </p>
                )}
                {ruleRows && <Rows rows={ruleRows} />}
              </div>,
              <Button variant="secondary" size="sm" onClick={() => {
                  expand('details');
                  void refresh();
                }}
                disabled={refreshing}
              >
                <Icon path={REFRESH} className="icon-sm" />
                {refreshing ? 'Refreshing…' : 'Refresh'}
              </Button>,
            )}
            {section(
              'tickets',
              !msisdn ? (
                <p className="caption-muted">Select a line in Service Selection to see its recent tickets.</p>
              ) : lineTickets.length === 0 ? (
                <p className="caption-muted">No ticket in the last six months names {toLocalMsisdn(msisdn)}.</p>
              ) : (
                <div className="stack gap-2">
                  {lineTickets.slice(0, RECENT_TICKET_LIMIT).map((t) => (
                    <div key={String(t.ticketId)} className="card p-3 stack gap-2">
                      <div className="split-top gap-3">
                        <Link className="link font-semibold" to={`${TICKET_PATH}?id=${encodeURIComponent(String(t.ticketId))}`}>
                          {String(t.ticketId)}
                        </Link>
                        <Badge variant={badgeVariantFor(String(t.status ?? ''))}>{String(t.status ?? '')}</Badge>
                      </div>
                      <p className="body-text font-semibold">{stripCountryCode(text(t.actualIssue) ?? text(t.category) ?? NOT_AVAILABLE)}</p>
                      {duplicateIds.has(String(t.ticketId)) && <Badge variant="warning">Possible Duplicate</Badge>}
                      <dl className="fields-2 caption-secondary">
                        {[
                          ['Date Opened', t.createdAt ? formatDateTime(String(t.createdAt)) : undefined],
                          ['Opened By', text(t.createdBy)],
                          ['Date Modified', ticketModifiedAt(t as Parameters<typeof ticketModifiedAt>[0]) ? formatDateTime(String(ticketModifiedAt(t as Parameters<typeof ticketModifiedAt>[0]))) : undefined],
                          ['Team Name', text(t.queue)],
                          ['Current Owner', text(t.assignedTo)],
                          ['Resolution Description', text(t.resolutionCode)],
                        ].map(([k, v]) => (
                          <div key={k}>
                            <dt>{k}</dt>
                            <dd className="text-fg">{v ?? '—'}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
              ),
              onViewTickets && (
                <Button variant="secondary" size="sm" onClick={onViewTickets}>
                  View All
                </Button>
              ),
              `Recent Tickets (${msisdn ? lineTickets.length : 0})`,
            )}
            {section(
              'network',
              <>
              {!fetched ? (
                <p className="caption-muted">
                  {msisdn ? `Not fetched yet for ${toLocalMsisdn(msisdn)}. One click fetches all configured systems (${systems.length}).` : 'Select a line in Service Selection to fetch its network details.'}
                </p>
              ) : (
                <div className="stack gap-4">
                  {fetched.map((c) => (
                    <div key={c.system} className="card overflow-hidden">
                      <p className="caption-strong divider-bottom snapshot-system-head">{c.system}</p>
                      {Object.keys(c.fields).length === 0 ? (
                        <p className="caption-muted p-3">This system returned nothing for {toLocalMsisdn(c.identifier)}.</p>
                      ) : (
                        <dl className="data-rows-ruled px-3 pb-1">
                          {Object.entries(c.fields).map(([k, v]) => (
                            <div key={k} className="split-top gap-4 data-row">
                              <dt className="text-secondary">{k}</dt>
                              <dd className="value-right">{typeof v === 'string' ? stripCountryCode(v) : v}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  ))}
                  {fetchSaved ? (
                    <p className="caption-muted" role="status">
                      Saved to this interaction.
                    </p>
                  ) : (
                    <div className="stack gap-2">
                      <p className="caption-muted">Not saved yet. Save keeps these details on the interaction; Discard drops them.</p>
                      <div className="actions-end">
                        <Button variant="secondary" size="sm" disabled={savingFetched} onClick={() => setFetchedFor(null)}>
                          Discard
                        </Button>
                        <Button size="sm" disabled={savingFetched || !interactionId} onClick={() => void saveFetched()}>
                          {savingFetched ? 'Saving…' : 'Save'}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              </>,
              <Button variant="secondary" size="sm" disabled={!msisdn || systems.length === 0} onClick={() => {
                  expand('network');
                  fetchNetwork();
                }}
              >
                Fetch Network Details
              </Button>,
            )}
          </div>
        )}
      </Card>
    </aside>
  );
}
