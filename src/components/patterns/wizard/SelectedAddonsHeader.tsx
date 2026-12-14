import { useEffect, useId, useRef, useState } from 'react';
import { addonChargeNowQar, defaultBilling, addonPriceDisplay, addonWithBillingChoice, isAddonAvailable, isFreeAddon, type AddonBillingFrequency, type CategorisedAddon } from '../../../engines/addonCategories';
import { appliedDiscountFor, discountedAddon, type AddonDiscount, type AppliedAddonDiscounts } from '../../../engines/addonDiscounts';
import { formatQar } from '../../../lib/format';
import { Button, Icon, IconButton, CHEVRON_DOWN, TRASH_ALT } from '@vfq-it-stack/dxp-ui';
import { extenderCharge, type HomeExtendersSelection } from '../../../engines/homeExtenders';
import { listEntities } from '../../../services/entityOps';
import { requestAddonFocus } from '../../../lib/addonFocus';

interface HeaderAddon extends CategorisedAddon {
  productId: string;
  name: string;
  type: string;
  /** A prepaid pack's mandatory product: always on the order, so it has no remove control. */
  /** A prepaid pack's mandatory product: always on the order, so it has no remove control. */
  mandatory?: boolean;
}

function cadenceOf(addon: HeaderAddon, source: 'catalogue' | 'prepaid', choice?: AddonBillingFrequency, termMonths?: number): string {
  // A prepaid add-on is paid once, at activation, unless its record says otherwise.
  if (source === 'prepaid' && !addon.billingFrequency) return 'One-time';
  const effective = addonWithBillingChoice(addon, choice);
  if (effective.billingFrequency === 'one-time') return termMonths ? `One-time \u00b7 ${termMonths} ${termMonths === 1 ? 'month' : 'months'}` : 'One-time';
  if (effective.billingFrequency === 'weekly') return 'Weekly';
  return 'Monthly';
}

function priceOf(addon: HeaderAddon, choice?: AddonBillingFrequency): string {
  if (isFreeAddon(addon)) return 'Free';
  const effective = addonWithBillingChoice(addon, choice);
  return addonPriceDisplay(addon, choice)?.primary ?? formatQar(effective.mrcQAR);
}

/** The Selected Add-Ons tray of an Addons step: the postpaid add-ons (monthly) or a prepaid pack's (one-off). Mounted by the wizard for a step that sets `addonsTray`. */

