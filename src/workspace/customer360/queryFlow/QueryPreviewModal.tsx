import { Icon, Button, Badge, DataTable } from '@vfq-it-stack/dxp-ui';
import { overallCreditLimitOf } from '../creditLimitView';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { Customer360Data } from '../../../engines/customer360Engine';
import type { CustomerService } from '../../../engines/customerServicesEngine';
import { outstandingBalance } from '../../../engines/billingBalance';
import { badgeVariantFor, isClosedTicket, orderBucket } from '../../../lib/statusTone';
import { IconTile } from '../sections/C360Kit';
import { IC, fmtDate, fmtDateTime, qar } from '../sections/c360KitModel';
import { recentTicketRow } from './recentTicketsModel';
import type { RecentTicketRow } from './recentTicketsModel';
import { serviceTypeLabel } from './queryFlowModel';
import type { QueryIssue, QueryIssueCatalogue, TicketRouting } from './queryFlowModel';
import { canonField, fixedStampLines, lineDetailValues, noRuleMessage, resolvePreviewRule, retrievalAuditDetail, retrievalStatus, usesFixedStamp } from './lineDetailsModel';
import type { FixedStampValues, LineDetails } from './lineDetailsModel';
import { DEFAULT_QUEUE } from '../../../data/reference/ticketReferenceData';
import { blacklistReasonText } from '../../../engines/blacklistReasons';
import type { InteractionClassification, InteractionResolution } from './interactionModel';
import { ticketServiceIdentifiers } from '../../../modules/trouble-ticketing-complaints/networkDetailsModel';
import { sameNumber } from '../../support/createTicketModel';
import { PageFloatingBar } from './PageFloatingBar';
import { Link } from '../../../lib/router';

type Rec = Record<string, unknown>;
const NOT_ON_FILE = 'Not on file';
const NOT_BLACKLISTED = 'Not blacklisted';
/** A date and, when the value has a time, the time after it on the same line: "09/12/2026 19:00". */
const dateTime = (v: string | undefined): string => {
  const { date, time } = fmtDateTime(v);
  return date ? [date, time].filter(Boolean).join(' ') : '';
};
const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));

/** A contained section: icon + title header, optionally collapsible. */
function SectionCard({ icon, title, description, wide = false, flush = false, children }: { icon: string; title: string; description?: string; wide?: boolean; /** The content starts right under the heading's rule (a table whose header band meets it). */ flush?: boolean; children: ReactNode }) {
  return (
    <section className={wide ? 'col-span-full' : undefined}>
      <div className="row gap-2.5 flat-section-head">
        <Icon path={icon} className="icon-md text-fg" />
        <div className="fill-start">
          <h3 className="title title-lg font-semibold">{title}</h3>
          {description && <p className="caption-secondary">{description}</p>}
        </div>
      </div>
      <div className={flush ? undefined : 'pt-1'}>{children}</div>
    </section>
  );
}

/** One label / value row. Labels are always the secondary text colour; a missing value reads muted. */
function FieldRow({ label, value, strong = false, muted = false }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className="split-top gap-4 py-2 row-rule text-[length:var(--fs-body)]">
      <dt className="text-fg">{label}</dt>
      <dd className={`value-right ${muted ? 'text-muted' : strong ? 'font-semibold' : ''}`}>{value}</dd>
    </div>
  );
}

