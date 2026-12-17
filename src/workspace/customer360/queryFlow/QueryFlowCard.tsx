import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';
import { Button, EmptyState, GRID, Icon, CHEVRON_RIGHT } from '@vfq-it-stack/dxp-ui';
import type { Customer360Data } from '../../../engines/customer360Engine';
import { isActiveService, type CustomerService } from '../../../engines/customerServicesEngine';
import { IconTile, SearchBox } from '../sections/C360Kit';
import type { Tone } from '../sections/c360KitModel';
import { IC } from '../sections/c360KitModel';
import { CARD_IDLE, CARD_SELECTED, SelectedTick } from '../../../components/primitives/offerCardParts';
import { QueryPreviewModal } from './QueryPreviewModal';
import { issueAppearanceOf, issueAreaOf } from './issueAppearance';
import { QueryCategoriesDrawer } from './QueryCategoriesDrawer';
import { CloseInteractionDrawer } from './CloseInteractionDrawer';
import type { CloseInteractionDetails } from './CloseInteractionDrawer';
import { loadConfigFile } from '../../../engines/configEngine';
import { revealContainer, revealField, searchHierarchy, useFieldIndex, type HitLevel } from './containerIndex';
import { QUERY_SERVICE_TYPES, meaningful, deriveQueryServiceType, lineFitsServiceType, pruneOverrides, scopedClassificationChoices, serviceTypesForCategory, serviceTypesWithLines, MIN_SEARCH_LENGTH, highlightRanges, isEmptySnapshot, isSearchable, parseSnapshot, queryFlowKey, queryKeywords, routeTicket, searchQueryIssuesRanked, serviceTypeLabel, useQueryIssueCatalogue } from './queryFlowModel';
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
/** The icon and colour of a page, a section and a field in the search results. */
const HIT_APPEARANCE: Record<HitLevel, { icon: string; tone: Tone }> = { page: { icon: IC.file, tone: 'blue' }, section: { icon: IC.layers, tone: 'purple' }, field: { icon: IC.tag, tone: 'amber' } };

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
  // The numbers the query is about: any number of them, or none (the agent may raise the query, and a ticket, without one).
  const [msisdnRefs, setMsisdnRefs] = useState(snap.msisdnRefs);
  const [msisdnNone, setMsisdnNone] = useState(snap.msisdnNone);
  const [manualType, setManualType] = useState(snap.manualType);
  // The agent deselected the Query Service Type: it stays unchosen (nothing is picked for them) and the numbers are not filtered by it.
  const [typeNone, setTypeNone] = useState(false);
  const [browseCategory, setBrowseCategory] = useState(snap.category);
  const [browseType, setBrowseType] = useState(snap.serviceType);
  const issue = useMemo(() => catalogue?.issues.find((i) => i.id === issueId) ?? null, [catalogue, issueId]);
  const setIssue = (r: QueryIssue | null) => setIssueId(r?.id ?? '');
  useEffect(() => {
    try {
      const next = { query, issueId, msisdnRefs, msisdnNone, manualType, category: browseCategory, serviceType: browseType };
      if (isEmptySnapshot(next)) sessionStorage.removeItem(storeKey);
      else sessionStorage.setItem(storeKey, JSON.stringify(next));
    } catch {
      /* storage blocked: the flow simply does not resume */
    }
  }, [storeKey, query, issueId, msisdnRefs, msisdnNone, manualType, browseCategory, browseType]);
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
  // A category chosen on the trail lists its issues in the results, with no search typed: the category is the area the trail shows (issueAreaOf).
  const [categoryView, setCategoryView] = useState('');
  const listing = !!categoryView && !query.trim();
  // How many issues the chosen issue's category holds, shown beside it on the trail.
  const categoryCount = issue && catalogue ? catalogue.issues.filter((i) => issueAreaOf(i, '') === issueAreaOf(issue, '')).length : 0;
  const results = listing ? (catalogue?.issues ?? []).filter((i) => issueAreaOf(i, '') === categoryView) : search.issues;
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
  const lines = useMemo(() => services.filter((s) => s.tab === 'mobile' || s.tab === 'fibre'), [services]);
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
    if (!msisdnNone && msisdnRefs.length === 0) setMsisdnRefs([presentLine.ref]);
  }
  // The approved categorisation mapping decides what fits together: the Query Service Types of the issue's category, the lines those types can carry, and (below) the
  // Topic / Sub-Topic / Area that go with them. A choice that stops being valid when another changes is dropped.
  const validTypes = useMemo(() => (catalogue ? serviceTypesForCategory(catalogue.issues, issue?.category) : [...QUERY_SERVICE_TYPES]), [catalogue, issue?.category]);
  // Only one Query Service Type applies to the issue (a Mobile-only category): it is the type, nothing to choose. Otherwise the agent's pick.
  // A Query Service Type is offered only when the customer has an active line it can be raised on: it is never shown with an empty MSISDN list.
  const offeredTypes = useMemo(() => serviceTypesWithLines(validTypes, lines.filter(isActiveService)), [validTypes, lines]);
  const chosenType = typeNone ? '' : manualType || (issue && offeredTypes.length === 1 ? offeredTypes[0] : '');
  const lineOptions = useMemo(
    () =>
      // Only active lines are offered: a suspended or otherwise inactive number is not one the query can be raised on (the match message above says when the number the customer is on is one).
      [...lines]
        .filter(isActiveService)
        // With a Query Service Type chosen only the numbers it can be raised on are offered; with none chosen every active number is.
        .filter((l) => (chosenType ? lineFitsServiceType(l.tab, chosenType) : true))
        .sort((a, b) => Number(isPresentLine(b.identifier, present)) - Number(isPresentLine(a.identifier, present))),
    [lines, present, chosenType, validTypes],
  );
  if (msisdnRefs.some((r) => !lineOptions.some((l) => l.ref === r))) setMsisdnRefs(msisdnRefs.filter((r) => lineOptions.some((l) => l.ref === r)));
  // The selected numbers: the agent's own pick (none included); with no pick yet and one active line the query can be raised on, that line is selected for them.
  const effectiveRefs = msisdnNone ? [] : msisdnRefs.length > 0 ? msisdnRefs : lineOptions.length === 1 ? [lineOptions[0].ref] : [];
  // The Preview is for one number at a time: the first selected. With no number it is for the service type alone.
  const effectiveRef = effectiveRefs[0] ?? '';
  const service = lines.find((s) => s.ref === effectiveRef);
  const selectedLines = effectiveRefs.map((r) => lines.find((l) => l.ref === r)).filter((l): l is NonNullable<typeof l> => !!l);
  // One number belongs to the interaction: choosing another replaces the choice, and choosing the chosen one again clears it.
  const toggleLine = (ref: string) => {
    const next = effectiveRefs.includes(ref) ? [] : [ref];
    setMsisdnRefs(next);
    setMsisdnNone(next.length === 0);
  };
  if (manualType && !offeredTypes.includes(manualType)) setManualType('');
  const rawDerived = issue ? deriveQueryServiceType(issue, service) : undefined;
  const validDerived = rawDerived && validTypes.includes(rawDerived) ? rawDerived : undefined;
  const derivedType = !typeNone ? validDerived : undefined;
  // The type the agent chose (or the issue and number settle on): what the type cards show as selected.
  const explicitType = derivedType ?? (chosenType || undefined);
  // The type the query runs on. With no type chosen, a selected number supplies it (the type that number can be raised on), so selecting a number alone is enough for the Preview.
  const serviceType = explicitType ?? (service && issue ? validDerived ?? validTypes.find((t) => lineFitsServiceType(service.tab, t)) : undefined);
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
    const input = { id: interactionId, accountId, customerId, channel, agentId, issue, serviceType, msisdn: service?.identifier, msisdns: selectedLines.map((l) => l.identifier), classification, steps: interaction?.steps, external: interaction?.external };
    const exists = storedInteraction.current === interactionId;
    storedInteraction.current = interactionId;
    void (exists ? ops.updateRecord('customer-activities', 'activityNumber', interactionId, interactionUpdate(input)) : ops.createRecord('customer-activities', buildInteractionRecord(input)));
  }, [ops, issue, interactionId, classification, accountId, customerId, channel, agentId, serviceType, service?.identifier, selectedLines.map((l) => l.identifier).join('|'), interaction?.steps, interaction?.external]);

  const routing = issue ? routeTicket(issue, data.customer, (data.contacts[0] as { preferredLanguage?: string } | undefined)?.preferredLanguage) : undefined;

  // Choosing an issue, from the search results or the drawer.
  const chooseIssue = (r: QueryIssue) => {
    setIssue(r);
    // A new query is a new classification for the same interaction (one is created on the first query).
    setInteraction((prev) => addStep({ id: prev?.id ?? newInteractionId(), overrides: {}, steps: prev?.steps, external: prev?.external }, 'Query selected', [r.name, r.category].filter(Boolean).join(' - ')));
    // The agent chooses the MSISDN or the Query Service Type themselves: nothing is pre-selected, and Preview Details waits for one of them.
    setManualType('');
    setTypeNone(false);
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
    setMsisdnRefs([]);
    setMsisdnNone(false);
    setTypeNone(false);
    setManualType('');
    setBrowseCategory('');
    setBrowseType('');
    if (message) pushToast('success', message);
  };

  // Create Ticket in the Preview opens the Create Ticket page (Tickets & Support) with the query, the customer and the preview's description.
  const createTicket = async (_queue: string, previewDescription: string, comments: string) => {
    if (!issue || !serviceType) return;
    if (interactionId) await ops.updateRecord('customer-activities', 'activityNumber', interactionId, interactionClosure('Unresolved', comments));
    // The ticket starts with the number the interaction is about: the one(s) the agent ticked, else - unless they chose no number - the number the customer is on, else the one line there is.
    // The agent can change it and add more on the Create Ticket page.
    const ticketRefs = effectiveRefs.length > 0 ? effectiveRefs : msisdnNone ? [] : presentLine ? [presentLine.ref] : lineOptions.length === 1 ? [lineOptions[0].ref] : [];
    const context: CreateTicketContext = {
      customer: { customerId: data.customer.customerId, name: data.customer.name, segment: data.customer.segment, nationality: data.customer.nationality, phone: data.customer.phone, email: data.customer.email, accountType: data.customer.accountType, accountId: data.accounts[0]?.accountId, preferredLanguage: (data.contacts[0] as { preferredLanguage?: string } | undefined)?.preferredLanguage },
      issue,
      serviceType,
      lines: lines.map((l) => ({ ref: l.ref, identifier: l.identifier, label: l.label, status: l.status ?? 'Active' })),
      // The numbers the ticket is about: none, one or several. The first is the one the Preview was for.
      lineRef: ticketRefs[0] || undefined,
      lineRefs: ticketRefs,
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

  // Typing a new search (or choosing an example) while an issue is chosen puts the results back: the band is the search, so it always works.
  const searchFor = (v: string) => {
    setQuery(v);
    setCategoryView('');
    if (issue) setIssue(null);
  };

  if (!catalogue) return null;

  return (
    <section ref={cardRef} className="card" aria-label="How can we help today?">
      {/* The "How can we help today?" band stays in view whether or not an issue is chosen: the chosen issue's details open below it. */}
      <div className="hero-band">
          <div className="split-top gap-4">
            <div>
              <h2 className="text-on-dark font-bold text-[length:var(--fs-h4)]">How can we help today?</h2>
            </div>
            <button type="button" className="shrink-0 row gap-2 on-dark-chip-btn" aria-haspopup="dialog" onClick={() => setCategoriesOpen(true)}>
              <Icon path={GRID} className="icon-sm" />
              Query Categories
            </button>
          </div>
          <div className="cluster">
            <SearchBox value={query} onChange={(v) => searchFor(v)} placeholder="Search for customer issues, queries or requests" />
          </div>
          <div className="cluster gap-2 text-[length:var(--fs-caption)]">
            <span className="text-on-dark-2">Examples:</span>
            {catalogue.examples.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => searchFor(e)}
                className="on-dark-pill-btn"
              >
                {e}
              </button>
            ))}
          </div>
      </div>
      {!issue ? (
        <>
          {(query.trim() || listing) && (
          <div className="p-5 space-y-4">
          {query.trim() && !isSearchable(query) && (
            <p className="muted-body" role="status">Type at least {MIN_SEARCH_LENGTH} characters to search.</p>
          )}
          {(listing || (query.trim() && isSearchable(query))) && (
            <div aria-live="polite" className="fields @2xl:grid-cols-2 items-start">
              <div>
              <h3 className="title title-lg mb-3">{listing ? `${categoryView} Issues` : 'Matching issues'} ({results.length})</h3>
              {search.closeMatches && results.length > 0 && <p className="caption-secondary mb-2">No exact match for "{query.trim()}": showing close matches.</p>}
              <section className="card overflow-hidden" aria-label="Matching issues">
                {results.length === 0 ? (
                  <EmptyState compact title="No Matching Issues" message={`No Query Issues match "${query.trim()}". Try fewer or different keywords.`} />
                ) : (
                  <ul>
                    {visible.map((r) => {
                      const look = issueAppearanceOf(r.category);
                      return (
                        <li key={r.id} className="row-rule">
                          <button type="button" onClick={() => chooseIssue(r)} aria-label={`${r.name}, ${r.category ?? PENDING}`} className="issue-result focus-ring">
                            <IconTile icon={look.icon} tone={look.tone} size="lg" />
                            <span className="issue-result-text">
                              <span className="body-text font-semibold"><Highlighted text={r.name} keywords={keywords} /></span>
                              <span className="caption-secondary truncate">{issueAreaOf(r, PENDING)}</span>
                            </span>
                            <Icon path={IC.chevRight} className="icon-sm text-fg" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {results.length > visible.length && (
                  <div className="px-5 py-3">
                    <Button variant="secondary" size="sm" onClick={() => setShown((n) => n + RESULT_PAGE)}>
                      Show more ({results.length - visible.length} left)
                    </Button>
                  </div>
                )}
              </section>
              </div>
              {goToTab && !listing && (
                <div>
                <h3 className="title title-lg mb-3">Pages, Sections & Fields ({sectionHits.length})</h3>
                <section className="card overflow-hidden" aria-label="Pages, sections and fields">
                  {sectionHits.length === 0 ? (
                    <EmptyState compact title="No Matches Found" message={`No pages, sections or fields match "${query.trim()}". Search by name, e.g., Credit Score.`} />
                  ) : (
                    <ul>
                      {sectionHits.slice(0, hitsShown).map((h) => {
                        const look = HIT_APPEARANCE[h.level];
                        const route = h.path.slice(0, -1).join(' > ');
                        return (
                          <li key={`${h.level}|${h.path.join('>')}`} className="row-rule">
                            <button
                              type="button"
                              onClick={() => {
                                goToTab(h.tab);
                                if (h.level === 'field' && h.field) revealField(h.field, h.sectionId);
                                else if (h.sectionId) revealContainer(h.sectionId);
                              }}
                              className="issue-result focus-ring"
                              aria-label={`${LEVEL_LABEL[h.level]}: ${h.path.join(' > ')}`}
                            >
                              <IconTile icon={look.icon} tone={look.tone} size="lg" />
                              <span className="issue-result-text">
                                <span className="body-text font-semibold"><Highlighted text={h.path[h.path.length - 1]} keywords={keywords} /></span>
                                <span className="caption-secondary truncate">{route ? `${LEVEL_LABEL[h.level]} · ${route}` : LEVEL_LABEL[h.level]}</span>
                              </span>
                              <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {sectionHits.length > hitsShown && (
                    <div className="px-5 py-3">
                      <Button variant="secondary" size="sm" onClick={() => setHitsShown((n) => n + HIT_PAGE)}>
                        Show more ({sectionHits.length - hitsShown} left)
                      </Button>
                    </div>
                  )}
                </section>
                </div>
              )}
            </div>
          )}
          </div>
          )}
        </>
      ) : (
        <div className="p-5 space-y-4">
          {/* The chosen issue as a trail: where it was identified and what it is, down to the area the knowledge base puts it under. */}
          <nav aria-label="Identified issue" className="row gap-2 flex-wrap body-text">
            <span className="text-fg-2">Identified Issue</span>
            {issueAreaOf(issue, '') && (
              <span className="row gap-2">
                <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg-2" />
                {/* The category is a control: it lists every issue in it in the results below, without leaving the page. */}
                <Button variant="link" className="link" onClick={() => { setIssue(null); setQuery(''); setCategoryView(issueAreaOf(issue, '')); }} aria-label={`Show all ${categoryCount} issues in ${issueAreaOf(issue, '')}`}>
                  {issueAreaOf(issue, '')} ({categoryCount})
                </Button>
              </span>
            )}
            <span className="row gap-2">
              <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg-2" />
              <span className="font-semibold text-fg" aria-current="location">{issue.name}</span>
            </span>
          </nav>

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
              {/* The line first: it decides the type where it can (a selected line implies it). */}
              <div className="stack" role="radiogroup" aria-label="Selected MSISDN">
                <h4 className="body-text font-semibold text-fg-2">Selected MSISDN</h4>
                {lineOptions.length === 0 ? (
                  <p className="muted-body">No active line matches {manualType ? serviceTypeLabel(manualType) : 'this issue'}.</p>
                ) : (
                  <div className="option-card-row option-card-row-compact option-card-scroll">
                    {lineOptions.map((l) => {
                      const selected = effectiveRefs.includes(l.ref);
                      return (
                        <button key={l.ref} type="button" role="radio" aria-checked={selected} onClick={() => toggleLine(l.ref)} className={`option-card option-card-center option-card-inline px-5 py-2.5 ${selected ? CARD_SELECTED : CARD_IDLE}`}>
                          {selected && <SelectedTick />}
                          <span className="body-text font-semibold">{toLocalMsisdn(l.identifier)}</span>
                          {l === presentLine && present ? (
                            <span className="badge badge-tag-blue">{PRESENT_LABEL[present.source]}</span>
                          ) : (
                            // Demo only: with no real call or counter ticket, the customer's own number shows as the one at the counter (hidden when demo content is off).
                            !present && data.customer.phone && sameNumber(l.identifier, data.customer.phone) && <span className={`badge badge-tag-blue ${SYNTHETIC_CLASS}`}>{PRESENT_LABEL.qnomy}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              {matchMessage && <Banner tone={matchMessage.tone}>{matchMessage.text}</Banner>}
              {/* Always cards. The chosen type is the one a selected line implies, else the agent's pick; picking another type drops a line that does not fit it. */}
              <div className="stack mt-4" role="radiogroup" aria-label="Query Service Type">
                <h4 className="body-text font-semibold text-fg-2">Query Service Type</h4>
                {offeredTypes.length === 0 && <p className="muted-body">This customer has no active line this query can be raised on.</p>}
                <div className="option-card-row option-card-row-compact">
                  {offeredTypes.map((t) => {
                    const selected = explicitType === t;
                    return (
                      <button key={t} type="button" role="radio" aria-checked={selected} onClick={() => { if (selected) { setManualType(''); setTypeNone(true); } else { setManualType(t); setTypeNone(false); } }} className={`option-card option-card-center option-card-inline px-5 py-2.5 ${selected ? CARD_SELECTED : CARD_IDLE}`}>
                        {selected && <SelectedTick />}
                        <span className="body-text font-semibold">{t}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            </div>
          </div>

          {serviceType && (
            <QueryPreviewModal
              key={`${issue.id}|${serviceType}|${effectiveRef}`}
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
