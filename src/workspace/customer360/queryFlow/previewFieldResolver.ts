// The Details fields the Preview names, answered from the customer's own records: one resolver per field (a field with no source resolves to nothing: "Not on file"),
// shared by the Preview and by the Customer Snapshot so a field reads the same wherever it is shown.
import { overallCreditLimitOf } from '../creditLimitView';
import type { Customer360Data } from '../../../engines/customer360Engine';
import type { CustomerService } from '../../../engines/customerServicesEngine';
import { outstandingBalance } from '../../../engines/billingBalance';
import { isClosedTicket, orderBucket } from '../../../lib/statusTone';
import { fmtDate, qar } from '../sections/c360KitModel';
import { blacklistReasonText } from '../../../engines/blacklistReasons';
import { canonField, lineDetailValues } from './lineDetailsModel';
import type { LineDetails } from './lineDetailsModel';

type Rec = Record<string, unknown>;
const NOT_BLACKLISTED = 'Not blacklisted';
const text = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v));

export interface PreviewResolverInput {
  data: Customer360Data;
  /** The selected MSISDN's service, when one was chosen. */
  service: CustomerService | undefined;
  services: CustomerService[];
  lineDetails?: LineDetails;
  bellNotifications?: { status?: string; message?: string; publishedAt?: string; expiresAt?: string }[];
  /** When the values were read (an ISO time): a Bell notification that has expired by then is not shown. */
  now: string;
}

/** The resolver for one customer and service, with the values the Preview's ticket description also needs. */
export function makePreviewResolver({ data, service, services, lineDetails, bellNotifications, now }: PreviewResolverInput) {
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
    // The workbook's ticket templates ask for the "Current Balance": the in-platform main balance. Not on file when the account holds none.
    'Current Balance': () => (balance?.mainBalanceQAR != null ? qar(Number(balance.mainBalanceQAR)) : undefined),
    // The postpaid spend limit is the bill limit, and only a postpaid service has one.
    'Spend Limit (Postpaid)': () => (service?.category === 'Postpaid' ? limit(overallCreditLimitOf(data) ?? creditLimit?.creditLimitQar ?? creditLimit?.creditLimitQAR) : undefined),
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
    // The ticket templates' own wording of the same facts.
    Plan: 'Plan Name',
    'Account #': 'Account Number',
    'Account ID': 'Account Number',
    'Primary MSISDN': 'MSISDN',
    'Is there a barring on the account': 'Asset Barring including OG/IC Bar (Y/N)',
  };
  const resolvers = new Map(Object.entries(resolve).map(([k, v]) => [canon(k), v]));
  // What the selected service's own record answers (device, mesh, FUP, OOB charge ...): a field it has no value for stays unresolved ("Not on file").
  for (const [field, value] of Object.entries(lineDetailValues(lineDetails, { qar: (n) => qar(n) ?? String(n), date }))) if (value !== undefined) resolvers.set(canonField(field), () => value);
  const aliases = new Map(Object.entries(ALIASES).map(([k, v]) => [canon(k), canon(v)]));
  const resolveField = (f: string) => (resolvers.get(canon(f)) ?? resolvers.get(aliases.get(canon(f)) ?? ''))?.();
  return { resolveField, openOrders, barring, bellText, date };
}

export interface PreviewRow {
  label: string;
  value: string | undefined;
}

/** Where a Details field is listed: the sub-groups of the Preview. A field the workbook lists that fits none of them falls under "Other Details". */
const PREVIEW_GROUPS: { title: string; match: RegExp }[] = [
  { title: 'Account & Plan', match: /^(Account Number|Plan Name|MSISDN|SIM State|Billing Profile)$/ },
  { title: 'Limits & Balance', match: /^(Credit Limit|Bill Limit|Surepay Balance|Advance Credit Taken)/ },
];

/** The rule's fields under their groups, a group with no field left out. */
export function groupPreviewRows(rows: PreviewRow[]): { title: string; rows: PreviewRow[] }[] {
  return [
    ...PREVIEW_GROUPS.map((g) => ({ title: g.title, rows: rows.filter((r) => g.match.test(r.label)) })),
    { title: 'Other Details', rows: rows.filter((r) => !PREVIEW_GROUPS.some((g) => g.match.test(r.label))) },
  ].filter((g) => g.rows.length > 0);
}
