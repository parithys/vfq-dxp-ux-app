import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, EmptyState, Icon, CHEVRON_RIGHT, PAUSE } from '@vfq-it-stack/dxp-ui';
import type { Customer360Data } from '../../../engines/customer360Engine';
import type { CustomerService } from '../../../engines/customerServicesEngine';
import { IconTile, SearchBox } from '../sections/C360Kit';
import type { Tone } from '../sections/c360KitModel';
import { IC } from '../sections/c360KitModel';
import { revealContainer, revealField, searchHierarchy, useFieldIndex, type HitLevel } from './containerIndex';
import { highlightRanges, isEmptySnapshot, parseSnapshot, queryFlowKey, queryKeywords } from './queryFlowModel';
import { formatDateTime } from '../../../lib/format';
import { useNavigate } from '../../../lib/router';
import { GuideRunner } from '../../../modules/trouble-tickets/GuideRunner';
import { SEARCH_EXAMPLES, issueNameOf, listedGuides, searchGuidesByIssue } from '../../../modules/trouble-tickets/troubleshootingEngine';
import { useTroubleshootingCatalogue, useTroubleshootingState } from '../../../modules/trouble-tickets/useTroubleshooting';
import { draftKey } from '../../../modules/trouble-tickets/troubleshootingStore';
import type { WorkspaceStep } from '../../../modules/trouble-tickets/TroubleshootingWorkspace';

/** How many matching issues a search shows before "Show more". */
const RESULT_PAGE = 50;
/** How many pages, sections and fields a search shows before "Show more". */
const HIT_PAGE = 15;
const LEVEL_LABEL: Record<HitLevel, string> = { page: 'Page', section: 'Section', field: 'Field' };
/** The icon and colour of a page, a section and a field in the search results. */
const HIT_APPEARANCE: Record<HitLevel, { icon: string; tone: Tone }> = { page: { icon: IC.file, tone: 'blue' }, section: { icon: IC.layers, tone: 'purple' }, field: { icon: IC.tag, tone: 'amber' } };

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

/**
 * Customer 360's "How can we help today?": find the customer's issue among the Troubleshooting Guides (the same search as Troubleshoot Issue: type a keyword and press
 * Enter, or choose an example), see the matching issues, and open the chosen one - the guide runs here, for this customer, exactly as it does on its own page. The pages,
 * sections and fields of Customer 360 that match the search are listed beside the matching issues.
 */
