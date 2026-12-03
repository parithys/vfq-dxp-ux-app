import { Checkbox, Input, Label } from '@vfq-it-stack/dxp-ui';
import { billingAddressLine, type BillingAddressFields } from '../../engines/billingAddress';

/**
 * A home account's Billing Address. By default it is the Installation Address ("Same as Installation Address", ticked). An agent who may edit it (`canEdit`) can untick the box:
 * - a NEW customer then types another address (zone, street, building and unit are required);
 * - a customer with an account on file sees that account's Billing Address (the box is unticked by default) and can change it THE SAME WAY: the same fields; leaving them blank keeps the address on file, filling any makes zone, street, building and unit required. Ticking the box shows the Installation Address instead.
 * Any other agent sees the address but cannot change it: the box is fixed, the existing address is read-only.
 */
export function HomeBillingAddress({
  installation,
  same,
  existing,
  canEdit,
  address,
  onChange,
  onAddressChange,
}: {
  installation: BillingAddressFields | undefined;
  /** Whether the box is ticked; undefined is ticked for a new customer, unticked for one with an account on file. */
  same: boolean | undefined;
  /** The Billing Address of the customer's account on file, as one line. */
  existing?: string;
  /** Whether this agent may untick the box and change the address. */
  canEdit: boolean;
  /** A new customer's own Billing Address, typed when the box is unticked. */
  address?: BillingAddressFields;
  onChange: (next: { same: boolean }) => void;
  onAddressChange: (next: BillingAddressFields) => void;
}) {
  const ticked = existing ? same === true : same !== false;
  const set = (key: keyof BillingAddressFields) => (e: React.ChangeEvent<HTMLInputElement>) => onAddressChange({ ...address, [key]: e.target.value });
  return (
    <div className="space-y-3">
      <Label className="flex w-fit choice-label">
        <Checkbox
          checked={ticked}
          // Only an agent who may edit the address can untick the box; for any other the Installation Address (new) or the address on file (existing) is fixed.
          disabled={!canEdit}
          onCheckedChange={(checked) => onChange({ same: checked === true })}
        />
        Same as Installation Address
      </Label>
      {ticked && (
        <dl className="text-[length:var(--fs-body)]">
          <div className="spread items-baseline py-1.5 divider-bottom">
            <dt className="caption-muted">Billing Address</dt>
            <dd className="value-end value-text min-w-0">{billingAddressLine(installation) ?? 'No installation address on file yet.'}</dd>
          </div>
        </dl>
      )}
      {!ticked && existing && !canEdit && (
        <dl className="text-[length:var(--fs-body)]">
          <div className="spread items-baseline py-1.5 divider-bottom">
            <dt className="caption-muted">Billing Address</dt>
            <dd className="value-end value-text min-w-0">{existing}</dd>
          </div>
        </dl>
      )}
      {!ticked && canEdit && (
        <div className="fields-2">
          <Input label="Zone" value={address?.zone ?? ''} onChange={set('zone')} />
          <Input label="Street Number" value={address?.streetNo ?? ''} onChange={set('streetNo')} />
          <Input label="Building Number" value={address?.buildingNo ?? ''} onChange={set('buildingNo')} />
          <Input label="Unit Number" value={address?.aptFlatUnit ?? ''} onChange={set('aptFlatUnit')} />
          <Input label="Floor (Optional)" value={address?.floor ?? ''} onChange={set('floor')} />
          <Input label="Area (Optional)" value={address?.area ?? ''} onChange={set('area')} />
        </div>
      )}
    </div>
  );
}
