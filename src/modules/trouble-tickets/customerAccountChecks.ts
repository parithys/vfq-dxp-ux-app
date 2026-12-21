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

/** What a usage check shows: the recent usages and recharge on the line, and what is unbilled and last paid on the account. */
const USAGE: AccountCheckTarget = {
  view: 'fields',
  fields: [
    { topic: 'Assets', details: ['10 Recent Usages (Data, Calls, Text, OOB)', 'Last Recharge Amount', 'Last Recharge Type'] },
    { topic: 'Billing & Payments', details: ['Unbilled Usage', 'Last Payment & Channel'] },
  ],
};

/** Guided actions, by their text. */
const ACTION_TARGETS: [string, AccountCheckTarget][] = [
  ['Query MSISDN and identify promotional line item', { view: 'line-items' }],
  ['Check billing profile on order page', { view: 'billing-profile' }],
  ['Align billing profiles for all line items (mock only)', { view: 'billing-profile' }],
  ['Validate update outcome', { view: 'billing-profile' }],
  ['Obtain alternate contact before disruptive steps', { view: 'contacts' }],
  ['Compare current and requested notification MSISDN', NOTIFICATION],
  ['If incorrect, update and save notification MSISDN (mock only)', NOTIFICATION],
  ["Check Usage (unbilled usage) then cross-check Real time balance to verify if credits of the recharge reflects. (Cross check with airtime usage as customer might have consumed the credits).", USAGE],
  ["Check \"airtime usage\" & \"usages\"", USAGE],
  ["On airtime usage, check the usages on the disputed time period then compare the charged amount and \"post event balance\".", USAGE],
  ["Check \"airtime usage\" & \"usages\" .", USAGE],
  ["Check unbilled usages and verify if the recharge reflects or not ( check if advanced credit was taken before)", USAGE],
  ["Verify any usages right after the recharge.", USAGE],
  ["Check \"airtime usage\" & \"usages\" (recharges & payments).", USAGE],
  ["Check \"airtime usages\" to confirm customer's dispute. If credits are missing, please follow Lost Balance/Missing Credit TT guide.", USAGE],
  ["Check unbilled usages and verify if the credit transfer is reflected.", USAGE],
  ["Cross-check airtime usages to verify if customer has used the bundle already.", USAGE],
  ["Check unbilled usages and verify if the recharge reflects or not.", USAGE],
  ["Check \"airtime usages\" to check customer's dispute following the correct order of consumption.", USAGE],
  ['If no voice calls, check open/failed activation orders; raise failed-order ticket when applicable', fields('Account Information', 'Last 5 Orders')],
];

/** System checks, by their text. A check about the network itself (an outage) has no customer information to show. */
const SYSTEM_CHECK_TARGETS: [string, AccountCheckTarget][] = [
  ['Check current notification number', NOTIFICATION],
  ['Check the type of billing profile', { view: 'billing-profile' }],
  ['Check the current billing profile which is attached', { view: 'billing-profile' }],
  ['Check network view for barring', fields('Assets', BARRING)],
  ['Check network view barring', fields('Assets', BARRING)],
  ['Check asset barring/suspension', fields('Assets', BARRING, STATUS)],
  ['Check account activation', fields('Assets', STATUS)],
  ['Check SIM state in Surepay', fields('Assets', STATUS)],
  ['Check sufficient data balance', fields('Assets', 'Current Balance (Data,Voice, Text, Primary Balance)')],
  ['Check planned/unplanned outage', NONE],
];

const find = (table: [string, AccountCheckTarget][], text: string): AccountCheckTarget => {
  const t = norm(text);
  return table.find(([k]) => norm(k) === t)?.[1] ?? NONE;
};

export const accountCheckTargetFor = (actionText: string): AccountCheckTarget => find(ACTION_TARGETS, actionText);
export const systemCheckTargetFor = (checkText: string): AccountCheckTarget => find(SYSTEM_CHECK_TARGETS, checkText);

/** Every field any step is mapped to, for the test that each one exists in the Customer 360 field catalogue. */
export const mappedFieldTargets = (): FieldTarget[] => [...ACTION_TARGETS, ...SYSTEM_CHECK_TARGETS].flatMap(([, t]) => t.fields ?? []);
