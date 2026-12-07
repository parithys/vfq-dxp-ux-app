import { useEffect, useState } from 'react';
import { loadConfigFile } from '../../../engines/configEngine';
import type { CustomerService } from '../../../engines/customerServicesEngine';

export interface QueryIssue {
  id: string;
  name: string;
  /** Absent until the issue-to-category mapping is supplied. */
  category?: string;
  /** The issue's default Query Service Type - decides Complaints vs Requests. Absent = Complaints. */
  serviceType?: string;
  /** The matching real Siebel VFQA_TT_ACTUAL_ISSUE value, where one exists. */
  ticketActualIssue?: string;
  /** Ticket classification from the categorization workbook. */
  summary?: string;
  subSummary?: string;
  area?: string;
  subArea?: string;
  routing?: 'onshore-offshore' | 'collections' | 'number-management' | 'outlet';
  /** Primary severity from the workbook (BAU, Critical, Minor, Network, Non-Critical, or "N/A" - see `meaningful`). */
  severity?: string;
  /** Severity-2 and the condition the workbook gives for it ("Critical, If the customer number is barred"). */
  severity2?: string;
  severityComment?: string;
  /** The ticket's Source column ("Customer"). */
  source?: string;
  /** The workbook's routing words as written, and its Service Type / Segment / Nationality / Language columns ("Any"). */
  routingLogic?: string;
  queue?: string;
  routingAttributes?: { serviceType?: string; segment?: string; nationality?: string; language?: string };
  /** Set when the Actual Issue column was blank and the issue's name equals a value of the Actual Issue list. */
  actualIssueBasis?: 'name-equals-list-value';
  /** Cell comments on the workbook row, by column header ("New TT Category to be Created"): the value is not in the ticketing system yet. */
  workbookComments?: Record<string, string[]>;
  /** Row in the workbook's issue sheet. */
  sourceRow?: number;
  ticketCategory?: string;
  keywords?: string[];
}

/** Which Details fields the Preview shows for one Query Category + Query Service Type, in order. */
export interface PreviewColumn {
  category: string;
  serviceType: string;
  /** The Auto-Fetch rule for this combination (MAP-01 ...) and its match key. */
  ruleId?: string;
  matchKey?: string;
  fields: string[];
}

export interface QueryIssueCatalogue {
  examples: string[];
  issues: QueryIssue[];
  preview: PreviewColumn[];
}

/**
 * A workbook value that says something. "N/A" and "#N/A" are the workbook's marks for "nothing applies" and stay in the
 * config as written; a screen that shows or sends the value goes through here.
 */
