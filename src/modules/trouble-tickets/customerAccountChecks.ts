// What a guided action's Check, and a system check's link, show in the Customer Account drawer: only the part of Customer 360 the step is about - a view (a tab's relevant section) or
// the exact fields (by the Customer 360 field catalogue's topic and name). A step nobody has mapped shows nothing from the account: it says so, rather than dumping the whole
// Account Information.

export type AccountCheckView = 'line-items' | 'billing-profile' | 'contacts' | 'contact-information' | 'fields' | 'none';

/** Fields of one Customer 360 topic, named as customer360-fields.json names them. */
export interface FieldTarget {
  topic: string;
  details: string[];
}

export interface AccountCheckTarget {
  view: AccountCheckView;
  fields?: FieldTarget[];
}

const NONE: AccountCheckTarget = { view: 'none' };
const fields = (topic: string, ...details: string[]): AccountCheckTarget => ({ view: 'fields', fields: [{ topic, details }] });

const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const NOTIFICATION: AccountCheckTarget = { view: 'contact-information' };
const BARRING = 'Any Barring Flags';
const STATUS = 'MSISDN Status (Active, Suspended, Barred)';

const ORDERS = fields('Account Information', 'Last 5 Orders');

/** What a usage check shows: the recent usages and recharge on the line, and what is unbilled and last paid on the account. */
const USAGE: AccountCheckTarget = {
  view: 'fields',
  fields: [
    { topic: 'Assets', details: ['10 Recent Usages (Data, Calls, Text, OOB)', 'Last Recharge Amount', 'Last Recharge Type'] },
    { topic: 'Billing & Payments', details: ['Unbilled Usage', 'Last Payment & Channel'] },
  ],
};

/** Guided actions, by the workbook's text (Troubleshooting Steps). */
const ACTION_TARGETS: [string, AccountCheckTarget][] = [
  ['Query MSISDN.', { view: 'line-items' }],
  ['Highlight Promotional Line Item then click Modify.', { view: 'line-items' }],
  ['On the order page, make sure that the correct billing profile is attached in the account.', { view: 'billing-profile' }],
  ['Update the billing profiles link to each of the line items and make sure they have the same billing profile name.', { view: 'billing-profile' }],
  ['Ask the customer for an alternate contact number and call them on it, as some steps disconnect the call.', { view: 'contacts' }],
  ['If the current notification MSISDN is incorrect, update it with the correct MSISDN and save it on Siebel.', NOTIFICATION],
  ['If there is a failed order, raise a TT for it.', ORDERS],
];

/** System checks, by the workbook's text. A check about the network itself (an outage) has no customer information to show. */
const SYSTEM_CHECK_TARGETS: [string, AccountCheckTarget][] = [
  ["Check customer's current notification number.", NOTIFICATION],
  ['Check the type of billing profile.', { view: 'billing-profile' }],
  ['Check the current billing profile which is attached.', { view: 'billing-profile' }],
  ['Check for any barring in network view.', fields('Assets', BARRING)],
  ['Check the Network View for any barring; if found, check the public notes and activities about it.', fields('Assets', BARRING)],
  ['Check for barring in the assets (Admin Bar, Collection/OG Bar or Suspension).', fields('Assets', BARRING, STATUS)],
  ['Check if the number is active in the system.', fields('Assets', STATUS)],
  ['Check the SIM State on SurePay View for Barred PREACTIVE or CEDBPREACTIVE.', fields('Assets', STATUS)],
  ['Check if the customer has enough balance to use data, and whether the recharge includes data credits.', fields('Assets', 'Current Balance (Data,Voice, Text, Primary Balance)')],
  ['If voice calls are not working either, check that the account is completely activated and whether there are open or failed orders.', ORDERS],
  ['Check usage (unbilled usage), then cross-check RTB to verify whether the recharge credits reflect.', USAGE],
  ['Cross-check Airtime Usage, as the customer might have consumed the credits.', USAGE],
  ['On Airtime Usage, check the usages in the disputed time period, then compare the charged amount and "post event balance".', USAGE],
  ['Check Airtime Usage and "Usages" (recharges and payments).', USAGE],
  ['Check Airtime Usage and "Usages".', USAGE],
  ['Check for any outage (planned or unplanned).', NONE],
];

const find = (table: [string, AccountCheckTarget][], text: string): AccountCheckTarget => {
  const t = norm(text);
  return table.find(([k]) => norm(k) === t)?.[1] ?? NONE;
};

export const accountCheckTargetFor = (actionText: string): AccountCheckTarget => find(ACTION_TARGETS, actionText);
export const systemCheckTargetFor = (checkText: string): AccountCheckTarget => find(SYSTEM_CHECK_TARGETS, checkText);

/** Every field any step is mapped to, for the test that each one exists in the Customer 360 field catalogue. */
export const mappedFieldTargets = (): FieldTarget[] => [...ACTION_TARGETS, ...SYSTEM_CHECK_TARGETS].flatMap(([, t]) => t.fields ?? []);

/** The step texts mapped above, for the test that each one is still in the guide catalogue. */
export const mappedStepTexts = (): { actions: string[]; checks: string[] } => ({ actions: ACTION_TARGETS.map(([k]) => k), checks: SYSTEM_CHECK_TARGETS.map(([k]) => k) });
