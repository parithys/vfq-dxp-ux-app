import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, EmptyState, GRID, Icon, BACK_ICON, CHEVRON_RIGHT } from '@vfq-it-stack/dxp-ui';
import type { Customer360Data } from '../../../engines/customer360Engine';
import { isActiveService, type CustomerService } from '../../../engines/customerServicesEngine';
import { IconTile, SearchBox } from '../sections/C360Kit';
import { IC } from '../sections/c360KitModel';
import { CARD_IDLE, CARD_SELECTED, SelectedTick } from '../../../components/primitives/offerCardParts';
import { QueryPreviewModal } from './QueryPreviewModal';
import { QueryCategoriesDrawer } from './QueryCategoriesDrawer';
import { CloseInteractionDrawer } from './CloseInteractionDrawer';
import type { CloseInteractionDetails } from './CloseInteractionDrawer';
import { loadConfigFile } from '../../../engines/configEngine';
import { revealContainer, revealField, searchHierarchy, useFieldIndex, type HitLevel } from './containerIndex';
import { QUERY_SERVICE_TYPES, meaningful, deriveQueryServiceType, lineFitsServiceType, pruneOverrides, scopedClassificationChoices, serviceTypesForCategory, MIN_SEARCH_LENGTH, highlightRanges, isEmptySnapshot, isSearchable, parseSnapshot, queryFlowKey, queryKeywords, routeTicket, searchQueryCategories, searchQueryIssuesRanked, serviceTypeLabel, useQueryIssueCatalogue } from './queryFlowModel';
import type { QueryIssue } from './queryFlowModel';
import { useNavigate } from '../../../lib/router';
import { useEntityOps, useEntityRecords } from '../../../services/entityHooks';
import { getCustomer360 } from '../../../engines/customer360Engine';
import { lineDetailsOf } from './lineDetailsModel';
import type { LineDetails } from './lineDetailsModel';
import { useAction, useAppSelector } from '../../../stores/hooks';
import { notificationActions } from '../../../stores/notificationSlice';
import { canOverrideInteractionFields, canSeeCtiReferenceNumber, canSeeQnomyTicketNumber } from '../../../engines/agentPrivilegeEngine';
import { addStep, buildInteractionRecord, classificationOf, interactionClosure, interactionKey, interactionUpdate, parseInteraction, withOverrides, type InteractionResolution, type InteractionState } from './interactionModel';
import { SYNTHETIC_CLASS } from '../../../data/synthetic/syntheticMarker';
import { sameNumber } from '../../support/createTicketModel';
import { PRESENT_LABEL, isPresentLine, numberMatchMessage, presentMsisdn, verifyPresentNumber, type CtiCallRecord } from '../../../engines/presentMsisdn';
import type { CreateTicketContext } from '../../support/CreateTicketPage';

// Service type is always blue, so a category never uses blue: Network Related red, every other category purple.
const PENDING = 'Category pending';
const newInteractionId = () => `ACT-${Date.now().toString().slice(-8)}`;
/** How many suggestions a search shows before "Show more". */
const RESULT_PAGE = 50;
/** How many pages, sections and fields a search shows before "Show more". */
const HIT_PAGE = 15;
const LEVEL_LABEL: Record<HitLevel, string> = { page: 'Page', section: 'Section', field: 'Field' };

/** The issue name with every matched keyword wrapped in <mark> (the app's search-match highlight). */

/** The text with every keyword it starts a word with wrapped in <mark> (the app's search-match highlight). */
function Highlighted({ text, keywords }: { text: string; keywords: string[] }) {
  const ranges = highlightRanges(text, keywords);
  const parts: React.ReactNode[] = [];
  let pos = 0;
  ranges.forEach(([a, b], i) => {
    if (a > pos) parts.push(text.slice(pos, a));
    parts.push(
      <mark key={i} className="highlight-mark font-semibold">
        {text.slice(a, b)}
      </mark>
    );
    pos = b;
  });
  if (pos < text.length) parts.push(text.slice(pos));
  return <>{parts}</>;
}

