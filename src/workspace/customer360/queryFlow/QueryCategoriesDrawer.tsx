import { useMemo, useState } from 'react';
import { Badge, CHEVRON_DOWN, Icon } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { SearchBox } from '../sections/C360Kit';
import { categoryAccordion } from './queryFlowModel';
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
      <div className="space-y-4">
        <SearchBox value={term} onChange={search} placeholder="Search categories" />
        {groups.length === 0 ? (
          <p className="muted-body">No category matches the search.</p>
        ) : (
          <ul className="card overflow-hidden">
            {groups.map((g) => {
              const isOpen = expanded.has(g.category);
              const panel = `qcat-${g.category.replace(/\W+/g, '-')}`;
              return (
                <li key={g.category} className="row-rule">
                  <button type="button" className="list-button px-4" aria-expanded={isOpen} aria-controls={panel} onClick={() => toggle(g.category)}>
                    <span className="fill-start text-fg">{g.category}</span>
                    <Badge variant="filled-neutral">{g.count}</Badge>
                    <Icon path={CHEVRON_DOWN} className={`icon-sm text-fg transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div id={panel} role="region" aria-label={g.category} className="px-4 pb-3 divider-top">
                      {g.byServiceType.map((t, n) => (
                        <div key={t.serviceType} className={n > 0 ? 'divider-top' : ''}>
                          <p className="caption-heading py-3">{t.label}</p>
                          <ul>
                            {t.issues.map((i) => (
                              <li key={i.id} className="divider-top">
                                <button type="button" className="menu-item" onClick={() => onPick(i)}>{i.name}</button>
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
