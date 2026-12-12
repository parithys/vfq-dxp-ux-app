import { useMemo, useState } from 'react';
import { CHEVRON_DOWN, Icon } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { IconTile, SearchBox } from '../sections/C360Kit';
import { categoryAccordion } from './queryFlowModel';
import { issueAppearanceOf, issueAreaOf } from './issueAppearance';
import type { QueryIssue } from './queryFlowModel';

/**
 * Query Categories: every category as a vertical accordion (open or close each one to see its issues), with a search that narrows the categories. It is a side drawer
 * over the page: opening and closing it changes nothing behind it. Choosing an issue is the one action that does, exactly as choosing it in the page's own results.
 */
export function QueryCategoriesDrawer({ open, issues, onClose, onPick }: { open: boolean; issues: QueryIssue[]; onClose: () => void; onPick: (issue: QueryIssue) => void }) {
  const [term, setTerm] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const groups = useMemo(() => categoryAccordion(issues, term), [issues, term]);

  // A search opens the categories it found, so the matches are in view; each can still be closed.
  const search = (v: string) => {
    setTerm(v);
    setExpanded(v.trim() ? new Set(categoryAccordion(issues, v).map((g) => g.category)) : new Set());
  };
  const toggle = (category: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });

  return (
    <Drawer open={open} onClose={onClose} title="Query Categories">
      <div className="stack gap-4">
        {/* Stays at the top of the drawer while the categories scroll under it. */}
        <div className="sticky-search">
          <SearchBox value={term} onChange={search} placeholder="Search categories" />
        </div>
        {groups.length === 0 ? (
          <p className="muted-body">No category matches the search.</p>
        ) : (
          <ul className="card overflow-hidden">
            {groups.map((g) => {
              const isOpen = expanded.has(g.category);
              const panel = `qcat-${g.category.replace(/\W+/g, '-')}`;
              const look = issueAppearanceOf(g.category);
              return (
                <li key={g.category} className="row-rule">
                  <button type="button" className="issue-result focus-ring" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(g.category)}>
                    <IconTile icon={look.icon} tone={look.tone} size="lg" />
                    <span className="issue-result-text">
                      <span className="body-text font-semibold">{g.category}</span>
                      <span className="caption-secondary">{g.count} {g.count === 1 ? 'issue' : 'issues'}</span>
                    </span>
                    <Icon path={CHEVRON_DOWN} className={`icon-sm text-fg transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div id={panel} role="region" aria-label={g.category} className="divider-top">
                      {g.byServiceType.map((t, n) => (
                        <div key={t.serviceType} className={n > 0 ? 'divider-top' : ''}>
                          <p className="caption-heading sub-heading-bar">{t.label}</p>
                          <ul>
                            {t.issues.map((i) => (
                              <li key={i.id} className="divider-top">
                                <button type="button" className="issue-result issue-result-nested focus-ring" onClick={() => onPick(i)}>
                                  <IconTile icon={look.icon} tone={look.tone} size="md" />
                                  <span className="issue-result-text">
                                    <span className="body-text font-semibold">{i.name}</span>
                                    <span className="caption-secondary truncate">{issueAreaOf(i, g.category)}</span>
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Drawer>
  );
}
