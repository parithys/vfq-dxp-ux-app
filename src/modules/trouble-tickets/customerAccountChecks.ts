// What a guided action's Check, and a system check's link, show in the Customer Account drawer: only the part of Customer 360 the step is about - a view (a tab's relevant section) or
// the exact fields (by the Customer 360 field catalogue's topic and name). A step nobody has mapped shows nothing from the account: it says so, rather than dumping the whole
// Account Information.

export type AccountCheckView = 'line-items' | 'billing-profile' | 'contacts' | 'fields' | 'none';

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

const BARRING = 'Any Barring Flags';
const STATUS = 'MSISDN Status (Active, Suspended, Barred)';

/** Guided actions, by their text. */
const ACTION_TARGETS: [string, AccountCheckTarget][] = [
  ['Query MSISDN and identify promotional line item', { view: 'line-items' }],
  ['Check billing profile on order page', { view: 'billing-profile' }],
  ['Align billing profiles for all line items (mock only)', { view: 'billing-profile' }],
  ['Validate update outcome', { view: 'billing-profile' }],
  ['Obtain alternate contact before disruptive steps', { view: 'contacts' }],
  ['Compare current and requested notification MSISDN', fields('Contact Information', 'Notification MSISDN')],
  ['If incorrect, update and save notification MSISDN (mock only)', fields('Contact Information', 'Notification MSISDN')],
  ['If no voice calls, check open/failed activation orders; raise failed-order ticket when applicable', fields('Account Information', 'Last 5 Orders')],
];

/** System checks, by their text. A check about the network itself (an outage) has no customer information to show. */
const SYSTEM_CHECK_TARGETS: [string, AccountCheckTarget][] = [
  ['Check current notification number', fields('Contact Information', 'Notification MSISDN')],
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
