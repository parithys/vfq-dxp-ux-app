import { Icon, Button, Radio, Textarea } from '@vfq-it-stack/dxp-ui';
import { overallCreditLimitOf } from '../creditLimitView';
import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Customer360Data } from '../../../engines/customer360Engine';
import type { CustomerService } from '../../../engines/customerServicesEngine';
import { outstandingBalance } from '../../../engines/billingBalance';
import { isClosedTicket, orderBucket } from '../../../lib/statusTone';
import { IconTile, StatusPill } from '../sections/C360Kit';
import { IC, fmtDate, qar } from '../sections/c360KitModel';
import { previewFieldsFor, serviceTypeLabel } from './queryFlowModel';
import type { QueryIssue, QueryIssueCatalogue, TicketRouting } from './queryFlowModel';
import { DEFAULT_QUEUE } from '../../../data/reference/ticketReferenceData';
import { blacklistReasonText } from '../../../engines/blacklistReasons';
import { INTERACTION_RESOLUTIONS } from './interactionModel';
import type { InteractionResolution } from './interactionModel';

type Rec = Record<string, unknown>;
const NOT_ON_FILE = 'Not on file';
const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));

/** A contained section: icon + title header, optionally collapsible. */
function SectionCard({ icon, title, open = true, onToggle, wide = false, children }: { icon: string; title: string; open?: boolean; onToggle?: () => void; wide?: boolean; children: ReactNode }) {
  const head = (
    <>
      <Icon path={icon} className="icon-md text-fg" />
      <h3 className="fill-start title title-lg font-semibold">{title}</h3>
      {onToggle && <Icon path={IC.chevDown} className={`icon-sm text-fg-2 transition-transform ${open ? 'rotate-180' : ''}`} />}
    </>
  );
  return (
    <section className={wide ? 'card col-span-full' : 'card'}>
      {onToggle ? (
        <button type="button" onClick={onToggle} aria-expanded={open} className="row-button gap-2.5 pad-row rounded-[var(--radius-card)]">
          {head}
        </button>
      ) : (
        <div className="row gap-2.5 pad-row">{head}</div>
      )}
      {open && <div className="px-4 pb-4">{children}</div>}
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
  open,
  issue,
  serviceType,
  service,
  data,
  services,
  catalogue,
  onCloseInteraction,
  routing,
  onCreateTicket,
  onOpenTicket,
}: {
  open: boolean;
  issue: QueryIssue;
  serviceType: string;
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
    'Reason for Blacklist': () => (data.customer.blacklisted ? text(blacklistReasonText(data.customer)) : undefined),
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
  const aliases = new Map(Object.entries(ALIASES).map(([k, v]) => [canon(k), canon(v)]));
  const resolveField = (f: string) => (resolvers.get(canon(f)) ?? resolvers.get(aliases.get(canon(f)) ?? ''))?.();
  const fields = previewFieldsFor(catalogue, issue.category, serviceType);
  const summary = [
    { label: 'Issue', value: issue.name },
    { label: 'Category', value: issue.category ?? 'Category pending' },
    { label: 'Service Type', value: serviceTypeLabel(serviceType) },
    // The line the agent picked in "Selected MSISDN"; with none picked the service type alone was chosen.
    { label: 'Selected MSISDN', value: service?.identifier ?? 'Not Selected', muted: !service?.identifier },
  ];
  const rows = fields.map((f) => ({ label: f, value: resolveField(f) }));
  // Additional Details sub-groups. A field the workbook lists that fits none of them falls under "Other Details".
  const GROUPS: { title: string; match: RegExp }[] = [
    { title: 'Account & Plan', match: /^(Account Number|Plan Name|MSISDN|SIM State|Billing Profile)$/ },
    { title: 'Limits & Balance', match: /^(Credit Limit|Bill Limit|Surepay Balance|Advance Credit Taken)/ },
    { title: 'Recent Activity', match: /^(In Progress Ticket|Recent OOB Charge|Recent Payment|Last Recharge)/ },
  ];
  const grouped = [...GROUPS.map((g) => ({ title: g.title, rows: rows.filter((r) => g.match.test(r.label)) })), { title: 'Other Details', rows: rows.filter((r) => !GROUPS.some((g) => g.match.test(r.label))) }].filter((g) => g.rows.length > 0);
  // Additional Details starts expanded, and is expanded again each time the preview is opened (state adjusted during render, not in an effect); the agent can collapse it.
  // How the agent ends the interaction; a ticket is only raised for an Unresolved one.
  const [resolution, setResolution] = useState<InteractionResolution | undefined>();
  const [comments, setComments] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDetailsOpen(true);
      setResolution(undefined);
      setComments('');
    }
  }
  const [creating, setCreating] = useState(false);
  // The routing rule picks the team where it has one; every other issue goes to the general complaints team.
  const queue = routing?.queue ?? DEFAULT_QUEUE;
  // Auto-stamped ticket description: the query and every detail the preview shows that has a value.
  const description = [...summary, ...rows.filter((r) => r.value !== undefined).map((r) => ({ label: r.label, value: r.value as string }))].map((r) => `${r.label}: ${r.value}`).join('\n');
  const recentTickets = openTickets.slice(0, 3);

  return (
    <section className="card" aria-label="Preview Details" data-coverage-ignore>
      <div className="row px-6 py-4 divider-bottom">
        <IconTile icon={IC.phone} tone="red" />
        <div className="min-w-0 flex-1">
          <h2 className="title title-lg font-semibold break-words">Preview Details</h2>
          <p className="caption-secondary break-words">{issue.name}</p>
        </div>
      </div>
      <div className="px-6 py-6">
      <div className="fields @4xl:grid-cols-2 items-start">
        <SectionCard icon={IC.info} title="Query Summary">
          <dl className="border-y border-border-soft">
            {summary.map((r) => (
              <FieldRow key={r.label} label={r.label} value={r.value} muted={r.muted} strong={!r.muted} />
            ))}
          </dl>
        </SectionCard>

        <SectionCard icon={IC.headset} title={`Recent Tickets (${openTickets.length})`}>
          {recentTickets.length === 0 ? (
            <p className="muted-body py-2">No Recent Tickets</p>
          ) : (
            <ul>
              {recentTickets.map((t) => (
                <li key={String(t.ticketId)} className="row-rule">
                  <button
                    type="button"
                    onClick={() => onOpenTicket(String(t.ticketId))}
                    aria-label={`View full ticket ${String(t.ticketId)}`}
                    className="list-button"
                  >
                    <span className="text-fg font-semibold shrink-0">{String(t.ticketId)}</span>
                    <span className="truncate-secondary">{text(t.actualIssue) ?? text(t.category)}</span>
                    <StatusPill status={String(t.status)} />
                    <Icon path={IC.chevRight} className="icon-sm text-fg" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard wide icon={IC.clipboard} title="Additional Details" open={detailsOpen} onToggle={() => setDetailsOpen((o) => !o)}>
          <div className="fields @4xl:grid-cols-2 items-start">
            {grouped.map((g) => (
              <div key={g.title}>
                <h4 className="title title-md font-semibold mb-1">{g.title}</h4>
                <dl className="border-y border-border-soft">
                  {g.rows.map((r) => (
                    <FieldRow key={r.label} label={r.label} value={r.value ?? NOT_ON_FILE} muted={r.value === undefined} />
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard icon={IC.clipboard} title="Resolution">
          <fieldset className="space-y-3">
            <legend className="sr-only">Interaction Resolution</legend>
            <div className="wrap-loose gap-6">
              {INTERACTION_RESOLUTIONS.map((r) => (
                <label key={r} className="row gap-2">
                  <Radio name="interaction-resolution" value={r} checked={resolution === r} onChange={() => setResolution(r)} />
                  <span>{r}</span>
                </label>
              ))}
            </div>
            <Textarea label="Comments" value={comments} onChange={(e) => setComments(e.target.value)} />
            <p className="caption-muted">{resolution === 'Unresolved' ? 'Create Ticket raises a trouble ticket linked to this interaction.' : resolution === 'Resolved' ? 'Close Interaction ends it as Resolved; no ticket is needed.' : 'Choose Resolved or Unresolved to close the interaction or raise a ticket.'}</p>
          </fieldset>
        </SectionCard>
      </div>
      </div>
      <div className="actions-end divider-top px-6 py-4">
        <Button variant="secondary" disabled={creating} onClick={() => onCloseInteraction(resolution, comments)}>
          Close Interaction
        </Button>
        <Button
          disabled={creating || resolution !== 'Unresolved'}
          onClick={async () => {
            setCreating(true);
            await onCreateTicket(queue, description, comments);
            setCreating(false);
          }}
        >
          Create Ticket
        </Button>
      </div>
    </section>
  );
}
