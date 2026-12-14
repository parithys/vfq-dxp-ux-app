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
 * Add Recipient: every mobile connection of the customer to tick as an SMS recipient (searchable by number or plan). A number that is already a recipient is shown ticked
 * and cannot be ticked again; Add Recipients adds the newly ticked ones.
 */
export function SelectRecipientsDrawer({
  open,
  onClose,
  lines,
  taken,
  primaryPhone,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  lines: RecipientLine[];
  /** The numbers that are already recipients. */
  taken: string[];
  /** The account's primary contact number, marked in the list. */
  primaryPhone?: string;
  onAdd: (lines: RecipientLine[]) => void;
}) {
  const [term, setTerm] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const isTaken = (l: RecipientLine) => taken.includes(l.identifier);
  const shown = lines.filter((l) => !term.trim() || `${l.identifier} ${toLocalMsisdn(l.identifier)} ${l.label}`.toLowerCase().includes(term.trim().toLowerCase()));
  const pickable = shown.filter((l) => !isTaken(l));
  const pickedShown = pickable.filter((l) => picked.includes(l.ref)).length;
  const toggle = (ref: string, on: boolean) => setPicked((cur) => (on ? [...cur.filter((r) => r !== ref), ref] : cur.filter((r) => r !== ref)));
  const close = () => {
    setPicked([]);
    setTerm('');
    onClose();
  };
  const add = () => {
    onAdd(lines.filter((l) => picked.includes(l.ref)));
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
          <Button onClick={add} disabled={picked.length === 0}>Add Recipients</Button>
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
                disabled={pickable.length === 0}
                checked={pickable.length > 0 && pickedShown === pickable.length ? true : pickedShown > 0 ? 'indeterminate' : false}
                onCheckedChange={(c) => setPicked((cur) => (c === true ? [...new Set([...cur, ...pickable.map((l) => l.ref)])] : cur.filter((r) => !pickable.some((l) => l.ref === r))))}
              />
              <label htmlFor="sms-recipient-all" className="fill-start font-semibold cursor-pointer">Select All</label>
              <Badge variant="success">{picked.length} of {lines.filter((l) => !isTaken(l)).length} selected</Badge>
            </div>
          </li>
          {shown.map((l) => {
            const already = isTaken(l);
            const status = l.status ?? 'Active';
            return (
              <li key={l.ref} className="row-rule">
                <label htmlFor={`sms-recipient-${l.ref}`} className={`row gap-3 px-4 py-3 ${already ? '' : 'select-row'}`}>
                  <Checkbox id={`sms-recipient-${l.ref}`} aria-label={`Select ${toLocalMsisdn(l.identifier)}`} checked={already || picked.includes(l.ref)} disabled={already} onCheckedChange={(c) => toggle(l.ref, c === true)} />
                  <span className="fill-start">
                    <span className="block font-semibold">{toLocalMsisdn(l.identifier)}</span>
                    <span className="block caption-secondary">{l.label}</span>
                  </span>
                  <Badge variant={badgeVariantFor(status)}>{status}</Badge>
                  {l.identifier === primaryPhone && <Badge variant="tag-blue">Account Primary</Badge>}
                  {already && <Badge variant="filled-neutral">Recipient</Badge>}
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