export function QueryFlowCard({
  data,
  focusSignal = 0,
  goToTab,
  hasTab,
}: {
  data: Customer360Data;
  /** Kept so Customer 360's callers need no change: the guide knows the customer's lines itself. */
  services?: CustomerService[];
  /** Kept so Customer 360's callers need no change; a ticket is created from the guide. */
  onTicketCreated?: (ticket: Record<string, unknown>) => void;
  /** Bumped by "New Ticket" elsewhere: returns to the search step, focuses the box and brings the card into view. */
  focusSignal?: number;
  goToTab?: (key: string) => void;
  /** Whether this role has the Customer 360 tab; sections of tabs it lacks are not offered. */
  hasTab?: (key: string) => boolean;
}) {
  const customerId = data.customer.customerId;
  const navigate = useNavigate();
  const { catalogue } = useTroubleshootingCatalogue();
  const store = useTroubleshootingState();
  // The search and the chosen guide are kept for this customer while the agent is in another view (CRE-01.10), and cleared when a ticket is raised.
  const storeKey = queryFlowKey(customerId);
  const [snap] = useState(() => {
    try {
      return parseSnapshot(sessionStorage.getItem(storeKey));
    } catch {
      return parseSnapshot(undefined);
    }
  });
  const [query, setQuery] = useState(snap.view?.typed ?? snap.query);
  // What was searched for (Enter or an example): the results follow it, not each keystroke.
  const [searched, setSearched] = useState(snap.query.trim());
  const [guideId, setGuideId] = useState(snap.issueId);
  // A Ticket Type chosen on a guide's trail: the issues of that Ticket Type only are listed.
  const [typeView, setTypeView] = useState(snap.view?.typeView ?? '');
  const [shown, setShown] = useState(snap.view?.shown || RESULT_PAGE);
  const [hitsShown, setHitsShown] = useState(snap.view?.hitsShown || HIT_PAGE);
  // Paused: the search is set aside as it is, and Resume brings it back unchanged. Leaving the view without pausing keeps it just the same.
  const [pausedAt, setPausedAt] = useState(snap.view?.pausedAt ?? '');
  // The guide that has been closed or has raised its ticket: there is nothing left to resume, so coming back does not start it again.
  const [endedGuide, setEndedGuide] = useState('');
  const [step, setStep] = useState<WorkspaceStep>('guide');
  useEffect(() => {
    try {
      const view = { typed: query, typeView, shown, hitsShown, pausedAt };
      const next = { query: searched, issueId: guideId === endedGuide ? '' : guideId, msisdnRefs: [], msisdnNone: false, manualType: '', category: '', serviceType: '', view };
      if (isEmptySnapshot(next)) sessionStorage.removeItem(storeKey);
      else sessionStorage.setItem(storeKey, JSON.stringify(next));
    } catch {
      /* storage blocked: the search simply does not resume */
    }
  }, [storeKey, searched, guideId, endedGuide, query, typeView, shown, hitsShown, pausedAt]);

  const cardRef = useRef<HTMLElement>(null);
  // "New Ticket" returns to the search step: state reset during render when the signal changes, not in an effect.
  const [seenSignal, setSeenSignal] = useState(focusSignal);
  if (seenSignal !== focusSignal) {
    setSeenSignal(focusSignal);
    if (focusSignal) {
      setPausedAt('');
      setGuideId('');
      setStep('guide');
    }
  }
  useEffect(() => {
    if (!focusSignal) return;
    const t = window.setTimeout(() => {
      cardRef.current?.scrollIntoView({ block: 'center' });
      cardRef.current?.querySelector('input')?.focus();
    }, 50);
    return () => window.clearTimeout(t);
  }, [focusSignal]);

  const search = (text: string) => {
    setQuery(text);
    setSearched(text.trim());
    setTypeView('');
    setGuideId('');
    setStep('guide');
  };

  const keywords = useMemo(() => queryKeywords(searched), [searched]);
  const fieldIndex = useFieldIndex();
  // Where the searched word is in Customer 360: a page, a section or a field, each with its full path.
  const sectionHits = useMemo(() => (goToTab ? searchHierarchy(searched, hasTab ?? (() => true), fieldIndex) : []), [searched, goToTab, hasTab, fieldIndex]);
  // The matching issues: the guides whose issue (the workbook's Sub-Issue, see issueNameOf) contains what was searched - the guide list's own search.
  const guides = useMemo(() => listedGuides(catalogue?.records ?? []), [catalogue]);
  const results = useMemo(
    () => (typeView ? guides.filter((g) => g.ticketType === typeView) : searched ? searchGuidesByIssue(guides, searched) : []),
    [guides, searched, typeView],
  );
  // Guides that share one issue name and one Ticket Type > Issue (the workbook lists several per issue) are told apart by their template title.
  const sameName = useMemo(() => {
    const seen = new Map<string, string[]>();
    for (const g of results) seen.set(`${g.ticketType}|${g.issue}|${issueNameOf(g)}`.toLowerCase(), [...(seen.get(`${g.ticketType}|${g.issue}|${issueNameOf(g)}`.toLowerCase()) ?? []), g.id]);
    return new Set([...seen.values()].filter((ids) => ids.length > 1).flat());
  }, [results]);
  const [shownFor, setShownFor] = useState(searched);
  if (shownFor !== searched) {
    setShownFor(searched);
    setShown(RESULT_PAGE);
    setHitsShown(HIT_PAGE);
  }
  const visible = results.slice(0, shown);
  const chosen = !!guideId && guides.some((g) => g.id === guideId);
  const chosenGuide = chosen ? guides.find((g) => g.id === guideId) : undefined;
  const ongoing = chosen ? guideId !== endedGuide : !!(searched || typeView);
  const paused = !!pausedAt && ongoing;
  const pausedDraft = chosenGuide && store.state.drafts[draftKey(customerId, chosenGuide.id)];
  // Pausing and resuming swap the button that was pressed for the other one: the keyboard stays on it.
  const toggleRef = useRef<HTMLDivElement>(null);
  const setPaused = (on: boolean) => {
    setPausedAt(on ? new Date().toISOString() : '');
    window.setTimeout(() => toggleRef.current?.querySelector('button')?.focus(), 0);
  };
  // All Issues: leave the guide for the matching issues of the search.
  const backToIssues = () => {
    setGuideId('');
    setStep('guide');
  };

  return (
    <>
    <section ref={cardRef} className="card" aria-label="How can we help today?">
      {/* The "How can we help today?" band stays in view whether or not an issue is chosen: the chosen issue's guide opens below it. */}
      <div className="hero-band">
        <div className="split-top gap-4">
          <div>
            <h2 className="text-on-dark font-bold text-[length:var(--fs-h4)]">How can we help today?</h2>
          </div>
          <div ref={toggleRef} className="cluster gap-2">
            {ongoing && !paused && (
              <button type="button" className="row gap-2 on-dark-chip-btn" onClick={() => setPaused(true)}>
                <Icon path={PAUSE} className="icon-sm" />
                Pause Search
              </button>
            )}
            {chosen && !paused && (
              <button type="button" className="shrink-0 on-dark-chip-btn" onClick={backToIssues}>
                All Issues
              </button>
            )}
          </div>
        </div>
        {!paused && (
        <>
        <div className="cluster">
          <SearchBox value={query} onChange={setQuery} onSubmit={search} placeholder="Search for customer issues, queries or requests" />
        </div>
        <div className="cluster gap-2 text-[length:var(--fs-caption)]">
          <span className="text-on-dark-2">Examples:</span>
          {SEARCH_EXAMPLES.map((e) => (
            <button key={e} type="button" onClick={() => search(e)} className="on-dark-pill-btn">
              {e}
            </button>
          ))}
        </div>
        </>
        )}
      </div>
      {paused && (
        <div className="p-5">
          <div role="status" className="notice-info p-4 cursor-pointer" onClick={() => setPaused(false)} title="Click to resume the search">
            <p className="title title-sm">Search Paused</p>
            <p className="body-text mt-1">
              {[
                searched && `Search: "${searched}"`,
                chosenGuide ? `Issue: ${issueNameOf(chosenGuide)}` : `${results.length} matching ${results.length === 1 ? 'issue' : 'issues'}`,
                pausedDraft?.interactionId && `Interaction ${pausedDraft.interactionId}`,
                `Paused ${formatDateTime(pausedAt)}`,
              ].filter(Boolean).join(' · ')}
            </p>
            <p className="caption-secondary mt-1">Everything entered so far is kept. You can work in other views; select this message to resume.</p>
          </div>
        </div>
      )}
      {!paused && !chosen && (searched || typeView) && (
          <div className="p-5 space-y-4">
            <div aria-live="polite" className="fields @2xl:grid-cols-2 items-start">
              <div>
                <h3 className="title title-lg mb-3">{typeView ? `${typeView} Issues` : 'Matching issues'} ({results.length})</h3>
                <section className="card overflow-hidden" aria-label="Matching issues">
                  {results.length === 0 ? (
                    <EmptyState compact title="No Matching Issues" message={`No issues match "${searched}". Try fewer or different keywords.`} />
                  ) : (
                    <ul>
                      {visible.map((g) => (
                        <li key={g.id} className="row-rule">
                          <button type="button" onClick={() => { setGuideId(g.id); setEndedGuide(''); setStep('guide'); }} aria-label={`${issueNameOf(g)}, ${g.ticketType}, ${g.issue}, ${g.queryServiceType}`} className="issue-result focus-ring">
                            <IconTile icon={IC.headset} tone="purple" size="lg" />
                            <span className="issue-result-text">
                              <span className="body-text font-semibold"><Highlighted text={issueNameOf(g)} keywords={keywords} /></span>
                              <span className="caption-secondary truncate">{g.ticketType} {'>'} {g.issue} · {g.queryServiceType}{sameName.has(g.id) ? ` · ${g.structured.title}` : ''}</span>
                            </span>
                            <Icon path={IC.chevRight} className="icon-sm text-fg" />
                          </button>
                        </li>
                      ))}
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
              {goToTab && !typeView && (
                <div>
                  <h3 className="title title-lg mb-3">Pages, Sections & Fields ({sectionHits.length})</h3>
                  <section className="card overflow-hidden" aria-label="Pages, sections and fields">
                    {sectionHits.length === 0 ? (
                      <EmptyState compact title="No Matches Found" message={`No pages, sections or fields match "${searched}". Search by name, e.g., Credit Score.`} />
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
          </div>
      )}
    </section>
    {/* The chosen issue's guide is its own area below the search card, not a part of it. */}
    {chosen && !paused && (
      <div>
          <GuideRunner
            key={`${customerId}|${guideId}`}
            customerId={customerId}
            guideId={guideId}
            step={step}
            // Everything up to the ticket happens here, on Customer 360's Overview; raising the ticket is the one step that opens the dedicated troubleshooting page (its Back returns to this customer).
            onStep={(next) => {
              if (next === 'ticket') navigate(`/trouble-tickets/new?customerId=${encodeURIComponent(customerId)}&guide=${encodeURIComponent(guideId)}&step=ticket`, { state: { navKey: 'customer-search' } });
              else setStep(next);
            }}
            onBack={backToIssues}
            onTicketType={(type) => {
              setTypeView(type);
              setGuideId('');
              setStep('guide');
            }}
            backInHost
            onViewTickets={goToTab && (hasTab?.('tickets-support') ?? true) ? () => goToTab('tickets-support') : undefined}
            store={{ ...store, finish: (entry) => { store.finish(entry); setEndedGuide(guideId); } }}
            fallback={null}
          />
      </div>
    )}
    </>
  );
}
