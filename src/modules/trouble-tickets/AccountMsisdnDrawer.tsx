import { useState } from 'react';
import { CHEVRON_RIGHT, Icon, SearchField } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../capabilities';
import { IconTile } from '../../workspace/customer360/sections/C360Kit';
import { IC } from '../../workspace/customer360/sections/c360KitModel';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';

/** Choose any MSISDN of the customer's account for a probing answer (the answer to "Which MSISDN ...?" that is not among the ones offered). One number is the answer. */
export function AccountMsisdnDrawer({
  open,
  onClose,
  lines,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  /** Every line on the account in service, mobile and fibre / fixed. */
  lines: { identifier: string; tab: string }[];
  onPick: (identifier: string) => void;
}) {
  const [term, setTerm] = useState('');
  const shown = lines.filter((l) => !term.trim() || `${l.identifier} ${toLocalMsisdn(l.identifier)}`.toLowerCase().includes(term.trim().toLowerCase()));
  return (
    <Drawer open={open} onClose={onClose} title="Select an MSISDN from the Account" subtitle="">
      <div className="space-y-4">
        <SearchField aria-label="Search by MSISDN" placeholder="Search by MSISDN" value={term} onChange={(e) => setTerm(e.target.value)} onClear={() => setTerm('')} />
        {shown.length === 0 ? (
          <p className="muted-body">{lines.length === 0 ? 'No MSISDN on this account.' : 'No MSISDN matches the search.'}</p>
        ) : (
          <ul className="card overflow-hidden" aria-label="MSISDNs on the account">
            {shown.map((l) => (
              <li key={l.identifier} className="row-rule">
                <button
                  type="button"
                  className="issue-result focus-ring"
                  onClick={() => {
                    onPick(toLocalMsisdn(l.identifier));
                    setTerm('');
                    onClose();
                  }}
                >
                  <IconTile icon={l.tab === 'fibre' ? IC.home : IC.phone} tone="blue" size="lg" />
                  <span className="issue-result-text">
                    <span className="body-text font-semibold">{toLocalMsisdn(l.identifier)}</span>
                    <span className="caption-secondary">{l.tab === 'fibre' ? 'Fibre / Fixed' : 'Mobile'}</span>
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