/** Preview of what the agent should know before raising the ticket - every value read from the customer's own records. */
export function QueryPreviewModal({
  issue,
  serviceType,
  classification,
  service,
  data,
  services,
  catalogue,
  onCloseInteraction,
  routing,
  onCreateTicket,
  onOpenTicket,
  lineDetails,
  bellNotifications,
  kahramaaId,
  onRefresh,
  onRetrieval,
}: {
  issue: QueryIssue;
  serviceType: string;
  /** The interaction's classification (Interaction Type, Topic, Sub-Topic, Area), as the agent left it. */
  classification?: InteractionClassification;
  /** The selected MSISDN's service, when one was chosen. */
  service: CustomerService | undefined;
  data: Customer360Data;
  services: CustomerService[];
  catalogue: QueryIssueCatalogue;
  /** Ends the interaction with the agent's resolution and comments (no ticket). */
  onCloseInteraction: (resolution: InteractionResolution | undefined, comments: string) => void;
  /** The routing rule's result for this issue (queue and why), when there is one. */
  routing?: TicketRouting;
  /** Raises the ticket with this queue and the auto-stamped description. */
  onCreateTicket: (queue: string, description: string, comments: string) => void | Promise<void>;
  /** Opens one ticket's full page (the preview closes). */
  onOpenTicket: (ticketId: string) => void;
  /** What the source systems return for the selected service (ticket-line-details.json): the Details no other record carries. */
  lineDetails?: LineDetails;
  /** The customer's Bell notifications (bell-notifications.json). */
  bellNotifications?: { status?: string; message?: string; publishedAt?: string; expiresAt?: string }[];
  /** The customer's Kahramaa ID, where a GigaHome subscription carries one. */
  kahramaaId?: string;
  /** Retrieves the customer's latest values again (FR-07). */
  onRefresh: () => Promise<void>;
  /** Reports one retrieval for the interaction's trail (FR-08): a step name and its audit line. */
  onRetrieval: (step: string, detail: string) => void;
}) {
  const account = data.accounts[0] as (Customer360Data['accounts'][number] & { barringStatus?: string; barringType?: string | null }) | undefined;
  const billingProfile = data.billingProfiles[0] as Rec | undefined;
  const creditLimit = data.creditLimits[0] as Rec | undefined;
  const balance = data.inPlatformBalances[0] as Rec | undefined;
  const engagement = data.digitalEngagement[0] as Rec | undefined;
  const contact = data.contacts[0] as Rec | undefined;

  const openTickets = data.tickets.filter((t) => !isClosedTicket(t.status));
  const openOrders = data.orders.filter((o) => orderBucket(o.status) === 'progress');
  const latestOrder = [...data.orders].sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))[0] as Rec | undefined;
  const latestPayment = [...data.payments].sort((a, b) => String(b.capturedAt ?? '').localeCompare(String(a.capturedAt ?? '')))[0] as Rec | undefined;
  const barring = account?.barringType ?? (account?.barringStatus === 'Not Barred' ? 'No' : text(account?.barringStatus));
  const balanceParts = [
    balance?.mainBalanceQAR != null ? qar(Number(balance.mainBalanceQAR)) : undefined,
    balance?.dataBalanceGB != null ? `${balance.dataBalanceGB} GB` : undefined,
    balance?.voiceBalanceMinutes != null ? `${balance.voiceBalanceMinutes} Mins` : undefined,
    balance?.smsBalanceCount != null ? `${balance.smsBalanceCount} SMS` : undefined,
  ].filter(Boolean);
  const limit = (v: unknown) => (v != null ? qar(Number(v)) : undefined);
  const date = (v: unknown) => (v ? fmtDate(v) : undefined);
  const yn = (b: boolean) => (b ? 'Yes' : 'No');
  const outstanding = outstandingBalance(data.bills, data.payments);
  // When the values were read: when the Preview opened (it opens per query, service type and line), then each Refresh.
  const [refreshedAt, setRefreshedAt] = useState(() => new Date());
  const now = refreshedAt.toISOString();
  const liveBell = [...(bellNotifications ?? [])].filter((b) => b.status === 'Published' && (!b.expiresAt || b.expiresAt >= now)).sort((a, b) => String(b.publishedAt ?? '').localeCompare(String(a.publishedAt ?? '')))[0];
  const bellText = bellNotifications ? (liveBell?.message ?? 'None') : undefined;

  // One resolver per Details field named in the categorization workbook. A field with no source in the customer's
  // records resolves to nothing and shows "Not on file" - nothing is invented.
  const resolve: Record<string, () => string | undefined> = {
    'Account Number': () => account?.accountId,
    'Plan Name': () => service?.label,
    MSISDN: () => service?.identifier,
    'Billing Profile': () => text(billingProfile?.billingType) ?? text(billingProfile?.name),
    'Surepay Balance (Data, SMS, Voice, Text, QR Balance)': () => (balanceParts.length ? balanceParts.join(' | ') : undefined),
    'Asset Barring including OG/IC Bar (Y/N)': () => barring,
    'Credit Limit': () => limit(overallCreditLimitOf(data) ?? billingProfile?.creditLimitQAR),
    'SIM State': () => (service ? (service.status ?? 'Active') : undefined),
    'Bill Limit': () => limit(overallCreditLimitOf(data) ?? creditLimit?.creditLimitQar ?? creditLimit?.creditLimitQAR),
    'In Progress Ticket (Y/N)': () => yn(openTickets.length > 0),
    'Open Order': () => yn(openOrders.length > 0),
    'Recent Payment amount & date': () => (latestPayment ? [qar(Number(latestPayment.amountQar)), date(latestPayment.capturedAt)].filter(Boolean).join(' on ') : undefined),
    'Last Recharge Date': () => date(engagement?.lastRechargeAt),
    'Last Recharge Amount': () => (engagement?.lastRechargeAmountQar != null ? qar(Number(engagement.lastRechargeAmountQar)) : undefined),
    'Last Recharge Date & Amount': () => (engagement?.lastRechargeAmountQar != null ? [qar(Number(engagement.lastRechargeAmountQar)), date(engagement.lastRechargeAt)].filter(Boolean).join(' on ') : undefined),
    'Recent Order': () => text(latestOrder?.orderId),
    'Recent Order Created By': () => text(latestOrder?.createdBy),
    'Recent Order Created On': () => date(latestOrder?.createdAt),
    'Recent Order Type': () => [text(latestOrder?.orderType), text(latestOrder?.orderSubType)].filter(Boolean).join(' / ') || undefined,
    'Open Order Type (PYN, FNP, Home Move, Plan Change, Device Replacement, Add-ons, Subscription)': () => openOrders.map((o) => text(o.orderType)).filter(Boolean).join(', ') || undefined,
    'App Version': () => text(engagement?.appVersion),
    'App Last/Recent Login Date & Time': () => (engagement?.appLastLoginAt ? date(engagement.appLastLoginAt) : undefined),
    'Preferred Language': () => text(contact?.preferredLanguage),
    Nationality: () => text(contact?.nationality ?? data.customer.nationality),
    'QID Number': () => (contact?.idType === 'QID' ? text(contact.idNumber) : undefined),
    // Prepaid + postpaid connections only: not the fibre, TV or device services in the same list.
    'Total Number of Connections Prepaid + Postpaid': () => String(services.filter((s) => s.category === 'Prepaid' || s.category === 'Postpaid').length),
    'Total Outstanding Amount': () => (outstanding > 0 ? qar(outstanding) : data.bills.length ? 'QAR 0' : undefined),
    // The customer's blacklist (customers.json) and what they owe (bills and payments); a customer who is not blacklisted has no reason, amount or account to show.
    'Reason for Blacklist': () => (data.customer.blacklisted ? text(blacklistReasonText(data.customer)) : NOT_BLACKLISTED),
    'Blacklist Overdue Amount': () => (data.customer.blacklisted ? qar(outstanding) : NOT_BLACKLISTED),
    'Blacklist Account Number': () => (data.customer.blacklisted ? account?.accountId : NOT_BLACKLISTED),
    // The commitment penalties calculated for the customer's accounts (commitment-penalties.json), as the Penalties section reads them.
    'Applicable Penalties': () => (data.penalties.length ? data.penalties.map((p) => `${text(p.actionType) ?? 'Penalty'}: ${p.calculatedValue != null ? qar(Number(p.calculatedValue)) : 'amount pending'}${text(p.status) ? ` (${text(p.status)})` : ''}`).join(', ') : 'None'),
    // The latest Bell notification still published (bell-notifications.json); none published, or all expired, reads "None".
    'Bell Notification': () => bellText,
    'Previous Mobile Tickets (Last 3 Months)': () => String(data.tickets.filter((t) => /mobile/i.test(String(t.category ?? ''))).length),
    'Previous Fixed Tickets (Last 3 Months)': () => String(data.tickets.filter((t) => /fixed/i.test(String(t.category ?? ''))).length),
  };
  // The Details view names a field differently from the resolver above in a few places (a typo, "Account" for "Account Number", ...).
  // Each alias below says which resolver answers it; a field with neither stays "Not on file".
  const canon = (f: string) => f.trim().replace(/\s+/g, ' ').toLowerCase();
  const ALIASES: Record<string, string> = {
    'Open Order (Y/N)': 'Open Order',
    'Credit Limt': 'Credit Limit',
    Account: 'Account Number',
    QID: 'QID Number',
    'Last/Recent Payment amount & date': 'Recent Payment amount & date',
    'Last/Recent Login Date & Time': 'App Last/Recent Login Date & Time',
    'Barring Status (OG/IC Bar)': 'Asset Barring including OG/IC Bar (Y/N)',
    'Plan Benefits (Surepay Balance)': 'Surepay Balance (Data, SMS, Voice, Text, QR Balance)',
    // The Fixed/5G Request column of the applicability sheet marks the Fixed ticket count for this field.
    'Previous Tickets (Last 3 Months)': 'Previous Fixed Tickets (Last 3 Months)',
  };
  const resolvers = new Map(Object.entries(resolve).map(([k, v]) => [canon(k), v]));
  // What the selected service's own record answers (device, mesh, FUP, OOB charge ...): a field it has no value for stays unresolved ("Not on file").
  for (const [field, value] of Object.entries(lineDetailValues(lineDetails, { qar: (n) => qar(n) ?? String(n), date }))) if (value !== undefined) resolvers.set(canonField(field), () => value);
  const aliases = new Map(Object.entries(ALIASES).map(([k, v]) => [canon(k), canon(v)]));
  const resolveField = (f: string) => (resolvers.get(canon(f)) ?? resolvers.get(aliases.get(canon(f)) ?? ''))?.();
  // FR-03 / FR-06: the one configured rule for this Query Category + Service Type, or none (then no field is shown).
  const rule = resolvePreviewRule(catalogue, issue.category, serviceType);
  const fields = rule?.fields ?? [];
  // Two columns, filled down: what the issue is, then the service and its classification (Service Type, Topic, Sub-Topic, Area).
  const summary = [
    { label: 'Issue', value: issue.name },
    { label: 'Interaction Type', value: classification?.interactionType ?? '-', muted: !classification?.interactionType },
    { label: 'Category', value: issue.category ?? 'Category pending' },
    // The line the agent picked in "Selected MSISDN"; with none picked the service type alone was chosen.
    { label: 'Selected MSISDN', value: service?.identifier ?? 'Not Selected', muted: !service?.identifier },
    { label: 'Service Type', value: serviceTypeLabel(serviceType) },
    { label: 'Topic', value: classification?.topic ?? '-', muted: !classification?.topic },
    { label: 'Sub-Topic', value: classification?.subTopic ?? '-', muted: !classification?.subTopic },
    { label: 'Area', value: classification?.area ?? '-', muted: !classification?.area },
  ];
  const rows = fields.map((f) => ({ label: f, value: resolveField(f) }));
  // Additional Details sub-groups. A field the workbook lists that fits none of them falls under "Other Details".
  const GROUPS: { title: string; icon: string; match: RegExp }[] = [
    { title: 'Account & Plan', icon: IC.user, match: /^(Account Number|Plan Name|MSISDN|SIM State|Billing Profile)$/ },
    { title: 'Limits & Balance', icon: IC.wallet, match: /^(Credit Limit|Bill Limit|Surepay Balance|Advance Credit Taken)/ },
  ];
  const grouped = [...GROUPS.map((g) => ({ title: g.title, icon: g.icon, rows: rows.filter((r) => g.match.test(r.label)) })), { title: 'Other Details', icon: IC.clipboard, rows: rows.filter((r) => !GROUPS.some((g) => g.match.test(r.label))) }].filter((g) => g.rows.length > 0);
  // Additional Details starts expanded, and is expanded again each time the preview is opened (state adjusted during render, not in an effect); the agent can collapse it.
  const [creating, setCreating] = useState(false);
  // The routing rule picks the team where it has one; every other issue goes to the general complaints team.
  const queue = routing?.queue ?? DEFAULT_QUEUE;
  // Auto-stamped ticket description: the query, then the rule's details - the workbook's own template for a Fixed/5G complaint (every line listed), else every detail the preview shows that has a value.
  const address = data.addresses.find((a) => a.primaryStatus === 'Primary') ?? data.addresses[0];
  const stampValues: FixedStampValues = {
    MSISDN: service?.identifier,
    'Notification No': lineDetails?.notificationNo,
    'Primary Contact No': data.customer.phone,
    'Plan Name': service?.label,
    'Count of Mesh': resolveField('Mesh Count'),
    'ONT Type': lineDetails?.ontType,
    'ONT S/N': lineDetails?.ontSerial,
    'CPE S/N': lineDetails?.cpeSerial,
    'STB S/N': lineDetails?.stbSerial ?? (lineDetails?.stbCount === 0 ? 'None (no STB)' : undefined),
    'Address (Zone / Street / Building)': address ? [`Zone ${address.zone}`, `Street ${address.streetNo}`, `Building ${address.buildingNo}`].join(' / ') : undefined,
    'Kahramaa / Vodafone ID': kahramaaId,
    'Open Orders': openOrders.length ? `Yes - ${openOrders.map((o) => text(o.orderType)).filter(Boolean).join(', ') || 'type not recorded'}` : 'No',
    'Barring Status': barring,
    'FUP Status': lineDetails?.fup,
    'Surepay last bucket used': lineDetails?.lastBucketUsed,
    'Spend Limit': resolveField('Spend Limit'),
    'Installation Date': date(lineDetails?.installationDate),
    'Installation Remarks': lineDetails?.installationRemarks,
    'Previous Tickets (Last 3 Months)': resolveField('Previous Fixed Tickets (Last 3 Months)'),
    'Bell Notification / 5G Site Lock / Throttling': [bellText, lineDetails?.siteLock, lineDetails?.throttling].filter(Boolean).join(' / ') || undefined,
  };
  const detailLines = usesFixedStamp(rule) ? fixedStampLines(stampValues) : rows.filter((r) => r.value !== undefined).map((r) => ({ label: r.label, value: r.value as string }));
  const description = [...summary, ...detailLines].map((r) => `${r.label}: ${r.value}`).join('\n');
  // FR-08: this retrieval for the interaction's trail - the MSISDN, Query Type, detected Service Type, the rule, the status; its time is the step's own.
  const answered = rows.filter((r) => r.value !== undefined).length;
  const audit = retrievalAuditDetail({ msisdn: service?.identifier, category: issue.category, serviceType, ruleId: rule?.ruleId, status: retrievalStatus(!!rule, rows.length, answered), fields: rows.length, answered });
  const loggedAt = useRef('');
  useEffect(() => {
    const at = refreshedAt.toISOString();
    if (loggedAt.current === at) return;
    onRetrieval(loggedAt.current ? 'Customer details refreshed' : 'Customer details reviewed in Preview', audit);
    loggedAt.current = at;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshedAt]);
  const [refreshing, setRefreshing] = useState(false);
  // Recent Tickets are those of the selected MSISDN only - of any status, created in the last three months (the workbook's "Previous Tickets (Last 3 Months)"), newest first. A ticket belongs
  // to the services it names (its MSISDNs, else its service details, else the customer's own number - the rule the ticket's Network Details use). With no MSISDN selected there is no
  // line to scope them to, so none are listed.
  const since = new Date(refreshedAt.getTime() - 92 * 24 * 3600 * 1000).toISOString();
  const lineTickets = service
    ? data.tickets
        .filter((t) => String(t.createdAt ?? '') >= since)
        .filter((t) => ticketServiceIdentifiers(t as { msisdns?: string[]; serviceDetails?: { msisdn: string }[] }, data.customer.phone).some((id) => sameNumber(id, service.identifier)))
        .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')))
    : [];
  const recentTickets = lineTickets.slice(0, 3);

  return (
    <section className="card mb-24" aria-label="Preview Details" data-coverage-ignore>
      <div className="row px-6 py-4 divider-bottom">
        <IconTile icon={IC.phone} tone="red" />
        <div className="min-w-0 flex-1">
          <h2 className="title title-lg font-semibold break-words">Preview Details</h2>
          <p className="caption-secondary break-words">{issue.name}</p>
          <p className="caption-secondary break-words">{rule ? `${rule.ruleId ?? 'Rule'}: ${rule.category} | ${serviceTypeLabel(rule.serviceType)}` : 'No rule for this combination'}</p>
        </div>
        {/* FR-07: the values are read when the journey starts; Refresh reads the customer's latest again. */}
        <div className="row gap-3 shrink-0">
          <span className="caption-secondary">Updated {refreshedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          <Button
            variant="secondary"
            size="sm"
            disabled={refreshing || creating}
            onClick={async () => {
              setRefreshing(true);
              try {
                await onRefresh();
                setRefreshedAt(new Date());
              } finally {
                setRefreshing(false);
              }
            }}
          >
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>
      <div className="px-6 py-6">
      <div className="fields detail-groups @4xl:grid-cols-2 items-start">
        <SectionCard wide flush icon={IC.headset} title={`Recent Tickets (${lineTickets.length})`} description="Review existing tickets before creating a new one.">
          {recentTickets.length === 0 ? (
            <p className="muted-body py-2">{service ? 'No Recent Tickets' : 'Select an MSISDN to see its recent tickets.'}</p>
          ) : (
            <div className="rule-after-last">
            <DataTable<RecentTicketRow>
              variant="plain"
              dense
              pageSize={Infinity}
              columns={[
                {
                  key: 'ticketId',
                  header: 'Ticket',
                  sortable: false,
                  cellClassName: 'whitespace-nowrap',
                  // A text link to the ticket, opened as a new page in this tab's history, so Back from the ticket returns here (the query flow is kept for the customer).
                  render: (r) => (
                    <Link className="link-truncate font-semibold" to={`/trouble-ticketing-complaints/ticket-homepage?id=${encodeURIComponent(r.ticketId)}`} onClick={(e) => e.stopPropagation()}>
                      {r.ticketId}
                    </Link>
                  ),
                },
                {
                  key: 'subject',
                  header: 'Subject',
                  sortable: false,
                  render: (r) => (
                    <span className="stack gap-0.5">
                      <span>{r.subject ?? ''}</span>
                      {r.actualIssueDetails && <span className="caption-secondary">{r.actualIssueDetails}</span>}
                    </span>
                  ),
                },
                { key: 'queue', header: 'Queue', sortable: false, render: (r) => r.queue ?? '' },
                { key: 'priority', header: 'Priority', sortable: false, render: (r) => (r.priority ? <Badge variant="filled-neutral">{r.priority}</Badge> : null) },
                { key: 'createdAt', header: 'Created', sortable: false, cellClassName: 'whitespace-nowrap', render: (r) => dateTime(r.createdAt) },
                { key: 'sla', header: 'SLA', sortable: false, render: (r) => (r.sla ? <Badge variant={r.sla === 'Breached' ? 'danger' : r.sla === 'At risk' ? 'warning' : 'success'}>{r.sla}</Badge> : null) },
                { key: 'status', header: 'Status', sortable: false, render: (r) => <Badge variant={badgeVariantFor(r.status)}>{r.status}</Badge> },
              ]}
              rows={recentTickets.map(recentTicketRow)}
              rowKey={(r) => r.ticketId}
              onRowClick={(r) => onOpenTicket(r.ticketId)}
            />
            </div>
          )}
        </SectionCard>

        {/* FR-06: no configured combination - a controlled message, and no other rule's fields. */}
        {!rule && (
          <p role="status" className="col-span-full notice-warning cell-body">
            {noRuleMessage(issue.category, serviceTypeLabel(serviceType))}
          </p>
        )}

        <div className="col-span-full">
          <div className="fields detail-groups @4xl:grid-cols-2 items-start">
            {grouped.map((g) => (
              <SectionCard key={g.title} icon={g.icon} title={g.title}>
                <dl>
                  {g.rows.map((r) => (
                    <FieldRow key={r.label} label={r.label} value={r.value ?? NOT_ON_FILE} muted={r.value === undefined} />
                  ))}
                </dl>
              </SectionCard>
            ))}
          </div>
        </div>
      </div>
      </div>
      {/* The actions float at the bottom of the page, outside this card (see PageFloatingBar), so they stay in reach however long the Preview is. */}
      <PageFloatingBar>
        {/* Mark as Resolved opens the Close Interaction form as Resolved; Create Ticket raises a ticket for what is still unresolved. */}
        <Button variant="secondary" disabled={creating} onClick={() => onCloseInteraction('Resolved', '')}>
          Mark as Resolved
        </Button>
        <Button
          disabled={creating}
          onClick={async () => {
            setCreating(true);
            await onCreateTicket(queue, description, '');
            setCreating(false);
          }}
        >
          Create Ticket
        </Button>
      </PageFloatingBar>
    </section>
  );
}
