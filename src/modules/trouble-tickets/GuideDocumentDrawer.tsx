import { useMemo, useState } from 'react';
import { Button, CHEVRON_LEFT, CHEVRON_RIGHT, Icon, SearchField } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../capabilities';
import { chunkSection, formatSection, troubleshootingSections, relevantChunk, relevantGuide, relevantSection, searchGuideDocuments } from './guideDocumentModel';
import type { TroubleshootingRecord } from './troubleshootingTypes';

/**
 * The guides of one ticket type read as a document, in a side drawer beside the guide the agent is working: opened from a decision rule's "Open ... Guides" button, so nothing is left
 * and the guide's draft and place stay as they are. It opens at the guide most like the current one, searches every page of the document by keyword, lists the matching sections to go
 * straight to, and lets the agent move page by page (prev / next, or from the list of guides) and section by section without closing it.
 */
/** A guide's name: its title, or - where the source's title is "N/A" - its Issue. */
const nameOf = (g: TroubleshootingRecord): string => (g.structured.title && g.structured.title.trim().toUpperCase() !== 'N/A' ? g.structured.title : g.issue);

export function GuideDocumentDrawer({
  ticketType,
  guides,
  current,
  topic,
  onOpen,
  onClose,
}: {
  ticketType: string;
  /** Every guide in the catalogue; the drawer keeps those of the ticket type. */
  guides: TroubleshootingRecord[];
  /** The guide the agent is in: the drawer opens at the page most like it. */
  current: TroubleshootingRecord;
  /** The question the agent is on and its answer: the drawer opens at the section most like it. */
  topic?: string;
  /** Opens the guide shown in a separate browser tab for the same customer; this tab, and the guide in it, stay as they are. */
  onOpen: (recordId: string) => void;
  onClose: () => void;
}) {
  const pages = useMemo(() => guides.filter((g) => g.ticketType === ticketType), [guides, ticketType]);
  const [query, setQuery] = useState('');
  // Opens at the section sharing the most words with the topic; failing that, at the guide most like the current one (its first section).
  const start = useMemo(() => (topic ? relevantSection(pages, topic) : undefined), [pages, topic]);
  const [pageId, setPageId] = useState<string | undefined>(() => start?.guideId ?? relevantGuide(pages, current)?.id);
  const [section, setSection] = useState(start?.section ?? 0);
  // The part of the section shown: the one most like the topic (none shared: the whole section); Show Whole Section opens the rest.
  const [whole, setWhole] = useState(false);
  const [listing, setListing] = useState(false);

  const index = Math.max(0, pages.findIndex((g) => g.id === pageId));
  const page = pages[index];
  const doc = useMemo(() => (page ? troubleshootingSections(page.notes) : []), [page]);
  const shown = doc[Math.min(section, doc.length - 1)];
  const chunks = useMemo(() => (shown ? chunkSection(shown.lines) : []), [shown]);
  // Only the part of the section most like the question is shown, unless the agent asks for the whole section (or nothing in it is like the question).
  const partOnly = topic ? relevantChunk(chunks, topic) : undefined;
  const partLines = partOnly === undefined || whole ? (shown?.lines ?? []) : chunks[partOnly].lines;
  const hits = useMemo(() => searchGuideDocuments(pages, query), [pages, query]);
  const titleOf = (id: string) => {
    const g = pages.find((x) => x.id === id);
    return g ? nameOf(g) : id;
  };

  const goTo = (id: string, to = 0, all = true) => {
    setPageId(id);
    setSection(to);
    setWhole(all);
    setListing(false);
  };

  return (
    <Drawer open onClose={onClose} title={`${ticketType} Guides`} subtitle="Read, search and browse the guides without leaving this one.">
      <div className="stack">
        <SearchField aria-label="Search the guides" placeholder="Search by keyword" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} />
        {query.trim() ? (
          hits.length === 0 ? (
            <p className="muted-body">No section matches.</p>
          ) : (
            <ul className="card overflow-hidden" aria-label="Matching sections">
              {hits.map((h) => (
                <li key={`${h.guideId}-${h.section}`} className="row-rule">
                  <button
                    type="button"
                    className="issue-result focus-ring"
                    onClick={() => {
                      goTo(h.guideId, h.section);
                      setQuery('');
                    }}
                  >
                    <span className="issue-result-text">
                      <span className="body-text font-semibold">{titleOf(h.guideId)}</span>
                      <span className="caption-secondary">{h.heading}</span>
                      <span className="caption-secondary truncate">{h.snippet}</span>
                    </span>
                    <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg" />
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : !page ? (
          <p className="muted-body">This ticket type has no guide.</p>
        ) : (
          <>
            <div className="row-between">
              <Button variant="ghost" size="icon-sm" aria-label="Previous guide" disabled={index === 0} onClick={() => goTo(pages[index - 1].id)}>
                <Icon path={CHEVRON_LEFT} className="icon-sm" />
              </Button>
              <button type="button" className="link-action focus-ring" aria-expanded={listing} onClick={() => setListing((v) => !v)}>
                Guide {index + 1} of {pages.length}
              </button>
              <Button variant="ghost" size="icon-sm" aria-label="Next guide" disabled={index === pages.length - 1} onClick={() => goTo(pages[index + 1].id)}>
                <Icon path={CHEVRON_RIGHT} className="icon-sm" />
              </Button>
            </div>
            {listing && (
              <ul className="card overflow-hidden" aria-label="Guides">
                {pages.map((g) => (
                  <li key={g.id} className="row-rule">
                    <button type="button" className="issue-result focus-ring" aria-current={g.id === page.id} onClick={() => goTo(g.id)}>
                      <span className="issue-result-text">
                        <span className="body-text font-semibold">{nameOf(g)}</span>
                        <span className="caption-secondary truncate">
                          {g.issue} / {g.subIssue}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="stack gap-1">
              <h3 className="title title-sm">{nameOf(page)}</h3>
              <p className="caption-secondary">
                {page.issue} / {page.subIssue}
              </p>
            </div>
            {doc.length > 1 && (
              <div className="cluster" role="group" aria-label="Sections">
                {doc.map((s, i) => (
                  <button key={`${s.heading}-${i}`} type="button" aria-pressed={i === section} className="chip chip-soft chip-action" onClick={() => {
                      setSection(i);
                      setWhole(false);
                    }}>
                    {s.heading}
                  </button>
                ))}
              </div>
            )}
            {doc.length === 0 ? (
              <p className="muted-body">This guide has no Troubleshooting Steps in the source.</p>
            ) : (
              <section aria-label={shown.heading} className="stack gap-3">
                <h4 className="caption-strong">{shown.heading}</h4>
                {formatSection(partLines).map((b, i) =>
                  b.kind === 'heading' ? (
                    <h5 key={i} className="caption-strong">
                      {b.text}
                    </h5>
                  ) : b.kind === 'question' ? (
                    <p key={i} className="body-text font-semibold">
                      {b.text}
                    </p>
                  ) : b.kind === 'answer' ? (
                    <p key={i} className="body-text doc-answer">
                      {b.text}
                    </p>
                  ) : b.kind === 'text' ? (
                    <p key={i} className="body-text">
                      {b.text}
                    </p>
                  ) : (
                    <ol key={i} className="doc-steps">
                      {b.items.map((it) => (
                        <li key={it.n} value={it.n}>
                          <span className="body-text">{it.text}</span>
                          {it.subs.length > 0 && (
                            <ul className="bullet-list">
                              {it.subs.map((x, j) => (
                                <li key={j}>{x}</li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ol>
                  ),
                )}
                {chunks.length > 1 && partOnly !== undefined && (
                  <button type="button" className="link-action focus-ring" onClick={() => setWhole(!whole)}>
                    {whole ? 'Show Relevant Part Only' : 'Show Whole Section'}
                  </button>
                )}
              </section>
            )}
            <Button variant="secondary" onClick={() => onOpen(page.id)}>
              Open This Guide in a New Tab
            </Button>
          </>
        )}
      </div>
    </Drawer>
  );
}