function Banner({ tone, children }: { tone: 'info' | 'success' | 'warn'; children: React.ReactNode }) {
  const bg = tone === 'info' ? 'bg-tone-blue-soft text-[var(--signal-blue)]' : tone === 'success' ? 'bg-tone-success text-success' : 'bg-[var(--warn-bg)] text-[var(--warn-text)]';
  return <p className={`rounded-[var(--radius-card)] cell-body ${bg}`}>{children}</p>;
}

/**
 * Customer 360's "How can we help today?" journey: find the customer's issue, confirm its category and service type,
 * preview the account facts that matter, then close the interaction or raise a trouble ticket - all without leaving
 * the customer.
 */

/**
 * Customer 360's "How can we help today?" journey: find the customer's issue, confirm its category and service type,
 * preview the account facts that matter, then close the interaction or raise a trouble ticket - all without leaving
 * the customer.
 */
export function QueryFlowCard({
  data,
  services,
  focusSignal = 0,
  goToTab,
  hasTab,
}: {
  data: Customer360Data;
  services: CustomerService[];
  /** Kept so Customer 360's callers need no change; a ticket is now created on the Create Ticket page, which the Ticket list reads from the same records. */
  onTicketCreated?: (ticket: Record<string, unknown>) => void;
  /** Bumped by "New Ticket" elsewhere: returns to the search step, focuses the box and brings the card into view. */
  /** Bumped by "New Ticket" elsewhere: returns to the search step, focuses the box and brings the card into view. */
  focusSignal?: number;
  goToTab?: (key: string) => void;
  /** Whether this role has the Customer 360 tab; sections of tabs it lacks are not offered. */
  /** Whether this role has the Customer 360 tab; sections of tabs it lacks are not offered. */
  hasTab?: (key: string) => boolean;
}) {
  const catalogue = useQueryIssueCatalogue();
  const navigate = useNavigate();
  // CRE-01.10: the search, the chosen issue, the chosen line and the browse path are kept for this customer while the agent is in another view, and are
  // read back when the card returns. They are cleared when the interaction is closed or a ticket is raised (reset).
  const storeKey = queryFlowKey(data.customer.customerId);
  const [snap] = useState(() => {
    try {
      return parseSnapshot(sessionStorage.getItem(storeKey));
    } catch {
      return parseSnapshot(undefined);
    }
  });
  const [query, setQuery] = useState(snap.query);
  const [issueId, setIssueId] = useState(snap.issueId);
  const [msisdnRef, setMsisdnRef] = useState(snap.msisdnRef);
  const [manualType, setManualType] = useState(snap.manualType);
  const [browseCategory, setBrowseCategory] = useState(snap.category);
  const [browseType, setBrowseType] = useState(snap.serviceType);
  const issue = useMemo(() => catalogue?.issues.find((i) => i.id === issueId) ?? null, [catalogue, issueId]);
  const setIssue = (r: QueryIssue | null) => setIssueId(r?.id ?? '');
  useEffect(() => {
    try {
      const next = { query, issueId, msisdnRef, manualType, category: browseCategory, serviceType: browseType };
      if (isEmptySnapshot(next)) sessionStorage.removeItem(storeKey);
      else sessionStorage.setItem(storeKey, JSON.stringify(next));
    } catch {
      /* storage blocked: the flow simply does not resume */
    }
  }, [storeKey, query, issueId, msisdnRef, manualType, browseCategory, browseType]);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const pushToast = useAction(notificationActions.pushToast);

  const cardRef = useRef<HTMLElement>(null);
  // "New Ticket" returns to the search step: state reset during render when the signal (or catalogue) changes, not in an effect.
  const [seen, setSeen] = useState({ focusSignal, catalogue });
  if (seen.focusSignal !== focusSignal || seen.catalogue !== catalogue) {
    setSeen({ focusSignal, catalogue });
    if (focusSignal && catalogue) {
      setIssue(null);
    }
  }
  useEffect(() => {
    if (!focusSignal || !catalogue) return;
    const t = window.setTimeout(() => {
      cardRef.current?.scrollIntoView({ block: 'center' });
      cardRef.current?.querySelector('input')?.focus();
    }, 50);
    return () => window.clearTimeout(t);
  }, [focusSignal, catalogue]);

  const keywords = useMemo(() => queryKeywords(query), [query]);
  const fieldIndex = useFieldIndex();
  // Where the typed word is in Customer 360: a page, a section or a field, each with its full path.
  const sectionHits = useMemo(() => (goToTab ? searchHierarchy(query, hasTab ?? (() => true), fieldIndex) : []), [query, goToTab, hasTab, fieldIndex]);
  const search = useMemo(() => (catalogue ? searchQueryIssuesRanked(catalogue.issues, query) : { issues: [], closeMatches: false }), [catalogue, query]);
  const results = search.issues;
  const categoryHits = useMemo(() => (catalogue ? searchQueryCategories(catalogue.issues, query) : []), [catalogue, query]);
  // The best RESULT_PAGE suggestions show first, the rest on request; a new search starts again from the first page (state adjusted during render).
  const [shown, setShown] = useState(RESULT_PAGE);
  const [hitsShown, setHitsShown] = useState(HIT_PAGE);
  const [shownFor, setShownFor] = useState(query);
  if (shownFor !== query) {
    setShownFor(query);
    setShown(RESULT_PAGE);
    setHitsShown(HIT_PAGE);
  }
  const visible = useMemo(() => results.slice(0, shown), [results, shown]);
  // The pages, sections and fields shown, grouped by page (the results of one page are already together).
  const hitGroups = useMemo(() => {
    const groups: { tab: string; page: string; hits: typeof sectionHits }[] = [];
    for (const h of sectionHits.slice(0, hitsShown)) {
      const last = groups[groups.length - 1];
      if (last && last.tab === h.tab) last.hits.push(h);
      else groups.push({ tab: h.tab, page: h.path[0], hits: [h] });
    }
    return groups;
  }, [sectionHits, hitsShown]);
  // Results grouped by Service Type > Category, in the order each group first appears (best match first).
  const resultGroups = useMemo(() => {
    const types = new Map<string, { key: string; serviceType?: string; categories: Map<string, { category?: string; issues: QueryIssue[] }> }>();
    for (const r of visible) {
      const serviceType = r.serviceType ? serviceTypeLabel(r.serviceType) : undefined;
      const t = types.get(serviceType ?? '') ?? { key: serviceType ?? '', serviceType, categories: new Map() };
      const c = t.categories.get(r.category ?? '') ?? { category: r.category, issues: [] };
      c.issues.push(r);
      t.categories.set(r.category ?? '', c);
      types.set(serviceType ?? '', t);
    }
    return [...types.values()].map((t) => ({ key: t.key, serviceType: t.serviceType, categories: [...t.categories.values()] }));
  }, [visible]);
  const lines = useMemo(() => services.filter((s) => s.tab === 'mobile' || s.tab === 'fibre'), [services]);
  const service = lines.find((s) => s.ref === msisdnRef);
  // The number the customer is present on: the Qnomy ticket's number (Retail Sales) or the call in progress (Customer Care). It is marked in the list and
  // listed first, so it stands out among the customer's other active lines; nothing is selected for the agent.
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const kioskMobileNumber = useAppSelector((s) => s.qnomyQueue.kioskMobileNumber);
  const assignedQTicketId = useAppSelector((s) => s.qnomyQueue.assignedQTicketId);
  const ctiCalls = useEntityRecords<CtiCallRecord>('cti-calls');
  const present = useMemo(
    () => presentMsisdn({ kioskMobileNumber, assignedQTicketId, calls: canSeeCtiReferenceNumber(personaId) ? ctiCalls : undefined, customerId: data.customer.customerId }),
    [kioskMobileNumber, assignedQTicketId, ctiCalls, personaId, data.customer.customerId],
  );
  const presentLine = lines.find((l) => isPresentLine(l.identifier, present));
  // Is that number registered under THIS customer's account? Other customers' numbers and the lines on other accounts tell "a different customer" from "not Vodafone".
  const allCustomers = useEntityRecords<{ customerId: string; phone?: string }>('customers');
  const allAssets = useEntityRecords<{ accountId?: string; serviceId?: string }>('installed-assets');
  const numberMatch = useMemo(() => {
    const mine = new Set(data.accounts.map((a) => a.accountId));
    const others = [
      ...(allCustomers ?? []).filter((c) => c.customerId !== data.customer.customerId).map((c) => c.phone),
      ...(allAssets ?? []).filter((a) => !mine.has(String(a.accountId))).map((a) => a.serviceId),
    ];
    return verifyPresentNumber(present, lines, others);
  }, [present, lines, allCustomers, allAssets, data.accounts, data.customer.customerId]);
  // Only a registered line that is not Active is announced: a verified number is shown by its marked line in the list, and a number that is not registered under this account is
  // not announced at all.
  const matchMessage = present && numberMatch === 'not-active' ? numberMatchMessage(numberMatch, present) : undefined;
  // The line the customer is on is selected for the agent when the card first knows it (and not again, so choosing "Not Selected" or another line sticks).
  const [autoSelectedFor, setAutoSelectedFor] = useState('');
  if (presentLine && autoSelectedFor !== presentLine.ref) {
    setAutoSelectedFor(presentLine.ref);
    if (!msisdnRef) setMsisdnRef(presentLine.ref);
  }
  // The approved categorisation mapping decides what fits together: the Query Service Types of the issue's category, the lines those types can carry, and (below) the
  // Topic / Sub-Topic / Area that go with them. A choice that stops being valid when another changes is dropped.
  const validTypes = useMemo(() => (catalogue ? serviceTypesForCategory(catalogue.issues, issue?.category) : [...QUERY_SERVICE_TYPES]), [catalogue, issue?.category]);
  // Only one Query Service Type applies to the issue (a Mobile-only category): it is the type, nothing to choose. Otherwise the agent's pick.
  const chosenType = manualType || (issue && validTypes.length === 1 ? validTypes[0] : '');
  const lineOptions = useMemo(
    () =>
      // Only active lines are offered: a suspended or otherwise inactive number is not one the query can be raised on (the match message above says when the number the customer is on is one).
      [...lines]
        .filter(isActiveService)
        .filter((l) => (chosenType ? lineFitsServiceType(l.tab, chosenType) : validTypes.some((t) => lineFitsServiceType(l.tab, t))))
        .sort((a, b) => Number(isPresentLine(b.identifier, present)) - Number(isPresentLine(a.identifier, present))),
    [lines, present, chosenType, validTypes],
  );
  if (msisdnRef && !lineOptions.some((l) => l.ref === msisdnRef)) setMsisdnRef('');
  if (manualType && !validTypes.includes(manualType)) setManualType('');
  const rawDerived = issue ? deriveQueryServiceType(issue, service) : undefined;
  const derivedType = rawDerived && validTypes.includes(rawDerived) ? rawDerived : undefined;
  const serviceType = derivedType ?? (chosenType || undefined);
  // ---- The interaction: created when the agent selects a query, then kept up to date with what the Knowledge Base gives for it (and what a permitted agent changes).
  const ops = useEntityOps();
  const [interaction, setInteraction] = useState<InteractionState | undefined>(() => {
    try {
      return parseInteraction(sessionStorage.getItem(interactionKey(data.customer.customerId)));
    } catch {
      return undefined;
    }
  });
  const canOverride = canOverrideInteractionFields(personaId);
  const interactionId = interaction?.id;
  const scope = useMemo(() => ({ category: issue?.category, serviceType }), [issue?.category, serviceType]);
  const classification = useMemo(
    () => (issue ? withOverrides(classificationOf(issue), canOverride && catalogue ? pruneOverrides(interaction?.overrides ?? {}, catalogue.issues, scope) : {}) : undefined),
    [issue, canOverride, interaction, catalogue, scope],
  );
  const storedInteraction = useRef<string | undefined>(interaction?.id);
  const channel = canSeeQnomyTicketNumber(personaId) ? 'Store' : 'Call Center';
  const agentId = useAppSelector((s) => s.auth.profile?.userId);
  const accountId = data.accounts[0]?.accountId;
  const customerId = data.customer.customerId;
  useEffect(() => {
    try {
      if (interaction) sessionStorage.setItem(interactionKey(customerId), JSON.stringify(interaction));
      else sessionStorage.removeItem(interactionKey(customerId));
    } catch {
      /* storage blocked: the interaction is still saved, it is just not resumed by id */
    }
  }, [customerId, interaction]);
  useEffect(() => {
    if (!issue || !interactionId || !classification) return;
    const input = { id: interactionId, accountId, customerId, channel, agentId, issue, serviceType, msisdn: service?.identifier, classification, steps: interaction?.steps, external: interaction?.external };
    const exists = storedInteraction.current === interactionId;
    storedInteraction.current = interactionId;
    void (exists ? ops.updateRecord('customer-activities', 'activityNumber', interactionId, interactionUpdate(input)) : ops.createRecord('customer-activities', buildInteractionRecord(input)));
  }, [ops, issue, interactionId, classification, accountId, customerId, channel, agentId, serviceType, service?.identifier, interaction?.steps, interaction?.external]);

  const routing = issue ? routeTicket(issue, data.customer, (data.contacts[0] as { preferredLanguage?: string } | undefined)?.preferredLanguage) : undefined;

  // Choosing an issue, from the search results or the drawer.
  const chooseIssue = (r: QueryIssue) => {
    setIssue(r);
    // A new query is a new classification for the same interaction (one is created on the first query).
    setInteraction((prev) => addStep({ id: prev?.id ?? newInteractionId(), overrides: {}, steps: prev?.steps, external: prev?.external }, 'Query selected', [r.name, r.category].filter(Boolean).join(' - ')));
    // The agent chooses the MSISDN or the Query Service Type themselves: nothing is pre-selected, and Preview Details waits for one of them.
    setManualType('');
  };

  // The Preview shows as soon as there is a service type (FR-01: no separate lookup). Each retrieval is a troubleshooting step carrying its audit line (FR-08: MSISDN, Query Type,
  // Service Type, rule, status; the step's own time), reported by the Preview when it reads the customer's values.
  const logRetrieval = useCallback((step: string, detail: string) => setInteraction((prev) => (prev ? addStep(prev, step, detail) : prev)), []);
  // FR-07: Refresh reads the customer's latest values again (the Preview keeps and shows the time it read them).
  const [fresh, setFresh] = useState<Customer360Data | undefined>();
  const refreshPreview = useCallback(async () => {
    const latest = await getCustomer360(data.customer.customerId);
    if (latest) setFresh(latest);
  }, [data.customer.customerId]);
  const lineDetailRecords = useEntityRecords<LineDetails>('ticket-line-details');
  const bellRecords = useEntityRecords<{ customerId?: string; status?: string; message?: string; publishedAt?: string; expiresAt?: string }>('bell-notifications');
  const gigahomeRecords = useEntityRecords<{ customerId?: string; kahramaaId?: string }>('gigahome-osntv-subscriptions');
  // Close Interaction: the agent's resolution and comments are recorded on the interaction, then the card starts over.
  // Close Interaction opens the closure form (Preview's resolution and comments carry over); submitting it records everything the agent entered on the interaction.
  const [closeForm, setCloseForm] = useState<{ resolution: InteractionResolution; comments: string } | null>(null);
  const [closureConfig, setClosureConfig] = useState<{ activityTypes: string[]; channels: string[]; autoClosureDays: number | null }>({ activityTypes: [], channels: [], autoClosureDays: null });
  useEffect(() => {
    void loadConfigFile<typeof closureConfig>('interaction-closure.json').then(setClosureConfig, () => undefined);
  }, []);
  const closeInteraction = async (d: CloseInteractionDetails) => {
    if (interactionId) {
      await ops.updateRecord('customer-activities', 'activityNumber', interactionId, interactionClosure(d.resolution, d.comments, { activityType: d.activityType, channel: d.channel, topic: d.topic, subTopic: d.subTopic, interactionType: d.interactionType, description: d.description }));
    }
    setCloseForm(null);
    reset(`Interaction ${interactionId ?? ''} closed as ${d.resolution}.`.replace('  ', ' '));
  };

  const reset = (message?: string) => {
    setInteraction(undefined);
    storedInteraction.current = undefined;
    setQuery('');
    setIssue(null);
    setMsisdnRef('');
    setManualType('');
    setBrowseCategory('');
    setBrowseType('');
    if (message) pushToast('success', message);
  };

  // Create Ticket in the Preview opens the Create Ticket page (Tickets & Support) with the query, the customer and the preview's description.
  const createTicket = async (_queue: string, previewDescription: string, comments: string) => {
    if (!issue || !serviceType) return;
    if (interactionId) await ops.updateRecord('customer-activities', 'activityNumber', interactionId, interactionClosure('Unresolved', comments));
    const context: CreateTicketContext = {
      customer: { customerId: data.customer.customerId, name: data.customer.name, segment: data.customer.segment, nationality: data.customer.nationality, phone: data.customer.phone, email: data.customer.email, accountType: data.customer.accountType, accountId: data.accounts[0]?.accountId, preferredLanguage: (data.contacts[0] as { preferredLanguage?: string } | undefined)?.preferredLanguage },
      issue,
      serviceType,
      lines: lines.map((l) => ({ ref: l.ref, identifier: l.identifier, label: l.label, status: l.status ?? 'Active' })),
      lineRef: msisdnRef || undefined,
      description: previewDescription,
      // The interaction (activity) this query was started on, which the ticket is linked to (BRSD CRE-03.1g).
      interactionId: interactionId ?? newInteractionId(),
      classification: classification ?? {},
      // What was done while troubleshooting, with the agent's closing comments, and what the external systems returned.
      troubleshooting: [...(interaction?.steps ?? []), ...(comments.trim() ? [{ at: new Date().toISOString(), step: 'Agent comments', detail: comments.trim() }] : [])],
      external: interaction?.external ?? [],
    };
    navigate('/trouble-ticketing-complaints/create-ticket', { state: context });
  };

  if (!catalogue) return null;

  return (
    <section ref={cardRef} className="card" aria-label="How can we help today?">
      {!issue ? (
        <>
          <div className="hero-band">
          <div className="split-top gap-4">
            <div>
              <h2 className="text-on-dark font-bold text-[length:var(--fs-h4)]">How can we help today?</h2>
              <p className="text-on-dark-2 text-[length:var(--fs-body)] mt-1">Search for customer issues, queries or requests.</p>
            </div>
            <button type="button" className="shrink-0 row gap-2 on-dark-chip-btn" aria-haspopup="dialog" onClick={() => setCategoriesOpen(true)}>
              <Icon path={GRID} className="icon-sm" />
              Query Categories
            </button>
          </div>
          <div className="cluster">
            <SearchBox value={query} onChange={(v) => { setQuery(v); }} placeholder="Search for customer issues, queries or requests" />
          </div>
          <div className="cluster gap-2 text-[length:var(--fs-caption)]">
            <span className="text-on-dark-2">Examples:</span>
            {catalogue.examples.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => { setQuery(e); }}
                className="on-dark-pill-btn"
              >
                {e}
              </button>
            ))}
          </div>
          </div>
          {query.trim() && (
          <div className="p-5 space-y-4">
          {query.trim() && !isSearchable(query) && (
            <p className="muted-body" role="status">Type at least {MIN_SEARCH_LENGTH} characters to search.</p>
          )}
          {query.trim() && isSearchable(query) && (
            <div aria-live="polite" className="fields @2xl:grid-cols-2 items-start">
              <div>
              {categoryHits.length > 0 && (
                <div className="mb-4" aria-label="Matching query categories">
                  <p className="title title-lg row gap-2 mb-3">Query Categories<span className="chip-plain caption-secondary font-medium">{categoryHits.length}</span></p>
                  <div className="wrap-loose">
                    {categoryHits.map((c) => (
                      <button
                        key={c.category}
                        type="button"
                        className="chip-soft chip-action font-normal"
                        aria-label={`Browse ${c.category}, ${c.count} query issues`}
                        onClick={() => { setQuery(''); setBrowseCategory(c.category); setBrowseType(''); }}
                      >
                        <Highlighted text={c.category} keywords={keywords} /> <b>{c.count}</b>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="title title-lg row gap-2 mb-3">Query Issues<span className="chip-plain caption-secondary font-medium">{results.length}</span></p>
              {search.closeMatches && results.length > 0 && <p className="caption-secondary mb-2">No exact match for "{query.trim()}": showing close matches.</p>}
              {results.length === 0 ? (
                <p className="muted-body">No Query Issues match "{query.trim()}". Try fewer or different keywords.</p>
              ) : (
                <>
                <div className="space-y-3">
                  {/* The hierarchy: Service Type, then each Category under it, then the issues as a bulleted list. */}
                  {resultGroups.map((g) => (
                    <section key={g.key} aria-label={g.serviceType ?? PENDING} className="list-frame">
                      <h3 className="bar-soft title title-md">{g.serviceType ?? PENDING}</h3>
                      <div className="issue-tree-body">
                        {g.categories.map((c) => (
                          <div key={c.category ?? ''} className="issue-tree-category">
                            <h4 className="title title-md">{c.category ?? PENDING}</h4>
                            <ul className="issue-tree-list">
                              {c.issues.map((r) => (
                                <li key={r.id}>
                                  <button type="button" onClick={() => chooseIssue(r)} className="issue-tree-row body-text focus-ring">
                                    <Highlighted text={r.name} keywords={keywords} />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
                {results.length > visible.length && (
                  <div className="mt-3">
                    <Button variant="secondary" size="sm" onClick={() => setShown((n) => n + RESULT_PAGE)}>
                      Show more ({results.length - visible.length} left)
                    </Button>
                  </div>
                )}
                </>
              )}
              </div>
              {goToTab && (
                <div>
                  <p className="title title-lg row gap-2 mb-3">Pages, Sections & Fields<span className="chip-plain caption-secondary font-medium">{sectionHits.length}</span></p>
                  {sectionHits.length === 0 ? (
                    <EmptyState compact title="No Matches Found" message={`No pages, sections or fields match "${query.trim()}". Search by name, e.g., Credit Score.`} />
                  ) : (
                    <>
                      {/* One container per page, like the issues per category: the page in its header, then what was found on it with the route from the page down. */}
                      <div className="space-y-3">
                        {hitGroups.map((g) => (
                          <div key={g.tab} className="list-frame">
                            <div className="cluster gap-2 bar-soft">
                              <span className="value-text font-bold">{g.page}</span>
                              <span className="caption-secondary">{g.hits.length}</span>
                            </div>
                            <ul className="divide-y divide-border-soft">
                              {g.hits.map((h) => (
                                <li key={`${h.level}|${h.path.join('>')}`}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      goToTab(h.tab);
                                      if (h.level === 'field' && h.field) revealField(h.field, h.sectionId);
                                      else if (h.sectionId) revealContainer(h.sectionId);
                                    }}
                                    className="list-row-wrap"
                                    aria-label={`${LEVEL_LABEL[h.level]}: ${h.path.join(' > ')}`}
                                  >
                                    <span className="flex-1 min-w-48 body-text">
                                      {h.path.slice(1, -1).map((seg) => (
                                        <span key={seg} className="text-muted">{seg} &gt; </span>
                                      ))}
                                      <Highlighted text={h.path[h.path.length - 1]} keywords={keywords} />
                                    </span>
                                    <span className="caption-muted">{LEVEL_LABEL[h.level]}</span>
                                    <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                      {sectionHits.length > hitsShown && (
                        <div className="mt-3">
                          <Button variant="secondary" size="sm" onClick={() => setHitsShown((n) => n + HIT_PAGE)}>
                            Show more ({sectionHits.length - hitsShown} left)
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
          </div>
          )}
        </>
      ) : (
        <div className="p-5 space-y-4">
          <Button variant="tertiary" size="sm" onClick={() => reset()}>
            <Icon path={BACK_ICON} className="icon-sm " />
            Back to Search
          </Button>

          <div className="split-panel">
            <div className="split-panel-head">
              <div className="row">
                <IconTile icon={IC.layers} tone="purple" size="sm" />
                <h3 className="title title-md font-semibold">Interaction Details</h3>
              </div>
              {interactionId && (
                <p className="caption-secondary">
                  Interaction ID: <b className="text-fg">{interactionId}</b>
                </p>
              )}
            </div>
            <div className="split-panel-body">
            {/* Service Information: which customer service is affected. (The classification - Interaction Type, Topic, Sub-Topic, Area - is shown in the Preview's Query Summary.) */}
            <div>
              <h4 className="title title-md font-semibold">Service Information</h4>
              {/* Always cards. The chosen type is the one a selected line implies, else the agent's pick; picking another type drops a line that does not fit it. */}
              <div className="stack" role="radiogroup" aria-label="Query Service Type">
                <p className="text-fg-2">Query Service Type</p>
                <div className="option-card-row option-card-row-narrow">
                  {validTypes.map((t) => {
                    const selected = serviceType === t;
                    return (
                      <button key={t} type="button" role="radio" aria-checked={selected} onClick={() => setManualType(t)} className={`option-card option-card-center gap-1 p-4 ${selected ? CARD_SELECTED : CARD_IDLE}`}>
                        {selected && <SelectedTick />}
                        <span className="title title-md font-semibold">{t}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="stack" role="radiogroup" aria-label="Selected MSISDN">
                <p className="text-fg-2">Selected MSISDN</p>
                {lineOptions.length === 0 ? (
                  <p className="muted-body">No active line matches {manualType ? serviceTypeLabel(manualType) : 'this issue'}.</p>
                ) : (
                  <div className="option-card-row option-card-scroll">
                    {lineOptions.map((l) => {
                      const selected = msisdnRef === l.ref;
                      return (
                        <button key={l.ref} type="button" role="radio" aria-checked={selected} onClick={() => setMsisdnRef(selected ? '' : l.ref)} className={`option-card option-card-center p-4 ${selected ? CARD_SELECTED : CARD_IDLE}`}>
                          {selected && <SelectedTick />}
                          <span className="body-text font-semibold">{l.identifier}</span>
                          {l === presentLine && present ? (
                            <span className="badge badge-tag-blue mt-1">{PRESENT_LABEL[present.source]}</span>
                          ) : (
                            // Demo only: with no real call or counter ticket, the customer's own number shows as the one at the counter (hidden when demo content is off).
                            !present && data.customer.phone && sameNumber(l.identifier, data.customer.phone) && <span className={`badge badge-tag-blue mt-1 ${SYNTHETIC_CLASS}`}>{PRESENT_LABEL.qnomy}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {matchMessage && <Banner tone={matchMessage.tone}>{matchMessage.text}</Banner>}
            </div>
            </div>
          </div>

          {serviceType && (
            <QueryPreviewModal
              key={`${issue.id}|${serviceType}|${msisdnRef}`}
              issue={issue}
              serviceType={serviceType}
              classification={classification}
              service={service}
              data={fresh ?? data}
              services={services}
              catalogue={catalogue}
              lineDetails={lineDetailsOf(lineDetailRecords, service?.identifier)}
              bellNotifications={bellRecords?.filter((b) => b.customerId === data.customer.customerId)}
              kahramaaId={gigahomeRecords?.find((g) => g.customerId === data.customer.customerId && g.kahramaaId)?.kahramaaId}
              onRefresh={refreshPreview}
              onRetrieval={logRetrieval}
              onCloseInteraction={(resolution, comments) => setCloseForm({ resolution: resolution ?? 'Resolved', comments })}
              onOpenTicket={(ticketId) => {
                navigate(`/trouble-ticketing-complaints/ticket-homepage?id=${encodeURIComponent(ticketId)}`);
              }}
              routing={routing}
              onCreateTicket={createTicket}
            />
          )}
        </div>
      )}
      {closeForm && issue && catalogue && (
        <CloseInteractionDrawer
          open
          title={issue.name}
          initial={{
            resolution: closeForm.resolution,
            activityType: closureConfig.activityTypes[0] ?? '',
            channel: channel,
            topic: classification?.topic ?? '',
            subTopic: classification?.subTopic ?? '',
            interactionType: classification?.interactionType ?? '',
            description: '',
            comments: closeForm.comments,
          }}
          activityTypes={closureConfig.activityTypes}
          channels={closureConfig.channels}
          topics={scopedClassificationChoices(catalogue.issues, scope).topics}
          subTopicsOf={(t) => scopedClassificationChoices(catalogue.issues, scope, t).subTopics}
          interactionTypes={[...new Set(catalogue.issues.filter((i) => i.category === issue.category).map((i) => meaningful(i.ticketCategory)).filter((x): x is string => !!x))].sort()}
          onClose={() => setCloseForm(null)}
          onSubmit={closeInteraction}
        />
      )}

      <QueryCategoriesDrawer
        open={categoriesOpen}
        issues={catalogue.issues}
        onClose={() => setCategoriesOpen(false)}
        onPick={(r) => {
          setCategoriesOpen(false);
          chooseIssue(r);
        }}
      />
    </section>
  );
}
