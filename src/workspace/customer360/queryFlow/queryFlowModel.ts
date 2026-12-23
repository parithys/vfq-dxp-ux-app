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
/** The categorization workbook, read once; undefined when it could not be loaded. */
export const loadQueryIssueCatalogue = (): Promise<QueryIssueCatalogue | undefined> => (loaded ??= loadConfigFile<QueryIssueCatalogue>('query-issues.json').catch(() => undefined));

export function useQueryIssueCatalogue(): QueryIssueCatalogue | undefined {
  const [cat, setCat] = useState<QueryIssueCatalogue | undefined>();
  useEffect(() => {
    let cancelled = false;
    void loadQueryIssueCatalogue().then((c) => !cancelled && setCat(c));
    return () => {
      cancelled = true;
    };
  }, []);
  return cat;
}

/** A search starts at three characters: one or two give a list too broad to read. */
export const MIN_SEARCH_LENGTH = 3;

/** Whether what the agent typed is long enough to search: at least one keyword of three or more characters. */
export const isSearchable = (term: string): boolean => queryKeywords(term).some((k) => k.length >= MIN_SEARCH_LENGTH);

/** The agent's input as keywords: split on whitespace (and '+' / ','), extra spaces and edges ignored, case-insensitive. */
export const queryKeywords = (term: string): string[] =>
  // '+' and ',' separate keywords like a space does; a token with no letter or digit (a stray '+', '-', '&') is dropped.
  // Punctuation at a token's edges is not part of the word: "(current)" is searched as "current".
  term.toLowerCase().split(/[\s+,]+/).map((k) => k.replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')).filter((k) => /[a-z0-9]/.test(k));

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

/**
 * Where a keyword may match: the issue's name, the text the agent reads in the list. A suggestion always has what was typed in it (the Query Categories row, not the
 * issues, is where a category word is found).
 */
const SEARCH_FIELDS: { weight: number; text: (i: QueryIssue) => (string | undefined)[] }[] = [{ weight: 100, text: (i) => [i.name] }];

const startsAWord = (text: string | undefined, k: string): boolean => {
  if (!text) return false;
  const lower = text.toLowerCase();
  return wordStarts(lower).some((i) => lower.startsWith(k, i));
};

/** Edit distance, stopping early once it passes 1 (all a one-typo match needs). */
const withinOneEdit = (a: string, b: string): boolean => {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return true;
  const rest = (x: string, y: string) => x.slice(i) === y.slice(i);
  return rest(a.slice(0, i) + a.slice(i + 1), b) || rest(a, b.slice(0, i) + b.slice(i + 1)) || a.slice(i + 1) === b.slice(i + 1);
};

/** A keyword of four or more letters that is one typo away from the start of a word ("billng" for "billing"). */
const nearAWord = (text: string | undefined, k: string): boolean => {
  if (!text || k.length < 4) return false;
  return (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).some((w) => w.length >= 3 && (withinOneEdit(k, w.slice(0, k.length)) || withinOneEdit(k, w)));
};

/** What a keyword scores on an issue: the best field's weight, or 0 when no field has it. `near` allows one typo. */
const keywordScore = (i: QueryIssue, k: string, near: boolean): number => {
  for (const f of SEARCH_FIELDS) {
    const texts = f.text(i);
    if (texts.some((t) => startsAWord(t, k))) return f.weight;
  }
  if (!near) return 0;
  for (const f of SEARCH_FIELDS) if (f.text(i).some((t) => nearAWord(t, k))) return f.weight / 2;
  return 0;
};

export interface QuerySearchResult {
  issues: QueryIssue[];
  /** True when nothing matched exactly and these are the close matches (one typo away). */
  closeMatches: boolean;
}

/**
 * Query Issues for what the agent typed, best first. Every keyword must be in the issue's name (a word starting with it, any order); ties keep the catalogue's order.
 * When nothing matches exactly, keywords that are one typo away from a word of the name are tried, so a slip does not empty the list.
 */
export function searchQueryIssuesRanked(issues: QueryIssue[], term: string): QuerySearchResult {
  const keywords = queryKeywords(term);
  if (!isSearchable(term)) return { issues: [], closeMatches: false };
  const run = (near: boolean) =>
    issues
      .map((issue, order) => {
        const scores = keywords.map((k) => keywordScore(issue, k, near));
        const inName = keywords.every((k) => startsAWord(issue.name, k));
        return { issue, order, total: scores.every((x) => x > 0) ? scores.reduce((a, b) => a + b, 0) + (inName ? 50 : 0) : 0 };
      })
      .filter((r) => r.total > 0)
      .sort((a, b) => b.total - a.total || a.order - b.order)
      .map((r) => r.issue);
  const exact = run(false);
  if (exact.length > 0) return { issues: exact, closeMatches: false };
  return { issues: run(true), closeMatches: true };
}

/** Query Issues for the typed value, best first (see searchQueryIssuesRanked). */
export const searchQueryIssues = (issues: QueryIssue[], term: string): QueryIssue[] => searchQueryIssuesRanked(issues, term).issues;

export interface CategoryHit {
  category: string;
  /** How many Query Issues the category holds. */
  count: number;
}

/** The Query Categories whose name matches what the agent typed (every keyword starts a word of it), with how many issues each holds. */
export function searchQueryCategories(issues: QueryIssue[], term: string): CategoryHit[] {
  const keywords = queryKeywords(term);
  if (!isSearchable(term)) return [];
  const counts = new Map<string, number>();
  for (const i of issues) if (i.category) counts.set(i.category, (counts.get(i.category) ?? 0) + 1);
  return [...counts]
    .filter(([c]) => keywords.every((k) => startsAWord(c, k)) || keywords.every((k) => startsAWord(c, k) || nearAWord(c, k)))
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count || a.category.localeCompare(b.category));
}

