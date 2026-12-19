import { useEffect, useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Badge, Button, Card, CHEVRON_DOWN, CHEVRON_RIGHT, Icon, PanelIcon, REFRESH } from '@vfq-it-stack/dxp-ui';
import { Link } from '../../lib/router';
import { IC, fmtDate } from '../../workspace/customer360/sections/c360KitModel';
import { formatDateTime } from '../../lib/format';
import { getCustomer360, type Customer360Data } from '../../engines/customer360Engine';
import { listEntities } from '../../services/entityOps';
import { badgeVariantFor, isClosedTicket, orderBucket } from '../../lib/statusTone';
import { qar } from '../../workspace/customer360/sections/c360KitModel';
import { overallCreditLimitOf } from '../../workspace/customer360/creditLimitView';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { queryIssueForGuide, snapshotSectionKeys } from './customerSnapshotModel';
import { useQueryIssueCatalogue, serviceTypeLabel } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { lineDetailsOf, noRuleMessage, resolvePreviewRule } from '../../workspace/customer360/queryFlow/lineDetailsModel';
import type { LineDetails } from '../../workspace/customer360/queryFlow/lineDetailsModel';
import { groupPreviewRows, makePreviewResolver } from '../../workspace/customer360/queryFlow/previewFieldResolver';
import { useActiveServices } from '../trouble-ticketing-complaints/screens/useCustomerMobileNumbers';
import { useEntityRecords } from '../../services/entityHooks';
import { sameNumber } from '../../workspace/support/createTicketModel';
import { useTicketRules } from '../../workspace/support/ticketRules';
import { ticketServiceIdentifiers, fetchCaptures } from '../trouble-ticketing-complaints/networkDetailsModel';
import type { ExternalSystemRecord, NetworkCapture } from '../trouble-ticketing-complaints/networkDetailsModel';

type Rec = Record<string, unknown>;
const NOT_AVAILABLE = 'Not available';
const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));
const TICKET_PATH = '/trouble-ticketing-complaints/ticket-homepage';

