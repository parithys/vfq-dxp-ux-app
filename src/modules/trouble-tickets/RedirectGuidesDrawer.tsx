import { useState } from 'react';
import { CHEVRON_RIGHT, Icon, SearchField } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../capabilities';
import { matchesSearch } from './troubleshootingEngine';
import type { TroubleshootingRecord } from './troubleshootingTypes';

/**
 * The guides of one ticket type, in a side drawer: opened from a decision rule's "Open ... Guides" button, so the agent picks the guide to continue with without leaving this one first.
 * Choosing a guide opens it for the same customer (this guide's draft stays saved).
 */
export function RedirectGuidesDrawer({ ticketType, guides, onOpen, onClose }: { ticketType: string; guides: TroubleshootingRecord[]; onOpen: (recordId: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const rows = guides.filter((g) => g.ticketType === ticketType && matchesSearch(g, query));
  return (
    <Drawer open onClose={onClose} title={`${ticketType} Guides`} subtitle="Choose the guide to continue with.">
      <div className="stack">
        <SearchField aria-label="Search guides" placeholder="Search by issue or keyword" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} />
        {rows.length === 0 ? (
          <p className="muted-body">No guide matches.</p>
        ) : (
          <ul className="card overflow-hidden">
            {rows.map((g) => (
              <li key={g.id} className="row-rule">
                <button type="button" className="issue-result focus-ring" onClick={() => onOpen(g.id)}>
                  <span className="issue-result-text">
                    <span className="body-text font-semibold">{g.structured.title}</span>
                    <span className="caption-secondary truncate">
                      {g.issue} / {g.subIssue}
                    </span>
                  </span>
                  <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Drawer>
  );
}
