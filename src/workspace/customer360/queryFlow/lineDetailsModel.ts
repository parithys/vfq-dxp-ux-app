import type { PreviewColumn, QueryIssueCatalogue } from './queryFlowModel';

/**
 * The Query flow's Preview Details (Ticket Type Categorization.xlsx: 'Auto-Fetch Requirements' and 'Ticket Type Preview Details'). Pure functions: which rule
 * applies (FR-03 / FR-06), the per-service values no other record carries (public/mock-data/ticket-line-details.json), the Fixed/5G ticket description the
 * workbook gives as its own template, and the audit line of one retrieval (FR-08).
 */

/** One record of ticket-line-details.json: what the source systems return for one service identifier (prototype data, see build_ticket_line_details.py). */
export interface LineDetails {
  id?: string;
  identifier: string;
  kind: 'mobile' | 'fixed';
  billingType?: 'Prepaid' | 'Postpaid';
  networkBarring?: string;
  odsSyncStatus?: string;
  deviceVersion?: string;
  campaignLanguage?: string;
  balanceLanguage?: string;
  advanceCreditQar?: number | null;
  oobCharge?: { type: string; amountQar: number; date: string };
  vasCharges?: { name: string; amountQar: number }[];
  lockIn?: string;
  deviceType?: string;
  deviceModel?: string;
  deviceSerial?: string;
  ontType?: string;
  ontSerial?: string;
  cpeSerial?: string;
  stbCount?: number;
  stbSerial?: string | null;
  meshCount?: number;
  spendLimitQar?: number;
  installationDate?: string;
  installationRemarks?: string;
  notificationNo?: string;
  lastBucketUsed?: string;
  fup?: string;
  throttling?: string;
  siteLock?: string;
}

export const canonField = (f: string): string => f.trim().replace(/\s+/g, ' ').toLowerCase();

/** The record of a service (the identifier the agent sees), or undefined when the source has none. */
export const lineDetailsOf = (records: LineDetails[] | undefined, identifier: string | undefined): LineDetails | undefined =>
  identifier ? records?.find((r) => r.identifier === identifier) : undefined;

export interface DetailFormat {
  qar: (n: number) => string;
  date: (v: unknown) => string | undefined;
}

/**
 * The Details fields answered by the service's own record, by the workbook's field name. A field the record does not carry for this service is absent
 * (the Preview then says "Not on file"); a field that does not apply to the service says so ("Not applicable (prepaid)").
 */
export function lineDetailValues(record: LineDetails | undefined, fmt: DetailFormat): Record<string, string | undefined> {
  // Every field is listed even with no record (its value is then absent), so the names are known without one.
  const rec: LineDetails = record ?? { identifier: '', kind: 'mobile' };
  const oob = rec.billingType === 'Prepaid' ? 'Not applicable (prepaid)' : rec.billingType === 'Postpaid' ? (rec.oobCharge ? `${rec.oobCharge.type} - ${fmt.qar(rec.oobCharge.amountQar)} on ${fmt.date(rec.oobCharge.date) ?? rec.oobCharge.date}` : 'None in the current cycle') : undefined;
  const vas = rec.billingType === 'Prepaid' ? 'Not applicable (prepaid)' : rec.vasCharges ? (rec.vasCharges.length ? rec.vasCharges.map((v) => `${v.name} ${fmt.qar(v.amountQar)}`).join(', ') : 'None') : undefined;
  const advance = rec.billingType === 'Postpaid' ? 'Not applicable (postpaid)' : rec.billingType === 'Prepaid' ? (rec.advanceCreditQar ? `Yes - ${fmt.qar(rec.advanceCreditQar)}` : 'No') : undefined;
  const device = rec.deviceType ? [rec.deviceType, rec.deviceModel].filter(Boolean).join(' - ') : undefined;
  return {
    'Network Barring (Y/N)': rec.networkBarring,
    'Recent OOB Charge Type & Amount & Date': oob,
    'Recent OOB Charge Type, Amount & Date': oob,
    'ODS Sync Status (Y/N)': rec.odsSyncStatus,
    'Device Version': rec.deviceVersion,
    'App - Device Version': rec.deviceVersion,
    'Campaign Language': rec.campaignLanguage,
    'Balance Language': rec.balanceLanguage,
    'Advance Credit Taken': advance,
    'VAS Charges (Last 3 Months)': vas,
    'Lock-Ins Applied/Breaching': rec.lockIn,
    'Device Type': device,
    'Device Serial Number': rec.deviceSerial,
    'Spend Limit': rec.spendLimitQar != null ? fmt.qar(rec.spendLimitQar) : undefined,
    'Mesh Count': rec.meshCount != null ? String(rec.meshCount) : undefined,
    'Installation Remarks': rec.installationRemarks,
    'STB Count': rec.stbCount != null ? String(rec.stbCount) : undefined,
    'FUP (applicable to 5G/FWA)': rec.fup,
    'Throttling (applicable to 5G/FWA)': rec.throttling,
    '5G Site Lock (applicable to 5G/FWA)': rec.siteLock,
  };
}