/** The sections of the snapshot, in order: each has a row in the open panel and an icon in the folded strip. */
const SECTIONS = [
  { key: 'customer', title: 'Customer Information', icon: IC.user },
  { key: 'tickets', title: 'Recent Tickets', icon: IC.headset },
  { key: 'account', title: 'Account & Plan', icon: IC.card },
  { key: 'activity', title: 'Recent Activity', icon: IC.activity },
  { key: 'limits', title: 'Limits & Balance', icon: IC.wallet },
  { key: 'other', title: 'Other Details', icon: IC.clipboard },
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
    <section id={`snapshot-${id}`} className="snapshot-section">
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
          <dd className={r.value === undefined ? 'value-right text-muted' : 'value-right font-semibold'}>{r.value ?? NOT_AVAILABLE}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The customer snapshot of a guide, in the page's right-hand column: what the agent needs to know while troubleshooting - the customer
 * strip, the selected line's recent tickets (last three months), account and plan, recent activity, limits and balance, and the network details the agent can fetch.
 * Every value is read from the customer's own records; one with no source reads "Not available" (nothing is invented). Refresh reads the customer again.
 */
export function CustomerSnapshotPanel({
  title,
  guideTitle,
  subtitle,
  customerId,
  initial,
  msisdn,
  serviceType,
  open,
  onToggle,
}: {
  title: string;
  /** The guide's title: with the service type, it picks the customer details to show (the query issue the guide is for). */
  guideTitle: string;
  subtitle: string;
  customerId: string;
  initial: Customer360Data | undefined;
  msisdn: string | undefined;
  /** The Query Service Type chosen: it alone decides which sections are shown. */
  serviceType?: string;
  /** Open: the full snapshot. Folded: a slim strip in the same row with only the button that opens it, and the guide takes the width. */
  open: boolean;
  onToggle: () => void;
}) {
  // What a Refresh read, in place of what the guide loaded; kept only for this customer.
  const [fresh, setFresh] = useState<Customer360Data | undefined>();
  const data = fresh?.customer.customerId === customerId ? fresh : initial;
  const [refreshedAt, setRefreshedAt] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);
  // Which sections are folded: each on its own, kept while the whole panel is folded to its strip.
  const [folded, setFolded] = useState<Partial<Record<SectionKey, boolean>>>({});
  const toggle = (k: SectionKey) => setFolded((f) => ({ ...f, [k]: !f[k] }));
  const isOpen = (k: SectionKey) => !folded[k];
  const rules = useTicketRules();
  const systems = rules?.externalSystems ?? [];
  const [records, setRecords] = useState<ExternalSystemRecord[]>([]);
  const [fetchedFor, setFetchedFor] = useState<{ msisdn: string; captures: NetworkCapture[] } | null>(null);
  // A fetch belongs to the line it was made for: choosing another line shows none.
  const fetched = fetchedFor && fetchedFor.msisdn === msisdn ? fetchedFor.captures : null;
  const setFetched = (captures: NetworkCapture[] | null) => setFetchedFor(captures && msisdn ? { msisdn, captures } : null);
  useEffect(() => {
    void listEntities<ExternalSystemRecord>('external-system-data').then(setRecords);
  }, []);

  const view = useMemo(() => {
    if (!data) return undefined;
    const account = data.accounts[0] as unknown as Rec | undefined;
    const billingProfile = data.billingProfiles[0] as Rec | undefined;
    const balance = data.inPlatformBalances[0] as Rec | undefined;
    const contact = data.contacts[0] as Rec | undefined;
    const creditLimit = data.creditLimits[0] as Rec | undefined;
    const since = new Date(refreshedAt.getTime() - 92 * 24 * 3600 * 1000).toISOString();
    const lineTickets = msisdn
      ? data.tickets
          .filter((t) => String(t.createdAt ?? '') >= since)
          .filter((t) => ticketServiceIdentifiers(t as { msisdns?: string[]; serviceDetails?: { msisdn: string }[] }, data.customer.phone).some((id) => sameNumber(id, msisdn)))
          .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
      : [];
    const openOrders = data.orders.filter((o) => orderBucket(String(o.status ?? '')) === 'progress');
    const latestOrder = [...data.orders].sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))[0] as Rec | undefined;
    const balanceParts = [
      balance?.mainBalanceQAR != null ? qar(Number(balance.mainBalanceQAR)) : undefined,
      balance?.dataBalanceGB != null ? `${balance.dataBalanceGB} GB` : undefined,
      balance?.voiceBalanceMinutes != null ? `${balance.voiceBalanceMinutes} Mins` : undefined,
      balance?.smsBalanceCount != null ? `${balance.smsBalanceCount} SMS` : undefined,
    ].filter(Boolean);
    const limit = overallCreditLimitOf(data) ?? billingProfile?.creditLimitQAR ?? creditLimit?.creditLimitQar ?? creditLimit?.creditLimitQAR;
    return {
      accountId: text(account?.accountId),
      type: text((data.customer as unknown as Rec).accountType) ?? text(data.customer.segment),
      language: text(contact?.preferredLanguage),
      tickets: lineTickets,
      account: [
        { label: 'MSISDN', value: msisdn ? toLocalMsisdn(msisdn) : undefined },
        { label: 'Account Number', value: text(account?.accountId) },
        { label: 'Plan Name', value: undefined },
        { label: 'Billing Profile', value: text(billingProfile?.billingType) ?? text(billingProfile?.name) },
        { label: 'SIM State', value: undefined },
      ],
      activity: [
        { label: 'In Progress Ticket (Y/N)', value: data.tickets.some((t) => !isClosedTicket(String(t.status ?? ''))) ? 'Yes' : 'No' },
        { label: 'Open Order', value: openOrders.length ? 'Yes' : 'No' },
        { label: 'Recent Order', value: text(latestOrder?.orderId) },
        { label: 'Recent Order Type', value: [text(latestOrder?.orderType), text(latestOrder?.orderSubType)].filter(Boolean).join(' / ') || undefined },
        { label: 'Recent Order Created On', value: latestOrder?.createdAt ? fmtDate(latestOrder.createdAt) : undefined },
        { label: 'Recent Order Created By', value: text(latestOrder?.createdBy) },
      ],
      limits: [
        { label: 'Surepay Balance (Data, SMS, Voice, Text, QR Balance)', value: balanceParts.length ? balanceParts.join(' | ') : undefined },
        { label: 'Bill Limit', value: limit != null ? qar(Number(limit)) : undefined },
      ],
      other: [{ label: 'Credit Limit', value: limit != null ? qar(Number(limit)) : undefined }],
    };
  }, [data, msisdn, refreshedAt]);

  // The customer details the guide's issue and the chosen service type call for: the configured Preview rule for the issue's query category and that type, resolved from
  // the customer's records exactly as the query flow's Preview reads them. With no rule (the guide is not a known query issue, or no type is chosen) the sections follow the
  // service type alone.
  const services = useActiveServices(customerId);
  const service = msisdn ? services.find((x) => x.identifier === msisdn) : undefined;
  const catalogue = useQueryIssueCatalogue();
  const issue = catalogue ? queryIssueForGuide(catalogue.issues, guideTitle) : undefined;
  const rule = catalogue && issue && serviceType ? resolvePreviewRule(catalogue, issue.category, serviceType) : undefined;
  const lineDetailRecords = useEntityRecords<LineDetails>('ticket-line-details');
  const bellRecords = useEntityRecords<{ customerId?: string; status?: string; message?: string; publishedAt?: string; expiresAt?: string }>('bell-notifications');
  const ruleGroups = useMemo(() => {
    if (!data || !rule) return undefined;
    const { resolveField } = makePreviewResolver({
      data,
      service,
      services,
      lineDetails: lineDetailsOf(lineDetailRecords, service?.identifier),
      bellNotifications: bellRecords?.filter((b) => b.customerId === customerId),
      now: refreshedAt.toISOString(),
    });
    return groupPreviewRows(rule.fields.map((f) => ({ label: f, value: resolveField(f) })));
  }, [data, rule, service, services, lineDetailRecords, bellRecords, customerId, refreshedAt]);
  const ruleRows = (groupTitle: string) => ruleGroups?.find((g) => g.title === groupTitle)?.rows;
  const shownKeys: SectionKey[] = ruleGroups
    ? SECTIONS.map((x) => x.key).filter((k) => (k === 'account' ? !!ruleRows('Account & Plan') : k === 'limits' ? !!ruleRows('Limits & Balance') : k === 'other' ? !!ruleRows('Other Details') : true))
    : snapshotSectionKeys(serviceType);
  const shown = SECTIONS.filter((sec) => shownKeys.includes(sec.key));

  const refresh = async () => {
    setRefreshing(true);
    try {
      setFresh(await getCustomer360(customerId));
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
  const section = (k: SectionKey, children: ReactNode, action?: ReactNode, title: string = meta(k).title) =>
    !shownKeys.includes(k) ? null : (
    <SnapshotSection id={k} title={title} icon={meta(k).icon} open={isOpen(k)} onToggle={() => toggle(k)} action={action}>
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
            <p className="caption-secondary snapshot-head-sub truncate">{`${title} - ${subtitle}`}</p>
          </div>
          <Button variant="ghost" size="icon-sm" className="snapshot-head-toggle" aria-label="Collapse Customer Snapshot" aria-expanded aria-controls="customer-snapshot" onClick={onToggle}>
            <PanelIcon expanded className="size-6 -scale-x-100" />
          </Button>
        </div>
        {!view ? (
          <p className="caption-muted p-5">Loading the customer…</p>
        ) : (
          <div className="snapshot-scroll">
            {section(
              'customer',
              <div className="stack gap-4">
                <div className="row-between">
                  <span className="caption-muted">Read from the customer's records.</span>
                  <Button variant="secondary" size="sm" onClick={() => void refresh()} disabled={refreshing}>
                    <Icon path={REFRESH} className="icon-sm" />
                    {refreshing ? 'Refreshing…' : 'Refresh'}
                  </Button>
                </div>
                <p className="caption-muted" aria-live="polite">
                  {rule && issue && serviceType
                    ? `Details for ${issue.name} on ${serviceTypeLabel(serviceType)}${rule.ruleId ? ` (${rule.ruleId})` : ''}.`
                    : issue && serviceType
                      ? `${noRuleMessage(issue.category, serviceTypeLabel(serviceType))} Showing the details for the service type.`
                      : serviceType
                        ? 'No customer-detail rule is configured for this issue. Showing the details for the service type.'
                        : 'Select a service type to see the details for this issue.'}
                </p>
                <dl className="card p-4 fields-2">
                  {[
                    ['Account', view.accountId],
                    ['MSISDN', msisdn ? toLocalMsisdn(msisdn) : undefined],
                    ['Customer Type', view.type],
                    ['Language', view.language],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="caption-accent">{k}</dt>
                      <dd className={v ? 'value-text font-semibold' : 'value-text text-muted'}>{v ?? NOT_AVAILABLE}</dd>
                    </div>
                  ))}
                </dl>
              </div>,
            )}
            {section(
              'tickets',
              <div className="stack gap-2">
                {view.tickets.length === 0 && <p className="caption-muted">{msisdn ? 'No recent tickets for this line.' : 'Select a line in Service Selection to see its recent tickets.'}</p>}
              {view.tickets.slice(0, 3).map((t) => (
                <div key={String(t.ticketId)} className="card p-3 stack gap-2">
                  <div className="split-top gap-3">
                    <Link className="link font-semibold" to={`${TICKET_PATH}?id=${encodeURIComponent(String(t.ticketId))}`}>
                      {String(t.ticketId)}
                    </Link>
                    <Badge variant={badgeVariantFor(String(t.status ?? ''))}>{String(t.status ?? '')}</Badge>
                  </div>
                  <p className="body-text font-semibold">{text(t.actualIssue) ?? text(t.category) ?? NOT_AVAILABLE}</p>
                  <dl className="fields-2 caption-secondary">
                    {[
                      ['Date Opened', t.createdAt ? formatDateTime(String(t.createdAt)) : undefined],
                      ['Opened By', text(t.createdBy)],
                      ['Team Name', text(t.queue)],
                      ['Current Owner', text(t.assignedTo)],
                      ['Resolution', text(t.resolutionCode)],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd className="text-fg">{v ?? '—'}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              </div>,
              undefined,
              `Recent Tickets (${view.tickets.length})`,
            )}
            {section('account', <Rows rows={ruleRows('Account & Plan') ?? view.account} />)}
            {section('activity', <Rows rows={view.activity} />)}
            {section('limits', <Rows rows={ruleRows('Limits & Balance') ?? view.limits} />)}
            {section('other', <Rows rows={ruleRows('Other Details') ?? view.other} />)}
            {section(
              'network',
              <>
              {!fetched ? (
                <p className="caption-muted">
                  {msisdn ? `Not fetched yet for ${toLocalMsisdn(msisdn)}. One click fetches all configured systems (${systems.length}).` : 'Select a line in Service Selection to fetch its network details.'}
                </p>
              ) : (
                <div className="stack gap-2">
                  {fetched.map((c) => (
                    <div key={c.system} className="card p-3">
                      <p className="caption-strong">{c.system}</p>
                      {Object.keys(c.fields).length === 0 ? (
                        <p className="caption-muted">This system returned nothing for {toLocalMsisdn(c.identifier)}.</p>
                      ) : (
                        <dl className="data-rows-ruled">
                          {Object.entries(c.fields).map(([k, v]) => (
                            <div key={k} className="split-top gap-4 data-row">
                              <dt className="text-secondary">{k}</dt>
                              <dd className="value-right">{v}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  ))}
                  <div className="actions-end">
                    <Button variant="secondary" size="sm" onClick={() => setFetched(null)}>
                      Discard
                    </Button>
                  </div>
                </div>
              )}
              </>,
              <Button variant="secondary" size="sm" disabled={!msisdn || systems.length === 0} onClick={() => setFetched(fetchCaptures(records, msisdn ?? '', systems))}>
                Fetch Network Details
              </Button>,
            )}
          </div>
        )}
      </Card>
    </aside>
  );
}
