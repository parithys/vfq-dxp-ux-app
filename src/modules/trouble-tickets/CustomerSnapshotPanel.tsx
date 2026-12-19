import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, Icon, REFRESH, Select } from '@vfq-it-stack/dxp-ui';
import { Link } from '../../lib/router';
import { fmtDate } from '../../workspace/customer360/sections/c360KitModel';
import { formatDateTime } from '../../lib/format';
import { getCustomer360, type Customer360Data } from '../../engines/customer360Engine';
import { listEntities } from '../../services/entityOps';
import { badgeVariantFor, isClosedTicket, orderBucket } from '../../lib/statusTone';
import { qar } from '../../workspace/customer360/sections/c360KitModel';
import { overallCreditLimitOf } from '../../workspace/customer360/creditLimitView';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { sameNumber } from '../../workspace/support/createTicketModel';
import { useTicketRules } from '../../workspace/support/ticketRules';
import { ticketServiceIdentifiers, fetchCaptures } from '../trouble-ticketing-complaints/networkDetailsModel';
import type { ExternalSystemRecord, NetworkCapture } from '../trouble-ticketing-complaints/networkDetailsModel';

type Rec = Record<string, unknown>;
const NOT_AVAILABLE = 'Not available';
const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));
const TICKET_PATH = '/trouble-ticketing-complaints/ticket-homepage';

function Rows({ title, rows }: { title: string; rows: { label: string; value: string | undefined }[] }) {
  return (
    <section className="stack gap-1">
      <h3 className="caption-heading">{title}</h3>
      <dl className="data-rows-ruled">
        {rows.map((r) => (
          <div key={r.label} className="split-top gap-4 data-row body-text">
            <dt className="text-secondary">{r.label}</dt>
            <dd className={r.value === undefined ? 'value-right text-muted' : 'value-right font-semibold'}>{r.value ?? NOT_AVAILABLE}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/**
 * The customer snapshot of a guide, in the page's right-hand column: what the agent needs to know while troubleshooting - the customer
 * strip, the selected line's recent tickets (last three months), account and plan, recent activity, limits and balance, and the network details the agent can fetch.
 * Every value is read from the customer's own records; one with no source reads "Not available" (nothing is invented). Refresh reads the customer again.
 */
export function CustomerSnapshotPanel({
  title,
  subtitle,
  customerId,
  initial,
  msisdn,
  msisdns,
  onMsisdn,
}: {
  title: string;
  subtitle: string;
  customerId: string;
  initial: Customer360Data | undefined;
  msisdn: string | undefined;
  msisdns: string[];
  onMsisdn: (msisdn: string | undefined) => void;
}) {
  // What a Refresh read, in place of what the guide loaded; kept only for this customer.
  const [fresh, setFresh] = useState<Customer360Data | undefined>();
  const data = fresh?.customer.customerId === customerId ? fresh : initial;
  const [refreshedAt, setRefreshedAt] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);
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

  const refresh = async () => {
    setRefreshing(true);
    try {
      setFresh(await getCustomer360(customerId));
      setRefreshedAt(new Date());
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <aside className="split-pane-side split-pane-half" aria-label="Customer snapshot">
      <Card className="p-5">
        <div className="split-top gap-3">
          <div className="min-w-0">
            <h2 className="title title-sm">Customer Snapshot</h2>
            <p className="caption-muted mt-1">{`${title} - ${subtitle}`}</p>
          </div>
          <Button variant="secondary" size="sm" className="shrink-0" onClick={() => void refresh()} disabled={refreshing}>
            <Icon path={REFRESH} className="icon-sm" />
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
        <div className="mt-4">
        {!view ? (
          <p className="caption-muted">Loading the customer…</p>
        ) : (
          <div className="stack gap-5">
            <Select
              label="Service (MSISDN)"
              value={msisdn ?? ''}
              options={[{ value: '', label: msisdns.length ? 'Select a line' : 'No mobile line in service' }, ...msisdns.map((m) => ({ value: m, label: toLocalMsisdn(m) }))]}
              onChange={(e) => onMsisdn(e.target.value || undefined)}
            />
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
            <section className="stack gap-2">
              <h3 className="title title-sm">Recent Tickets ({view.tickets.length})</h3>
              {view.tickets.length === 0 && <p className="caption-muted">{msisdn ? 'No recent tickets for this line.' : 'Select a line to see its recent tickets.'}</p>}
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
            </section>
            <Rows title="Account & Plan" rows={view.account} />
            <Rows title="Recent Activity" rows={view.activity} />
            <Rows title="Limits & Balance" rows={view.limits} />
            <Rows title="Other Details" rows={view.other} />
            <section className="stack gap-2">
              <div className="row-between">
                <h3 className="title title-sm">Network Details</h3>
                <Button variant="secondary" size="sm" disabled={!msisdn || systems.length === 0} onClick={() => setFetched(fetchCaptures(records, msisdn ?? '', systems))}>
                  Fetch Network Details
                </Button>
              </div>
              {!fetched ? (
                <p className="caption-muted">
                  {msisdn ? `Not fetched yet for ${toLocalMsisdn(msisdn)}. One click fetches all configured systems (${systems.length}).` : 'Select a line to fetch its network details.'}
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
            </section>
          </div>
        )}
        </div>
      </Card>
    </aside>
  );
}