export const meaningful = (v: string | undefined): string | undefined => (v === undefined || /^#?N\/A$/i.test(v.trim()) ? undefined : v);

/** The six choices offered when no MSISDN is selected (the workbook's own spellings). */
export const QUERY_SERVICE_TYPES = [
  'Mobile Complaints',
  'Fixed/5G Complaints',
  'Mobile/Fixed/5G Complaints',
  'Mobile Requests',
  'Fixed/5G Request',
  'Any',
] as const;

let loaded: Promise<QueryIssueCatalogue | undefined> | undefined;
export function useQueryIssueCatalogue(): QueryIssueCatalogue | undefined {
  const [cat, setCat] = useState<QueryIssueCatalogue | undefined>();
  useEffect(() => {
    loaded ??= loadConfigFile<QueryIssueCatalogue>('query-issues.json').catch(() => undefined);
    let cancelled = false;
    void loaded.then((c) => !cancelled && setCat(c));
    return () => {
      cancelled = true;
    };
  }, []);
  return cat;
}

/** The agent's input as keywords: split on whitespace (and '+' / ','), extra spaces and edges ignored, case-insensitive. */
export const queryKeywords = (term: string): string[] =>
  // '+' and ',' separate keywords like a space does; a token with no letter or digit (a stray '+', '-', '&') is dropped.
  term.toLowerCase().split(/[\s+,]+/).filter((k) => /[a-z0-9]/.test(k));

/** Start index of every word in the text (a word starts after any non-alphanumeric character). */
const wordStarts = (lower: string): number[] => {
  const out: number[] = [];
  for (let i = 0; i < lower.length; i++) if (/[a-z0-9]/.test(lower[i]) && (i === 0 || !/[a-z0-9]/.test(lower[i - 1]))) out.push(i);
  return out;
};

/**
 * Character ranges of `text` matched by the keywords, or undefined when any keyword is missing. A keyword matches the
 * beginning of a word ("incorr" matches "Incorrect"); each keyword may sit anywhere and in any order.
 */
export function matchRanges(text: string, keywords: string[]): [number, number][] | undefined {
  if (keywords.length === 0) return undefined;
  const lower = text.toLowerCase();
  const starts = wordStarts(lower);
  const ranges: [number, number][] = [];
  for (const k of keywords) {
    const at = starts.find((i) => lower.startsWith(k, i));
    if (at === undefined) return undefined;
    ranges.push([at, at + k.length]);
  }
  // Merge overlaps so every character is marked once.
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  return merged;
}

/** Query Issues whose name contains every keyword (see matchRanges). */
export const searchQueryIssues = (issues: QueryIssue[], term: string): QueryIssue[] => {
  const keywords = queryKeywords(term);
  return keywords.length === 0 ? [] : issues.filter((i) => matchRanges(i.name, keywords));
};

/**
 * Query Service Type from a selected MSISDN: the line decides Mobile vs Fixed/5G, the issue's own default service type
 * decides Complaints vs Requests. Undefined when the line is neither (nothing to derive from).
 */
export function deriveQueryServiceType(issue: QueryIssue, service: CustomerService | undefined): string | undefined {
  if (!service) return undefined;
  const line = service.tab === 'mobile' ? 'Mobile' : service.tab === 'fibre' ? 'Fixed/5G' : undefined;
  if (!line) return undefined;
  if (!/request/i.test(issue.serviceType ?? '')) return `${line} Complaints`;
  // The workbook spells the two request types differently: "Mobile Requests", "Fixed/5G Request".
  return line === 'Mobile' ? 'Mobile Requests' : 'Fixed/5G Request';
}

/**
 * The Details fields for a category + service type. Exact match first; then the category's "Any" column; then a
 * column of the same category on the same line (Mobile / Fixed); then the category's first column.
 */
export function previewFieldsFor(catalogue: QueryIssueCatalogue, category: string | undefined, serviceType: string): string[] {
  const cols = catalogue.preview.filter((c) => c.category === category);
  if (cols.length === 0) return ['Account Number', 'MSISDN', 'Plan Name'];
  const line = /fixed/i.test(serviceType) ? /fixed/i : /mobile/i;
  const hit = cols.find((c) => c.serviceType === serviceType) ?? cols.find((c) => c.serviceType === 'Any') ?? cols.find((c) => line.test(c.serviceType)) ?? cols[0];
  return hit.fields;
}

export interface TicketRouting {
  /** The queue to pre-select; absent when the workbook leaves the choice to the team / outlet. */
  queue?: string;
  /** Why, in the agent's words. */
  basis: string;
}

const ONSHORE_SEGMENT = /vvip|vip|black|public|government|large/i;

/**
 * Queue routing from the categorization workbook. Collections and Number Management issues go to their own queues.
 * "Onshore / Offshore" issues follow the workbook's rule: Qatari, Arabic-speaking, and VVIP / VIP / Black / Public /
 * Government / Large customers are ONSHORE; expat, non-Arabic and SME / SOHO / other customers are OFFSHORE. The
 * workbook lists both sets without saying which wins when they overlap, so a priority segment is checked first, then
 * Qatari or Arabic (onshore), else offshore. Issues routed "based on outlet ID/team" have no queue to derive.
 */
export function routeTicket(issue: QueryIssue, customer: { segment?: string; nationality?: string } | undefined, language: string | undefined): TicketRouting | undefined {
  switch (issue.routing) {
    case 'collections':
      return { queue: 'Collections Queue', basis: 'Collections issues are routed to the Collections Queue.' };
    case 'number-management':
      return { queue: 'Number Management Queue', basis: 'Number requests are routed to the Number Management Queue.' };
    case 'outlet':
      return { basis: 'This issue is routed by the outlet ID / team - choose the queue.' };
    case 'onshore-offshore': {
      const segment = customer?.segment ?? '';
      const onshore = ONSHORE_SEGMENT.test(segment) || customer?.nationality === 'Qatari' || /arabic/i.test(language ?? '');
      const why = ONSHORE_SEGMENT.test(segment) ? `${segment} segment` : customer?.nationality === 'Qatari' ? 'Qatari customer' : /arabic/i.test(language ?? '') ? 'Arabic-speaking customer' : 'expat / non-Arabic customer';
      return { queue: onshore ? 'Onshore Queue' : 'Offshore Queue', basis: `${onshore ? 'Onshore' : 'Offshore'} routing: ${why}.` };
    }
    default:
      return undefined;
  }
}

/** How a service type reads on a tag: the workbook's "Any" is shown as "Others". */
export const serviceTypeLabel = (t: string): string => (t === 'Any' ? 'Others' : t);

// ---- Browsing the query hierarchy (BRSD CRE-01.4) and keeping the search across views (CRE-01.10) ----

export interface BrowseItem {
  key: string;
  label: string;
  count: number;
}

export type BrowseLevel = { level: 'category'; items: BrowseItem[] } | { level: 'serviceType'; items: BrowseItem[] } | { level: 'issue'; issues: QueryIssue[] };

/**
 * The next level of the query hierarchy from what the agent has chosen so far, using the workbook's own levels: Query Category, then Query Service Type,
 * then the Query Issue. Nothing chosen: the categories; a category: its service types; a category and a service type: its issues.
 */
export function browseLevel(issues: QueryIssue[], category?: string, serviceType?: string): BrowseLevel {
  const count = (values: (string | undefined)[], label: (v: string) => string): BrowseItem[] => {
    const m = new Map<string, number>();
    for (const v of values) if (v) m.set(v, (m.get(v) ?? 0) + 1);
    return [...m].map(([key, n]) => ({ key, label: label(key), count: n })).sort((a, b) => a.label.localeCompare(b.label));
  };
  if (!category) return { level: 'category', items: count(issues.map((i) => i.category), (v) => v) };
  const inCategory = issues.filter((i) => i.category === category);
  if (!serviceType) return { level: 'serviceType', items: count(inCategory.map((i) => i.serviceType), serviceTypeLabel) };
  return { level: 'issue', issues: inCategory.filter((i) => i.serviceType === serviceType) };
}

/** What the query flow keeps while the agent is in another view, so coming back resumes where they were. */
export interface QueryFlowSnapshot {
  query: string;
  issueId: string;
  msisdnRef: string;
  manualType: string;
  category: string;
  serviceType: string;
}

export const queryFlowKey = (customerId: string): string => `vfq-query-flow:${customerId}`;

export const isEmptySnapshot = (s: QueryFlowSnapshot): boolean => !(s.query || s.issueId || s.msisdnRef || s.manualType || s.category || s.serviceType);

/** Reads a stored snapshot; anything missing, malformed or of the wrong shape is an empty one (the flow just starts fresh). */
export function parseSnapshot(raw: string | null | undefined): QueryFlowSnapshot {
  const empty: QueryFlowSnapshot = { query: '', issueId: '', msisdnRef: '', manualType: '', category: '', serviceType: '' };
  try {
    const v = JSON.parse(raw ?? 'null') as Partial<Record<keyof QueryFlowSnapshot, unknown>> | null;
    if (!v || typeof v !== 'object') return empty;
    const str = (x: unknown): string => (typeof x === 'string' ? x : '');
    return { query: str(v.query), issueId: str(v.issueId), msisdnRef: str(v.msisdnRef), manualType: str(v.manualType), category: str(v.category), serviceType: str(v.serviceType) };
  } catch {
    return empty;
  }
}
