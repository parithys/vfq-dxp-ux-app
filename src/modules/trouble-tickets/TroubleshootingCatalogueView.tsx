import { useMemo, useState } from 'react';
import { Button, CHEVRON_RIGHT, DataTable, HISTORY, Icon, SearchField, Select } from '@vfq-it-stack/dxp-ui';
import { IconTile } from '../../workspace/customer360/sections/C360Kit';
import { Drawer } from '../../capabilities';
import { formatDateTime } from '../../lib/format';
import { serviceTypeLabel } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { SEARCH_EXAMPLES, listedGuides, searchGuidesByName } from './troubleshootingEngine';
import type { JourneyDraft, TroubleshootingCatalogue, TroubleshootingRecord } from './troubleshootingTypes';

/** The Query Category and Issue filters are left out of the list for now (demo); set to true to bring them back. */
const SHOW_FILTERS = false;
const ALL = '';
const options = (values: string[], allLabel: string) => [{ value: ALL, label: allLabel }, ...values.map((v) => ({ value: v, label: v }))];
const uniq = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

/** Find a guide: one search, Query Category / Issue filters, the customer's drafts to resume and their recent guides. */
export function TroubleshootingCatalogueView({
  catalogue,
  drafts,
  initialTicketType,
  onStart,
}: {
  catalogue: TroubleshootingCatalogue;
  drafts: JourneyDraft[];
  initialTicketType?: string;
  onStart: (recordId: string) => void;
}) {
  // What is typed, and what was searched for (Enter or an example): the results follow the search, not each keystroke, and show only once there is one.
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState('');
  const [ticketType, setTicketType] = useState(initialTicketType ?? ALL);
  const [subIssue, setSubIssue] = useState(ALL);
  // The list leaves out records a business decision hides; a saved draft of one still resumes (byId covers every record).
  const records = useMemo(() => listedGuides(catalogue.records), [catalogue.records]);
  // The list names a guide by its Issue - the `Issue:` line of its TT Template - so that is what a search looks in.
  const issues = useMemo(() => new Map(records.map((r) => [r.id, r.structured.title])), [records]);
  // The Service Type is the workbook's Query Service Type for the guide ('Any' reads Others, as it does everywhere else in the app).
  const serviceTypeOf = (r: TroubleshootingRecord): string | undefined => (r.queryServiceType ? serviceTypeLabel(r.queryServiceType) : undefined);
  const [resumeOpen, setResumeOpen] = useState(false);
  const byId = useMemo(() => new Map(catalogue.records.map((r) => [r.id, r])), [catalogue.records]);

  const inType = records.filter((r) => !ticketType || r.ticketType === ticketType);
  const rows = searchGuidesByName(inType.filter((r) => !subIssue || r.subIssue === subIssue), issues, searched);

  const search = (text: string) => {
    setQuery(text);
    setSearched(text.trim());
  };
  const clear = () => {
    setQuery('');
    setSearched('');
    setTicketType(ALL);
    setSubIssue(ALL);
  };

  return (
    <div className="stack">
      <Drawer open={resumeOpen} onClose={() => setResumeOpen(false)} title="Resume Guide">
        {drafts.length === 0 ? (
          <p className="muted-body">No guide in progress for this customer.</p>
        ) : (
          <ul className="card overflow-hidden">
            {drafts.map((d) => {
              const record = byId.get(d.recordId);
              return (
                <li key={d.recordId} className="row-rule">
                  <button type="button" className="issue-result focus-ring" onClick={() => onStart(d.recordId)}>
                    <IconTile icon={HISTORY} tone="blue" size="lg" />
                    <span className="issue-result-text">
                      <span className="body-text font-semibold">{record?.structured.title ?? d.recordId}</span>
                      <span className="caption-secondary truncate">{record ? `${record.ticketType} / ${record.issue}` : 'Guide no longer in the catalogue'}</span>
                      <span className="caption-secondary">Last saved {formatDateTime(d.updatedAt)}</span>
                    </span>
                    <Icon path={CHEVRON_RIGHT} className="icon-sm text-fg" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Drawer>

      <section className="card" aria-label="Find a Troubleshooting Guide">
        <div className="hero-band">
          <div className="split-top gap-4">
            <div>
              <h2 className="hero-heading">Find a Troubleshooting Guide</h2>
            </div>
            <div className="cluster shrink-0 gap-2">
              <button type="button" className="row gap-2 on-dark-chip-btn" aria-haspopup="dialog" onClick={() => setResumeOpen(true)}>
                <Icon path={HISTORY} className="icon-sm" />
                Resume Guide{drafts.length > 0 ? ` (${drafts.length})` : ''}
              </button>
            </div>
          </div>
          <SearchField
            aria-label="Search guides"
            placeholder="Search by issue or keyword"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') search(query);
            }}
            onClear={() => search('')}
          />
          <div className="cluster gap-2 text-[length:var(--fs-caption)]">
            <span className="text-on-dark-2">Examples:</span>
            {SEARCH_EXAMPLES.map((e) => (
              <button key={e} type="button" onClick={() => search(e)} className="on-dark-pill-btn">
                {e}
              </button>
            ))}
          </div>
          {SHOW_FILTERS && (
            <div className="fields-2 on-dark-fields">
              <Select
                label="Query Category"
                searchable
                value={ticketType}
                options={options(
                  catalogue.ticketTypes.map((t) => t.ticketType),
                  'All query categories',
                )}
                onChange={(e) => {
                  setTicketType(e.target.value);
                  setSubIssue(ALL);
                }}
              />
              <Select
                label="Issue"
                searchable
                value={subIssue}
                options={options(uniq(inType.map((r) => r.subIssue)), 'All issues')}
                onChange={(e) => setSubIssue(e.target.value)}
              />
            </div>
          )}
        </div>
      </section>

      {searched && (
        <DataTable<TroubleshootingRecord>
          rows={rows}
          rowKey={(r) => r.id}
          pageSize={20}
          dense
          emptyMessage="No guide matches the search and filters."
          emptyAction={
            <Button variant="secondary" onClick={clear}>
              Reset Filters
            </Button>
          }
          columns={[
            {
              key: 'issue',
              header: 'Issue',
              sortable: true,
              sortValue: (r) => r.structured.title.toLowerCase(),
              render: (r) => (
                <Button variant="link" className="link font-semibold text-left" onClick={() => onStart(r.id)}>
                  {r.structured.title}
                </Button>
              ),
            },
            {
              key: 'ticketType',
              header: 'Ticket Type',
              sortable: true,
              sortValue: (r) => r.ticketType.toLowerCase(),
              render: (r) => <span className="body-text">{r.ticketType}</span>,
            },
            {
              key: 'serviceType',
              header: 'Service Type',
              sortable: true,
              sortValue: (r) => (serviceTypeOf(r) ?? '').toLowerCase(),
              render: (r) => <span className="body-text">{serviceTypeOf(r) ?? '—'}</span>,
            },
          ]}
        />
      )}
    </div>
  );
}
