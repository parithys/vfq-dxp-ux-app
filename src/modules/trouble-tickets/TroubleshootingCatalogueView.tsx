import { useMemo, useState } from 'react';
import { Button, CHEVRON_RIGHT, DataTable, HISTORY, Icon, SearchField, Select } from '@vfq-it-stack/dxp-ui';
import { IconTile } from '../../workspace/customer360/sections/C360Kit';
import { Drawer } from '../../capabilities';
import { formatDateTime } from '../../lib/format';
import { listedGuides, matchesSearch } from './troubleshootingEngine';
import type { JourneyDraft, TroubleshootingCatalogue, TroubleshootingRecord } from './troubleshootingTypes';

const ALL = '';
const options = (values: string[], allLabel: string) => [{ value: ALL, label: allLabel }, ...values.map((v) => ({ value: v, label: v }))];
const uniq = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

/** Find a guide: one search, Ticket Type / Issue / Sub-Issue filters, the customer's drafts to resume and their recent guides. */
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
  const [query, setQuery] = useState('');
  const [ticketType, setTicketType] = useState(initialTicketType ?? ALL);
  const [issue, setIssue] = useState(ALL);
  const [subIssue, setSubIssue] = useState(ALL);
  // The list leaves out records a business decision hides; a saved draft of one still resumes (byId covers every record).
  const records = useMemo(() => listedGuides(catalogue.records), [catalogue.records]);
  const [resumeOpen, setResumeOpen] = useState(false);
  const byId = useMemo(() => new Map(catalogue.records.map((r) => [r.id, r])), [catalogue.records]);

  const inType = records.filter((r) => !ticketType || r.ticketType === ticketType);
  const inIssue = inType.filter((r) => !issue || r.issue === issue);
  const rows = inIssue.filter((r) => (!subIssue || r.subIssue === subIssue) && matchesSearch(r, query));

  const clear = () => {
    setQuery('');
    setTicketType(ALL);
    setIssue(ALL);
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
              <span className="caption-on-dark">
                {rows.length} of {records.length} guides · {catalogue.ticketTypes.length} ticket types
              </span>
            </div>
            <div className="cluster shrink-0 gap-2">
              <button type="button" className="on-dark-chip-btn" onClick={clear}>
                Reset Filters
              </button>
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
            onClear={() => setQuery('')}
          />
          <div className="fields-3 on-dark-fields">
            <Select
              label="Ticket Type"
              searchable
              value={ticketType}
              options={options(
                catalogue.ticketTypes.map((t) => t.ticketType),
                'All ticket types',
              )}
              onChange={(e) => {
                setTicketType(e.target.value);
                setIssue(ALL);
                setSubIssue(ALL);
              }}
            />
            <Select
              label="Issue"
              searchable
              value={issue}
              options={options(uniq(inType.map((r) => r.issue)), 'All issues')}
              onChange={(e) => {
                setIssue(e.target.value);
                setSubIssue(ALL);
              }}
            />
            <Select
              label="Sub-Issue"
              searchable
              value={subIssue}
              options={options(uniq(inIssue.map((r) => r.subIssue)), 'All sub-issues')}
              onChange={(e) => setSubIssue(e.target.value)}
            />
          </div>
        </div>
      </section>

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
            key: 'guide',
            header: 'Guide',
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
            render: (r) => <span className="caption-secondary">{r.ticketType}</span>,
          },
          {
            key: 'issue',
            header: 'Issue',
            sortable: true,
            sortValue: (r) => r.issue.toLowerCase(),
            render: (r) => <span className="caption-secondary">{r.issue}</span>,
          },
          {
            key: 'work',
            header: 'Probing # / Actions #',
            sortable: true,
            sortValue: (r) => r.structured.questions.length * 1000 + r.structured.steps.length,
            cellClassName: 'text-center',
            render: (r) => (
              <span className="caption-secondary" aria-label={`${r.structured.questions.length} probing questions, ${r.structured.steps.length} guided actions`}>
                {r.structured.questions.length} / {r.structured.steps.length}
              </span>
            ),
          },
          {
            key: 'subIssue',
            header: 'Sub-Issue',
            sortable: true,
            sortValue: (r) => r.subIssue.toLowerCase(),
            render: (r) => <span className="caption-secondary">{r.subIssue}</span>,
          },
        ]}
      />
    </div>
  );
}
