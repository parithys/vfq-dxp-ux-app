// What a guided action's Check shows in the Customer Account card. Each view is a Customer 360 tab (or part of one); an action nobody has mapped to a narrower view shows the
// customer's Account Information.

export type AccountCheckView = 'account' | 'line-items' | 'billing-profile' | 'contacts';

/** The actions whose Check shows only the customer's lines and the plan, discount and add-ons of the selected one (Customer 360's Products & Services). */
const LINE_ITEM_ACTIONS = ['Query MSISDN and identify promotional line item'];

/** The actions whose Check shows the billing profile each line item is on, and the billing profile itself (Customer 360's Billing Account), to see whether an update took. */
const BILLING_PROFILE_ACTIONS = ['Validate update outcome'];

/** The actions whose Check shows how the customer can be reached and who else can be (Customer 360's Contact & Identity: contact information and contact hierarchy). */
const CONTACT_ACTIONS = ['Obtain alternate contact before disruptive steps'];

const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function accountCheckViewFor(actionText: string): AccountCheckView {
  const t = norm(actionText);
  if (LINE_ITEM_ACTIONS.some((a) => norm(a) === t)) return 'line-items';
  if (BILLING_PROFILE_ACTIONS.some((a) => norm(a) === t)) return 'billing-profile';
  return CONTACT_ACTIONS.some((a) => norm(a) === t) ? 'contacts' : 'account';
}