/** Character ranges of `text` that the keywords begin a word of (a keyword the text lacks is skipped, so a match found in another field still marks what it can). */
export function highlightRanges(text: string, keywords: string[]): [number, number][] {
  const lower = text.toLowerCase();
  const starts = wordStarts(lower);
  const ranges: [number, number][] = [];
  for (const k of keywords) {
    const at = starts.find((i) => lower.startsWith(k, i));
    if (at !== undefined) ranges.push([at, at + k.length]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([...r]);
  }
  return merged;
}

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
export function routeTicket(issue: Pick<QueryIssue, 'routing'>, customer: { segment?: string; nationality?: string } | undefined, language: string | undefined): TicketRouting | undefined {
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
  /** The lines the agent selected (any number, none included). */
  msisdnRefs: string[];
  /** The agent chose no number: a lone line is then not selected for them. */
  msisdnNone: boolean;
  manualType: string;
  category: string;
  serviceType: string;
  /** How the search looked when it was left. */
  view?: SearchView;
}

/** What the agent sees of a search beyond what was searched and chosen, so that it resumes exactly where it was left. */
export interface SearchView {
  /** The text in the search box, which may not have been searched yet. */
  typed: string;
  /** The Ticket Type whose issues are listed, if any. */
  typeView: string;
  /** How many issues, and how many pages, sections and fields, are shown (0: the first page of them). */
  shown: number;
  hitsShown: number;
  /** When the agent paused the search; blank while it is not paused. */
  pausedAt: string;
}

export const queryFlowKey = (customerId: string): string => `vfq-query-flow:${customerId}`;

export const isEmptySnapshot = (s: QueryFlowSnapshot): boolean => !(s.query || s.issueId || s.msisdnRefs.length || s.msisdnNone || s.manualType || s.category || s.serviceType || s.view?.typed || s.view?.typeView);

/** Reads a stored snapshot; anything missing, malformed or of the wrong shape is an empty one (the flow just starts fresh). */
export function parseSnapshot(raw: string | null | undefined): QueryFlowSnapshot {
  const empty: QueryFlowSnapshot = { query: '', issueId: '', msisdnRefs: [], msisdnNone: false, manualType: '', category: '', serviceType: '' };
  try {
    const v = JSON.parse(raw ?? 'null') as Partial<Record<keyof QueryFlowSnapshot, unknown>> | null;
    if (!v || typeof v !== 'object') return empty;
    const str = (x: unknown): string => (typeof x === 'string' ? x : '');
    // Earlier snapshots held one line under `msisdnRef`.
    const refs = Array.isArray(v.msisdnRefs) ? v.msisdnRefs.filter((r): r is string => typeof r === 'string' && r !== '') : str((v as { msisdnRef?: unknown }).msisdnRef) ? [str((v as { msisdnRef?: unknown }).msisdnRef)] : [];
    const w = v.view as Partial<Record<keyof SearchView, unknown>> | undefined;
    const count = (x: unknown): number => (typeof x === 'number' && Number.isInteger(x) && x > 0 ? x : 0);
    const view = w && typeof w === 'object' ? { view: { typed: str(w.typed), typeView: str(w.typeView), shown: count(w.shown), hitsShown: count(w.hitsShown), pausedAt: str(w.pausedAt) } } : {};
    return { ...view, query: str(v.query), issueId: str(v.issueId), msisdnRefs: [...new Set(refs)], msisdnNone: v.msisdnNone === true, manualType: str(v.manualType), category: str(v.category), serviceType: str(v.serviceType) };
  } catch {
    return empty;
  }
}

// ---- The Query Categories drawer: every category as an accordion, narrowed by a search ----

export interface CategoryGroup {
  category: string;
  /** The issues shown under it. */
  count: number;
  /** Those issues by Query Service Type, in the workbook's own wording. */
  byServiceType: { serviceType: string; label: string; issues: QueryIssue[] }[];
}

/**
 * The categories for the drawer's accordion, alphabetical. A search matches a category by its name (then all its issues show) or by the names of its issues (then
 * only those show); a category with nothing left is dropped. Case-insensitive; no search lists every category with all its issues. Issues with no category are left out,
 * as in the browse path.
 */
export function categoryAccordion(issues: QueryIssue[], term: string): CategoryGroup[] {
  const q = term.trim().toLowerCase();
  const byCategory = new Map<string, QueryIssue[]>();
  for (const i of issues) if (i.category) byCategory.set(i.category, [...(byCategory.get(i.category) ?? []), i]);
  return [...byCategory]
    .sort(([a], [b]) => a.localeCompare(b))
    .flatMap(([category, all]) => {
      const shown = !q || category.toLowerCase().includes(q) ? all : all.filter((i) => i.name.toLowerCase().includes(q));
      if (shown.length === 0) return [];
      const types = new Map<string, QueryIssue[]>();
      for (const i of shown) types.set(i.serviceType ?? '', [...(types.get(i.serviceType ?? '') ?? []), i]);
      const byServiceType = [...types]
        .map(([serviceType, list]) => ({ serviceType, label: serviceType ? serviceTypeLabel(serviceType) : 'Other', issues: list }))
        .sort((a, b) => a.label.localeCompare(b.label));
      return [{ category, count: shown.length, byServiceType }];
    });
}

// ---- Dependent choices: Query Service Type, MSISDN and the interaction's Topic / Sub-Topic / Area follow the Query Category (the approved categorisation mapping) ----

/**
 * The Query Service Types valid for a Query Category: the ones its issues carry in the categorisation workbook. An issue whose type is "Any" places no restriction,
 * so a category holding one allows every type. No category (unmapped): every type.
 */
export function serviceTypesForCategory(issues: QueryIssue[], category: string | undefined): string[] {
  if (!category) return [...QUERY_SERVICE_TYPES];
  const own = issues.filter((i) => i.category === category);
  if (own.length === 0 || own.some((i) => !i.serviceType || i.serviceType === 'Any')) return [...QUERY_SERVICE_TYPES];
  const present = new Set(own.map((i) => i.serviceType as string));
  return QUERY_SERVICE_TYPES.filter((t) => present.has(t));
}

/** Whether a line (Customer 360 tab: mobile or fibre) can carry a query of this Query Service Type. "Any" and the mixed type fit both; no type chosen: any line. */
export function lineFitsServiceType(tab: string, serviceType: string | undefined): boolean {
  if (!serviceType || serviceType === 'Any' || serviceType === 'Mobile/Fixed/5G Complaints') return true;
  return /fixed/i.test(serviceType) ? tab === 'fibre' : tab === 'mobile';
}

/** The Query Service Types a customer can use: those of `types` that at least one of the lines (tab: mobile or fibre, active or not as the caller has filtered) can carry. */
export const serviceTypesWithLines = (types: string[], lines: { tab: string }[]): string[] => types.filter((t) => lines.some((l) => lineFitsServiceType(l.tab, t)));

export interface ChoiceScope {
  category?: string;
  serviceType?: string;
}

/** The issues the mapping allows under this scope: the category's, and those of the chosen Query Service Type (an "Any" issue fits every type). */
function inScope(issues: QueryIssue[], scope: ChoiceScope): QueryIssue[] {
  return issues.filter((i) => (!scope.category || i.category === scope.category) && (!scope.serviceType || scope.serviceType === 'Any' || scope.serviceType === 'Mobile/Fixed/5G Complaints' || !i.serviceType || i.serviceType === 'Any' || i.serviceType === scope.serviceType));
}

const distinct = (xs: (string | undefined)[]): string[] => [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b));