/** The workbook's field names the service record answers (the test checks every Details field has an answer somewhere). */
export const LINE_DETAIL_FIELDS: string[] = Object.keys(lineDetailValues(undefined, { qar: String, date: String }));

// ---- FR-03 / FR-06: the one configured rule, or no rule ----

const COVERS_BOTH_LINES = 'Mobile/Fixed/5G Complaints';

/**
 * The rule for a Query Category + Query Service Type: the exact combination, else the category's "Any" combination, else the category's combined
 * Mobile/Fixed/5G one for a Mobile or Fixed/5G complaint. Nothing else: a category with no combination for the service type has NO rule (the Preview says so and
 * shows no unrelated fields), it is not given another type's column.
 */
export function resolvePreviewRule(catalogue: QueryIssueCatalogue, category: string | undefined, serviceType: string): PreviewColumn | undefined {
  const cols = catalogue.preview.filter((c) => c.category === category);
  return (
    cols.find((c) => c.serviceType === serviceType) ??
    cols.find((c) => c.serviceType === 'Any') ??
    (/^(mobile|fixed\/5g) complaints$/i.test(serviceType) ? cols.find((c) => c.serviceType === COVERS_BOTH_LINES) : undefined)
  );
}

/** What the Preview tells the agent when no rule applies. */
export const noRuleMessage = (category: string | undefined, serviceType: string): string =>
  `No customer details are configured for ${category ?? 'this query'} with ${serviceType}. Choose another service, or raise the ticket without them.`;

// ---- The Fixed/5G ticket description (workbook: Ticket Type vs Details View, 'Ticket Description Details (Auto-Stamp)') ----

/** The Query Categories whose Fixed/5G Complaints rule has its own description template; every other rule's description is its Details list. */
const FIXED_STAMP_CATEGORIES = ['Network Related', 'Service Related'];

export const usesFixedStamp = (rule: PreviewColumn | undefined): boolean => !!rule && rule.serviceType === 'Fixed/5G Complaints' && FIXED_STAMP_CATEGORIES.includes(rule.category);

/** The template's lines, in the workbook's order. */
export const FIXED_STAMP_LABELS = [
  'MSISDN',
  'Notification No',
  'Primary Contact No',
  'Plan Name',
  'Count of Mesh',
  'ONT Type',
  'ONT S/N',
  'CPE S/N',
  'STB S/N',
  'Address (Zone / Street / Building)',
  'Kahramaa / Vodafone ID',
  'Open Orders',
  'Barring Status',
  'FUP Status',
  'Surepay last bucket used',
  'Spend Limit',
  'Installation Date',
  'Installation Remarks',
  'Previous Tickets (Last 3 Months)',
  'Bell Notification / 5G Site Lock / Throttling',
] as const;

export type FixedStampValues = Partial<Record<(typeof FIXED_STAMP_LABELS)[number], string>>;

/** The template filled in: every line is listed, a value the records do not give reads "Not on file". */
export const fixedStampLines = (v: FixedStampValues): { label: string; value: string }[] => FIXED_STAMP_LABELS.map((label) => ({ label, value: v[label] ?? 'Not on file' }));

// ---- FR-08: one retrieval, for the interaction's trail ----

export type RetrievalStatus = 'Retrieved' | 'Partial' | 'No match';

/** How a retrieval went: no rule, every field answered, or some fields without a value. */
export const retrievalStatus = (hasRule: boolean, fields: number, answered: number): RetrievalStatus => (!hasRule ? 'No match' : answered >= fields ? 'Retrieved' : 'Partial');

/** The audit line of a retrieval: MSISDN reference, Query Type, detected Service Type, rule and status (the interaction step carries the time). */
export const retrievalAuditDetail = (a: { msisdn?: string; category?: string; serviceType: string; ruleId?: string; status: RetrievalStatus; fields: number; answered: number }): string =>
  [
    `MSISDN ${a.msisdn ?? 'not selected'}`,
    `Query Type ${a.category ?? 'unmapped'}`,
    `Service Type ${a.serviceType}`,
    a.ruleId ? `Rule ${a.ruleId}` : 'No rule',
    a.status === 'No match' ? 'Status No match' : `Status ${a.status} (${a.answered}/${a.fields} fields)`,
  ].join(' | ');