/** The Selected Add-Ons tray of an Addons step: the postpaid add-ons (monthly) or a prepaid pack's (one-off). Mounted by the wizard for a step that sets `addonsTray`. */
export function SelectedAddonsHeader({
  selectedIds,
  selectedBilling,
  onChange,
  variant = 'floating',
  source = 'catalogue',
  appliedDiscounts,
  selectedTerms,
  extenders,
}: {
  /** The add-on discounts applied (add-on product id -> discount id): each selected add-on is listed and totalled after its discount. */
  /** The add-on discounts applied (add-on product id -> discount id): each selected add-on is listed and totalled after its discount. */
  appliedDiscounts?: AppliedAddonDiscounts;
  /** Where the add-ons come from: the postpaid catalogue (default) or the prepaid pack's (addons-discounts). */
  /** Where the add-ons come from: the postpaid catalogue (default) or the prepaid pack's (addons-discounts). */
  source?: 'catalogue' | 'prepaid' | 'recharge' | 'plan';
  /** A home journey (source 'plan'): the Speed Booster's fixed term in months by add-on id - the add-on is then charged once, at the term's price. */
  selectedTerms?: Record<string, number>;
  /** A home journey (source 'plan'): the Wi-Fi Extenders asked for. They are not add-on records, so they are listed from here: the free units, and the chargeable ones at their price. */
  extenders?: HomeExtendersSelection;
  selectedIds: string[];
  selectedBilling: Record<string, AddonBillingFrequency>;
  onChange: (ids: string[]) => void;
  /** 'header': in the step card's top-right corner, as wide as the Journey Summary, its panel dropping down (desktop). 'floating': fixed to the bottom of a small screen, its panel rising up. */
  /** 'header': in the step card's top-right corner, as wide as the Journey Summary, its panel dropping down (desktop). 'floating': fixed to the bottom of a small screen, its panel rising up. */
  variant?: 'floating' | 'header';
}) {
  const [catalogue, setCatalogue] = useState<HeaderAddon[]>([]);
  const [discountRecords, setDiscountRecords] = useState<AddonDiscount[]>([]);
  const wantsDiscounts = appliedDiscounts !== undefined;
  useEffect(() => {
    if (wantsDiscounts) void listEntities<AddonDiscount>('addon-discounts').then(setDiscountRecords);
  }, [wantsDiscounts]);
  const [open, setOpen] = useState(false);
  const home = source === 'plan';
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const load: Promise<HeaderAddon[]> =
      source === 'recharge'
        ? // New Prepaid: the Addons page's cards ARE the recharges (Combo+, Flex, Credit ...), so the tray lists exactly what is chosen there.
          listEntities<{ rechargeId: string; name: string; category: string; amountQar: number; status?: string }>('recharge-products').then((all) =>
            all.filter((r) => r.status !== 'Retired').map((r) => ({ productId: r.rechargeId, name: r.name, type: r.category, mrcQAR: r.amountQar }))
          )
        : source === 'prepaid'
        ? listEntities<{ addonDiscountId: string; name: string; addonType: string; price: number; category: string; isMandatory?: boolean }>('addons-discounts')
            .then((all) => all.filter((d) => d.category === 'Paid Add-on').map((d) => ({ productId: d.addonDiscountId, name: d.name, type: d.addonType, mrcQAR: d.price, mandatory: d.isMandatory === true })))
        : source === 'plan'
        ? // New Home Connection: the plan's add-ons are addons-discounts records, charged monthly unless the agent chose one-time (or a fixed term).
          listEntities<{ addonDiscountId: string; name: string; addonType: string; price: number; category: string; addonCategory?: string; billingOptions?: HeaderAddon['billingOptions']; termOptions?: HeaderAddon['termOptions']; extender?: boolean; addonStatus?: string }>('addons-discounts').then((all) =>
            all.filter((d) => d.category === 'Paid Add-on' && d.extender !== true).map((d) => ({ productId: d.addonDiscountId, name: d.name, type: d.addonType, mrcQAR: d.price, addonCategory: d.addonCategory, billingOptions: d.billingOptions, termOptions: d.termOptions }))
          )
        : listEntities<HeaderAddon>('products').then((products) => products.filter((product) => product.type === 'Add-on'));
    void load.then((list) => {
      if (!cancelled) setCatalogue(source === 'recharge' ? list : list.filter(isAddonAvailable));
    });
    return () => {
      cancelled = true;
    };
  }, [source]);

  useEffect(() => {
    if (!open) return;
    const close = (returnFocus = false) => {
      setOpen(false);
      if (returnFocus) containerRef.current?.querySelector('button')?.focus();
    };
    const onMouseDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const selected = selectedIds
    .map((id) => catalogue.find((addon) => addon.productId === id))
    .filter((addon): addon is HeaderAddon => Boolean(addon))
    // After the applied add-on discount (the listed price and the total both).
    .map((addon) => discountedAddon(addon, appliedDiscountFor(discountRecords, appliedDiscounts, addon)))
    // A fixed term chosen on a home Speed Booster prices the add-on at that term, charged once (as the Addons page's card does).
    .map((addon) => {
      const term = home ? addon.termOptions?.find((t) => t.months === selectedTerms?.[addon.productId]) : undefined;
      return term ? { ...addon, billingOptions: [...(addon.billingOptions ?? []).filter((o) => o.frequency !== 'one-time'), { frequency: 'one-time' as const, priceQAR: term.priceQAR }] } : addon;
    });
  const prepaid = source === 'prepaid' || source === 'recharge';
  // A home add-on with several ways to be billed opens on the first (as its card does) until the agent chooses.
  const billingOf = (addon: HeaderAddon): AddonBillingFrequency | undefined => selectedBilling[addon.productId] ?? (home ? defaultBilling(addon) : undefined);
  // Postpaid: what the first months' bills carry. Prepaid: what is paid once, today.
  const addonsMonthlyQar = selected.reduce((sum, addon) => sum + (prepaid ? addon.mrcQAR : addonChargeNowQar(addon, billingOf(addon))), 0);
  // Home: the add-ons charged once (a one-time choice or a fixed term) and the Extenders, which are not add-on records.
  const extender = home ? extenderCharge(extenders) : undefined;
  const extenderCount = extender ? extender.free + extender.chargeable : 0;
  const oneTimeQar = home
    ? selected.reduce((sum, addon) => (addonWithBillingChoice(addon, billingOf(addon)).billingFrequency === 'one-time' ? sum + addonWithBillingChoice(addon, billingOf(addon)).mrcQAR : sum), 0) + (extender?.billing === 'one-time' ? extender.totalQAR : 0)
    : 0;
  const totalQar = addonsMonthlyQar + (extender?.billing === 'monthly' ? extender.totalQAR : 0);
  const count = selected.length + (extenderCount > 0 ? 1 : 0);

  return (
    <div
      ref={containerRef}
      className={variant === 'header' ? 'relative z-[var(--z-popover)] w-80' : 'tray-fixed'}
    >
      <Button
        variant="secondary"
        size="sm"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((current) => !current)}
        className="group tray-toggle"
      >
        <span className="row min-w-0">
          <span className="icon-tile count-badge">
            {count}
          </span>
          <span className="truncate text-[length:var(--fs-body)] font-semibold">
            {count} add-ons · {formatQar(totalQar)}{prepaid ? ' one-off' : '/month'}
          </span>
        </span>
        <Icon path={CHEVRON_DOWN} className={`icon-sm transition-transform ${open ? 'rotate-180' : ''}`} />
      </Button>

      {open && (
        <section
          id={panelId}
          role="dialog"
          aria-label="Selected Add-Ons"
          data-addons-tray={variant}
          className={`tray-anchor ${variant === 'header' ? 'tray-below' : 'tray-above'} tray-panel`}
        >
          <div className="shrink-0 pad-panel">
            <h2 className="text-[length:var(--fs-h5)] font-bold">Selected Add-Ons</h2>
            <p className="mt-1 caption-muted">
              {prepaid ? 'Excludes the pack. Charged once, with the order.' : 'Excludes the base plan. Promotional prices may change.'}
            </p>
          </div>

          {count > 0 ? (
            <ul className="scroll-list-ruled">
              {selected.map((addon) => (
                <li key={addon.productId} className="row-start pad-row sm:px-5">
                  <div className="addon-line-grid">
                    {/* Clickable: goes to the add-on's category tab on the Addons page and highlights its card. */}
                    <p className="addon-name">
                      <Button
                        variant="link"
                        className="link text-left"
                        onClick={() => {
                          requestAddonFocus(addon.productId);
                          setOpen(false);
                        }}
                        aria-label={`Show ${addon.name} on the Addons page`}
                      >
                        {addon.name}
                      </Button>
                    </p>
                    <p className="addon-price">
                      <span className="block font-semibold text-fg">{priceOf(addon, billingOf(addon))}</span>
                      <span className="mt-0.5 block text-muted">{cadenceOf(addon, prepaid ? 'prepaid' : 'catalogue', billingOf(addon), selectedTerms?.[addon.productId])}</span>
                    </p>
                  </div>
                  {!addon.mandatory && (
                    <IconButton
                      icon={TRASH_ALT}
                      label={`Remove ${addon.name}`}
                      tone="danger"
                      size="sm"
                      onClick={() => onChange(selectedIds.filter((id) => id !== addon.productId))}
                    />
                  )}
                </li>
              ))}
              {/* The Wi-Fi Extenders asked for (not add-on records): the free units, and the chargeable ones at their price. Set by quantity on the Mesh tab, so they have no remove control here. */}
              {extender && extenderCount > 0 && (
                <li className="row-start pad-row sm:px-5">
                  <div className="addon-line-grid">
                    <p className="addon-name">
                      <span className="font-medium text-fg">{extenderCount} Wi-Fi {extenderCount === 1 ? 'Extender' : 'Extenders'}</span>
                      {extender.chargeable > 0 && <span className="block caption-muted">{extender.free} free, {extender.chargeable} chargeable</span>}
                    </p>
                    <p className="addon-price">
                      <span className="block font-semibold text-fg">{extender.chargeable > 0 ? formatQar(extender.totalQAR) : 'Free'}</span>
                      <span className="mt-0.5 block text-muted">{extender.chargeable > 0 ? (extender.billing === 'one-time' ? 'One-time' : 'Monthly') : 'Included'}</span>
                    </p>
                  </div>
                </li>
              )}
            </ul>
          ) : (
            <p className="tray-empty">
              No add-ons selected.
            </p>
          )}

          <div className="spread shrink-0 items-center pad-panel">
            <span className="text-[length:var(--fs-body)] font-semibold">{prepaid ? 'One-Off Add-Ons' : 'Monthly Add-Ons'}</span>
            <strong className="text-[length:var(--fs-body-lg)]">{formatQar(totalQar)}</strong>
          </div>
          {/* Home: what the add-ons charged once (a one-time choice or a fixed term) come to, beside the monthly total. */}
          {oneTimeQar > 0 && (
            <div className="spread shrink-0 items-center pad-panel">
              <span className="text-[length:var(--fs-body)] font-semibold">One-Time Charges</span>
              <strong className="text-[length:var(--fs-body-lg)]">{formatQar(oneTimeQar)}</strong>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
