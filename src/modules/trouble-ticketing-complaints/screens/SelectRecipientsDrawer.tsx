import { useState } from 'react';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';
import { Badge, Button, Checkbox, SearchField } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { badgeVariantFor } from '../../../lib/statusTone';

/** A mobile connection of the customer that can receive an SMS. */
export interface RecipientLine {
  ref: string;
  /** The mobile number. */
  identifier: string;
  /** The plan the connection is on. */
  label: string;
  status?: string;
}

/**
 * Add Recipient: every mobile connection of the customer, ticked when it is an SMS recipient now (searchable by number or plan). Any of them can be ticked or unticked;
 * Update Recipients hands back the numbers that end up ticked. Mounted only while open, so it starts from the recipients as they are.
 */
export function SelectRecipientsDrawer({
  open,
  onClose,
  lines,
  selected,
  primaryPhone,
  onApply,
}: {
  open: boolean;
  onClose: () => void;
  lines: RecipientLine[];
  /** The numbers that are recipients now: they start ticked. */
  selected: string[];
  /** The account's primary contact number, marked in the list. */
  primaryPhone?: string;
  /** The numbers ticked when the agent confirms. */
  onApply: (numbers: string[]) => void;
}) {
  const [term, setTerm] = useState('');
  const startRefs = lines.filter((l) => selected.includes(l.identifier)).map((l) => l.ref);
  const [picked, setPicked] = useState<string[]>(startRefs);
  const shown = lines.filter((l) => !term.trim() || `${l.identifier} ${toLocalMsisdn(l.identifier)} ${l.label}`.toLowerCase().includes(term.trim().toLowerCase()));
  const pickedShown = shown.filter((l) => picked.includes(l.ref)).length;
  const toggle = (ref: string, on: boolean) => setPicked((cur) => (on ? [...cur.filter((r) => r !== ref), ref] : cur.filter((r) => r !== ref)));
  const changed = picked.length !== startRefs.length || picked.some((r) => !startRefs.includes(r));
  const close = () => {
    setTerm('');
    onClose();
  };
  const apply = () => {
    onApply(lines.filter((l) => picked.includes(l.ref)).map((l) => l.identifier));
    close();
  };

  return (
    <Drawer
      open={open}
      onClose={close}
      title="Add Recipient"
      subtitle="Mobile connections of this customer"
      footer={
        <div className="actions-end">
          <Button variant="secondary" onClick={close}>Cancel</Button>
          <Button onClick={apply} disabled={!changed}>Update Recipients</Button>
        </div>
      }
    >
      <div className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="sms-recipient-search" className="title title-md font-semibold">Search by MSISDN or Plan</label>
          <SearchField id="sms-recipient-search" aria-label="Search by MSISDN or Plan" value={term} onChange={(e) => setTerm(e.target.value)} onClear={() => setTerm('')} />
        </div>

        <ul className="card overflow-hidden" aria-label="Mobile connections">
          <li className="row-rule">
            <div className="row gap-3 px-4 py-3">
              <Checkbox
                id="sms-recipient-all"
                aria-label="Select all mobile connections"
                disabled={shown.length === 0}
                checked={shown.length > 0 && pickedShown === shown.length ? true : pickedShown > 0 ? 'indeterminate' : false}
                onCheckedChange={(c) => setPicked((cur) => (c === true ? [...new Set([...cur, ...shown.map((l) => l.ref)])] : cur.filter((r) => !shown.some((l) => l.ref === r))))}
              />
              <label htmlFor="sms-recipient-all" className="fill-start font-semibold cursor-pointer">Select All</label>
              <Badge variant="success">{picked.length} of {lines.length} selected</Badge>
            </div>
          </li>
          {shown.map((l) => {
            const status = l.status ?? 'Active';
            return (
              <li key={l.ref} className="row-rule">
                <label htmlFor={`sms-recipient-${l.ref}`} className="row gap-3 px-4 py-3 select-row">
                  <Checkbox id={`sms-recipient-${l.ref}`} aria-label={`Select ${toLocalMsisdn(l.identifier)}`} checked={picked.includes(l.ref)} onCheckedChange={(c) => toggle(l.ref, c === true)} />
                  <span className="fill-start">
                    <span className="block font-semibold">{toLocalMsisdn(l.identifier)}</span>
                    <span className="block caption-secondary">{l.label}</span>
                  </span>
                  {/* An Active line needs no tag; any other status is still shown. */}
                  {status !== 'Active' && <Badge variant={badgeVariantFor(status)}>{status}</Badge>}
                  {l.identifier === primaryPhone && <Badge variant="tag-blue">Account Primary</Badge>}
                </label>
              </li>
            );
          })}
          {shown.length === 0 && <li className="muted-body px-4 py-3">No mobile connection matches the search.</li>}
        </ul>
      </div>
    </Drawer>
  );
}
