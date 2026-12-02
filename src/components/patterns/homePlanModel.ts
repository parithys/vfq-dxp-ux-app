/** The plans a home product sells: the 5G Home (FWA) plans for FWA and 5G Home, the fixed-line (fibre) plans for the rest. */
export const planTypeOfHomeProduct = (homeProduct: unknown) => (homeProduct === 'fwa' || homeProduct === '5g-home' ? 'FWA 5G Home Plan' : 'Fixed Line Plan');

/** Where a home plan was chosen from: an Offers-tab plan is pre-bundled (it takes no add-ons), a Standard Plan takes optional ones. */
export const homePlanSourceOf = (plan: { offer?: boolean } | undefined): 'OFFER' | 'PLAN' | undefined => (plan ? (plan.offer ? 'OFFER' : 'PLAN') : undefined);

/**
 * The bundle a fixed-line (fibre) home plan sells: Dual Play (Internet + Fixed Voice) or Triple Play (Internet + Fixed Voice + IPTV, the plan carries IPTV). A 5G Home (FWA) plan is neither:
 * it has no fixed voice or IPTV, so it is undefined and is listed as it always was.
 */
export type HomePlay = 'double' | 'triple';
export const homePlayOf = (plan: { type?: string; iptvIncluded?: boolean } | undefined): HomePlay | undefined =>
  plan?.type === 'Fixed Line Plan' ? (plan.iptvIncluded ? 'triple' : 'double') : undefined;
export const HOME_PLAY_ROW: Record<HomePlay, string> = { double: 'Dual Play: Internet + Fixed Voice', triple: 'Triple Play: Internet + Fixed Voice + IPTV' };

/**
 * Dual Play or Triple Play for ANY home plan - fibre or 5G Home (FWA): Triple Play carries IPTV (`iptvIncluded`), Dual Play does not. `homePlayOf` above is the fibre plan page's: it leaves a 5G Home plan
 * out (its Standard Plans are 5G Indoor / Outdoor cards, not Dual / Triple Play). This one answers what bundle a plan IS, for what an order includes and what it may be switched to.
 */
export const homeBundleOf = (plan: { type?: string; iptvIncluded?: boolean } | undefined): HomePlay | undefined =>
  plan?.type === 'Fixed Line Plan' || plan?.type === 'FWA 5G Home Plan' ? (plan.iptvIncluded ? 'triple' : 'double') : undefined;