/** Topic, Sub-Topic and Area options valid together: Topics of the scope; Sub-Topics of the chosen Topic; Areas of the chosen Topic and Sub-Topic (each only when chosen). */
export function scopedClassificationChoices(issues: QueryIssue[], scope: ChoiceScope, topic?: string, subTopic?: string) {
  const pool = inScope(issues, scope);
  const forTopic = topic ? pool.filter((i) => meaningful(i.summary) === topic) : pool;
  const forSub = topic && subTopic ? forTopic.filter((i) => meaningful(i.subSummary) === subTopic) : forTopic;
  return {
    topics: distinct(pool.map((i) => meaningful(i.summary))),
    subTopics: topic ? distinct(forTopic.map((i) => meaningful(i.subSummary))) : [],
    areas: distinct(forSub.map((i) => meaningful(i.area))),
  };
}

/** The agent's overrides that are still a valid combination under the scope; one that is not any more is dropped (the Knowledge Base's own value shows instead). */
export function pruneOverrides(overrides: Partial<Record<'topic' | 'subTopic' | 'area', string>>, issues: QueryIssue[], scope: ChoiceScope): Partial<Record<'topic' | 'subTopic' | 'area', string>> {
  const out: Partial<Record<'topic' | 'subTopic' | 'area', string>> = {};
  const all = scopedClassificationChoices(issues, scope);
  if (overrides.topic && all.topics.includes(overrides.topic)) out.topic = overrides.topic;
  const t = out.topic;
  if (overrides.subTopic && t && scopedClassificationChoices(issues, scope, t).subTopics.includes(overrides.subTopic)) out.subTopic = overrides.subTopic;
  if (overrides.area && scopedClassificationChoices(issues, scope, t, out.subTopic).areas.includes(overrides.area)) out.area = overrides.area;
  return out;
}
