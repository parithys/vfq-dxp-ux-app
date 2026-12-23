import { useEffect, useRef, useState } from 'react';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { Badge, Button, Checkbox, SearchField, Textarea } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../capabilities';
import { badgeVariantFor } from '../../lib/statusTone';
import { bulkSummary, classifyBulkNumbers, type Line } from './createTicketModel';

/**
 * Select MSISDNs for this ticket: every service on the customer's account to tick (searchable by number or plan), the first selected one marked as the primary
 * service line, and a bulk entry. The page's own selection list and this drawer work on the same selection.
 */
export function SelectMsisdnsDrawer({
  open,
  onClose,
  lines,
  refs,
  onToggle,
  onSelectMany,
  bulk,
  onBulk,
  onAddBulk,
  onRestore,
  lockedRef,
  accountLines,
}: {
  open: boolean;
  onClose: () => void;
  lines: Line[];
  /** The selected lines, in order: the first is the primary one. */
  refs: string[];
  onToggle: (ref: string, on: boolean) => void;
  /** Select or deselect these lines together (Select All); a line already selected keeps its place. */
  onSelectMany: (refs: string[], on: boolean) => void;
  bulk: string;
  onBulk: (v: string) => void;
  onAddBulk: () => void;
  /** Cancel: put the selection back as it was when the drawer opened. */
  onRestore: (refs: string[]) => void;
  /** The line that must stay on the ticket (the interaction's own): shown ticked and not changeable. */
  lockedRef?: string;
  /** Every service on the account, so bulk entry can tell a number of another service kind from one that is not the customer's. */
  accountLines?: Line[];
}) {
  const [term, setTerm] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const summary = bulk.trim() ? bulkSummary(classifyBulkNumbers(bulk, lines, refs, accountLines)) : [];
  // The selection as it stood when the drawer opened, which Cancel goes back to (the page's list changes as each number is ticked).
  const opening = useRef<string[]>(refs);
  useEffect(() => {
    if (open) opening.current = refs;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const cancel = () => {
    onRestore(opening.current);
    onBulk('');
    onClose();
  };
  const primary = refs.find((r) => lines.some((l) => l.ref === r));
  // The primary line is always on top; the others keep their order below it.
  const shown = lines
    .filter((l) => !term.trim() || `${l.identifier} ${toLocalMsisdn(l.identifier)} ${l.label}`.toLowerCase().includes(term.trim().toLowerCase()))
    .sort((a, b) => Number(b.ref === primary) - Number(a.ref === primary));
  const chosen = lines.filter((l) => refs.includes(l.ref)).length;
  // Select All covers the services listed (those the search leaves); partly ticked when only some of them are selected.
  const shownSelected = shown.filter((l) => refs.includes(l.ref)).length;

  return (
    <Drawer
      open={open}
      onClose={cancel}
      title="Select MSISDNs for This Ticket"
      subtitle=""
      footer={
        <div className="actions-end">
          <Button variant="secondary" onClick={cancel}>Cancel</Button>
          <Button onClick={() => { if (bulk.trim()) onAddBulk(); onClose(); }}>{bulk.trim() ? 'Add Numbers' : 'Done'}</Button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="tt-drawer-search" className="title title-md font-semibold">Search by MSISDN or Plan</label>
          <SearchField id="tt-drawer-search" aria-label="Search by MSISDN or Plan" value={term} onChange={(e) => setTerm(e.target.value)} onClear={() => setTerm('')} />
        </div>

        <ul className="card overflow-hidden" aria-label="Services on the account">
          {/* The header row has the rows' own structure, so Select All sits over their checkboxes, with the count at the right. */}
          <li className="row-rule">
            <div className="row gap-3 px-4 py-3">
              <Checkbox
                id="tt-drawer-select-all"
                aria-label="Select all MSISDNs for this ticket"
                disabled={shown.length === 0}
                checked={shown.length > 0 && shownSelected === shown.length ? true : shownSelected > 0 ? 'indeterminate' : false}
                onCheckedChange={(c) => onSelectMany(shown.map((l) => l.ref), c === true)}
              />
              <label htmlFor="tt-drawer-select-all" className="fill-start font-semibold cursor-pointer">Select All</label>
              <Badge variant="success">{chosen} of {lines.length} selected</Badge>
            </div>
          </li>
          {shown.map((l) => {
            const on = refs.includes(l.ref);
            const status = l.status ?? 'Active';
            return (
              <li key={l.ref} className="row-rule">
                <label htmlFor={`tt-drawer-line-${l.ref}`} className="row gap-3 px-4 py-3 select-row">
                  <Checkbox id={`tt-drawer-line-${l.ref}`} aria-label={`Select ${toLocalMsisdn(l.identifier)}`} checked={on} disabled={l.ref === lockedRef} onCheckedChange={(c) => onToggle(l.ref, c === true)} />
                  <span className="fill-start">
                    <span className="block font-semibold">{toLocalMsisdn(l.identifier)}</span>
                    <span className="block caption-secondary">{l.label}</span>
                  </span>
                  {/* An Active line needs no tag; any other status is still shown. */}
                  {status !== 'Active' && <Badge variant={badgeVariantFor(status)}>{status}</Badge>}
                  {on && l.ref === primary && <Badge variant="tag-blue">Primary on Ticket</Badge>}
                </label>
              </li>
            );
          })}
          {shown.length === 0 && <li className="muted-body px-4 py-3">No service matches the search.</li>}
        </ul>

        <div className="space-y-3">
          <h3 className="title title-md font-semibold">Add MSISDNs in Bulk</h3>
          <Textarea label="Numbers Separated by Commas, Semicolons, Spaces or New Lines" value={bulk} onChange={(e) => onBulk(e.target.value)} />
          <div className="row gap-3">
            <Button variant="secondary" size="sm" onClick={() => fileInput.current?.click()}>Upload a List</Button>
            <span className="caption-secondary">A .txt, .csv or .tsv file of numbers.</span>
            <input
              ref={fileInput}
              type="file"
              accept=".txt,.csv,.tsv,text/plain,text/csv"
              className="sr-only"
              aria-label="Upload a list of MSISDNs"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) onBulk(`${bulk.trim() ? `${bulk.trim()}\n` : ''}${await file.text()}`);
              }}
            />
          </div>
          {/* What the numbers will do, before they are added: nothing is accepted or dropped without being said. */}
          {summary.length > 0 && (
            <ul className="stack" aria-label="Bulk entry result" role="status">
              {summary.map((line) => (
                <li key={line} className={/^(Not|Entered)/.test(line) ? 'notice-warning p-3 body-text' : 'caption-secondary'}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Drawer>
  );
}
