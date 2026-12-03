import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// New Home Connection's Billing: after the number (Fibre) / SIM (FWA) and the Installation Address; a new account's Billing Address is the Installation Address unless a persona that may edit gives another.
globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};
let ba, steps;
before(async () => {
  await boot();
  await import('@vfq-it-stack/dxp-ui');
  ba = await load('/src/engines/billingAddress.ts');
  steps = await load('/src/modules/fixed-line-fibre/fixedActivation/fixedSteps.tsx');
});
after(close);

test('Billing follows Number Selection (Fibre) and SIM Selection then the Installation Address (FWA); Continue passes it over (it stays in the rail)', () => {
  const list = steps.fixedLineSteps();
  const keys = list.map((s) => s.key);
  assert.ok(keys.indexOf('billingAccount') > keys.indexOf('number'));
  assert.equal(keys.indexOf('billingAccount'), keys.indexOf('installationAddress') + 1, 'after the address it takes by default');
  assert.ok(keys.indexOf('fwaSim') < keys.indexOf('billingAccount'), 'FWA: after SIM Selection');
  assert.ok(keys.indexOf('billingAccount') < keys.indexOf('checkout'));
  assert.equal(list.find((s) => s.key === 'billingAccount').autoPass?.({}), true, 'passed over on the way forward; the agent can go back to it');
});

test('only Retail Sales may edit the billing address (prototype persona rule)', () => {
  assert.equal(ba.canEditBillingAddress('ROLE-01'), true);
  for (const role of ['ROLE-02', 'ROLE-03', 'ROLE-05', 'ROLE-10', 'ROLE-24', undefined]) assert.equal(ba.canEditBillingAddress(role), false, String(role));
});

test('the Billing Address is the Installation Address while "Same as Installation Address" is ticked (the default), else the address the agent gave', () => {
  const installation = { zone: '55', streetNo: '830', buildingNo: '12', aptFlatUnit: '101', floor: '1', area: 'Al Waab' };
  const given = { zone: '66', streetNo: '840', buildingNo: '24', aptFlatUnit: '4B', city: 'Doha', country: 'Qatar' };
  assert.equal(ba.billingAddressLine(installation), 'Unit 101, Floor 1, Building 12, Street 830, Zone 55, Al Waab');
  assert.equal(ba.newAccountBillingAddress(undefined, installation, given), ba.billingAddressLine(installation), 'ticked by default');
  assert.equal(ba.newAccountBillingAddress(true, installation, given), ba.billingAddressLine(installation));
  assert.equal(ba.newAccountBillingAddress(false, installation, given), 'Unit 4B, Building 24, Street 840, Zone 66, Doha, Qatar');
  assert.equal(ba.billingAddressLine(undefined), undefined);
  assert.equal(ba.billingAddressLine({ zone: ' ', streetNo: '' }), undefined, 'blank parts are left out');
});

test('the home billing options are opt-in: Postpaid and Prepaid show the address line they were given; every journey, home included, passes Billing over (it stays in the rail)', () => {
  const step = fs.readFileSync('src/capabilities/Billing/step.tsx', 'utf8');
  assert.match(step, /autoPass: \(\) => true,/);
  assert.doesNotMatch(step, /opts\.homeBillingAddress \? \{\} : \{ autoPass/);
  const persist = fs.readFileSync('src/capabilities/Billing/persistBillingAccount.ts', 'utf8');
  assert.match(persist, /fresh\.sameAsInstallation === false \? billingAddressLine\(fresh\.billingAddress\) \?\? ctx\.addressLine : ctx\.addressLine/);
  const comp = fs.readFileSync('src/components/patterns/BillingAccountStep.tsx', 'utf8');
  assert.match(comp, /const canEditAddress = !homeBillingAddress \|\| canEditBillingAddress\(personaId\)/, 'every other journey keeps Edit');
  assert.match(comp, /\{canEditAddress && <Button/);
  for (const f of ['src/modules/new-connection/postpaidSteps.tsx', 'src/modules/mobile-prepaid/screens/prepaidSteps.tsx']) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /homeBillingAddress/, f);
});

test('the checkbox is labelled and ticked by default; only an agent who may edit can untick it and type or change an address', () => {
  const view = fs.readFileSync('src/capabilities/Billing/HomeBillingAddress.tsx', 'utf8');
  assert.match(view, /Same as Installation Address/);
  assert.match(view, /const ticked = existing \? same === true : same !== false;/, 'a new customer: ticked unless unticked; an account on file: unticked unless ticked');
  assert.match(view, /disabled=\{!canEdit\}/, 'the box is fixed for an agent who may not edit');
  // New customer, box unticked: the four required parts plus the optional floor and area.
  for (const label of ['Zone', 'Street Number', 'Building Number', 'Unit Number', 'Floor \\(Optional\\)', 'Area \\(Optional\\)']) assert.match(view, new RegExp(`label="${label}"`), label);
  // Existing customer: the address on file is shown as text, and an editor changes it with the SAME fields as a new customer (no single free-text line).
  assert.doesNotMatch(view, /label="Billing Address"/);
  assert.match(view, /\{!ticked && canEdit && \(/);
  const comp = fs.readFileSync('src/components/patterns/BillingAccountStep.tsx', 'utf8');
  assert.match(comp, /canEdit=\{canEditAddress\}/, 'Retail Sales only, as canEditBillingAddress says');
});

test('a home account\'s own billing address (the box unticked) needs its zone, street, building and unit before Continue', () => {
  const sim = steps.fixedLineSteps().find((s) => s.key === 'billingAccount');
  const base = { creatingNew: true, newAccount: { profileName: 'Test - Fixed Line', billCycleDay: 1, primaryContactId: 'CUSTOMER', preferredInvoiceRecipient: 'Primary Contact', sameAsInstallation: false } };
  const values = (billingAddress) => ({ billingAccount: { ...base, newAccount: { ...base.newAccount, billingAddress } } });
  assert.equal(sim.isValid(values({ zone: '66', streetNo: '840', buildingNo: '24', aptFlatUnit: '4B' })), true);
  assert.equal(sim.isValid(values({ zone: '66', streetNo: '840', buildingNo: '24' })), false, 'no unit');
  assert.equal(sim.isValid(values(undefined)), false);
  assert.equal(sim.isValid({ billingAccount: { creatingNew: true, newAccount: { profileName: 'Test - Fixed Line', billCycleDay: 1, primaryContactId: 'CUSTOMER', preferredInvoiceRecipient: 'Primary Contact' } } }), true, 'ticked (the default): the Installation Address');
});

test('a customer with an account on file keeps its Billing Address unless the box is ticked; the Bill Type is the system\'s on a home order', async () => {
  const { persistBillingAccount } = await load('/src/capabilities/Billing/persistBillingAccount.ts');
  const run = async (newAccount) => {
    const log = [];
    await persistBillingAccount({ creatingNew: true, newAccount: { profileName: 'Home', billCycleDay: 1, ...newAccount } }, { createRecord: async (k, r) => void log.push({ k, r }), updateRecord: async () => {}, kind: 'Consumer Fixed Line', customerId: 'C1', creditLimitQar: 1000, nationality: 'Qatari', agentId: 'USR-1', addressLine: 'New Installation, Zone 55' });
    return log.find((x) => x.k === 'billing-profiles').r;
  };
  const existing = 'Villa 3, Street 12, Zone 40, Doha';
  // Untouched or unticked: the existing address stays.
  assert.equal((await run({ existingAddressLine: existing })).billingAddress, existing);
  assert.equal((await run({ existingAddressLine: existing, sameAsInstallation: false })).billingAddress, existing);
  // Ticked: the Installation Address replaces it.
  assert.equal((await run({ existingAddressLine: existing, sameAsInstallation: true })).billingAddress, 'New Installation, Zone 55');
  // No account on file: the Installation Address, as before.
  assert.equal((await run({})).billingAddress, 'New Installation, Zone 55');
  assert.equal((await run({})).billType, 'Detailed');
  // The page itself: the Bill Type is disabled on a home order, and Continue needs no typed address when the existing one is kept.
  const comp = fs.readFileSync('src/components/patterns/BillingAccountStep.tsx', 'utf8');
  assert.match(comp, /label="Bill Type"\s+disabled=\{Boolean\(homeBillingAddress\)\}\s+value=\{homeBillingAddress \? DEFAULT_BILL_TYPE/);
  const sim = steps.fixedLineSteps().find((s) => s.key === 'billingAccount');
  const kept = { billingAccount: { creatingNew: true, newAccount: { profileName: 'T', billCycleDay: 1, primaryContactId: 'CUSTOMER', preferredInvoiceRecipient: 'Primary Contact', sameAsInstallation: false, existingAddressLine: existing } } };
  assert.equal(sim.isValid(kept), true);
});

test('an existing customer who changes the Billing Address: the new account and the account on file both take it; unchanged or ticked, nothing on file is touched', async () => {
  const { persistBillingAccount } = await load('/src/capabilities/Billing/persistBillingAccount.ts');
  const run = async (newAccount) => {
    const log = [];
    await persistBillingAccount({ creatingNew: true, newAccount: { profileName: 'Home', billCycleDay: 1, ...newAccount } }, { createRecord: async (k, r) => void log.push({ op: 'create', k, r }), updateRecord: async (k, f, id, patch) => void log.push({ op: 'update', k, f, id, patch }), kind: 'Consumer Fixed Line', customerId: 'C1', creditLimitQar: 1000, nationality: 'Qatari', agentId: 'USR-1', addressLine: 'New Installation, Zone 55' });
    return { created: log.find((x) => x.op === 'create' && x.k === 'billing-profiles').r.billingAddress, updates: log.filter((x) => x.op === 'update') };
  };
  const existing = 'Villa 3, Street 12, Zone 40, Doha';
  const base = { existingAddressLine: existing, existingProfileId: 'BILL-OLD' };
  const changed = await run({ ...base, sameAsInstallation: false, billingAddress: { zone: '41', streetNo: '99', buildingNo: '9', aptFlatUnit: '2B' } });
  assert.equal(changed.created, 'Unit 2B, Building 9, Street 99, Zone 41');
  assert.deepEqual(changed.updates.map((u) => [u.k, u.f, u.id, u.patch]), [['billing-profiles', 'billingProfileId', 'BILL-OLD', { billingAddress: 'Unit 2B, Building 9, Street 99, Zone 41' }]]);
  const untouched = await run({ ...base, sameAsInstallation: false });
  assert.equal(untouched.created, existing);
  assert.deepEqual(untouched.updates, []);
  const same = await run({ ...base, sameAsInstallation: true, billingAddress: { zone: '1', streetNo: '2', buildingNo: '3', aptFlatUnit: '4' } });
  assert.equal(same.created, 'New Installation, Zone 55', 'ticked: the Installation Address, and the account on file is left alone');
  assert.deepEqual(same.updates, []);
  const blank = await run({ ...base, sameAsInstallation: false, billingAddress: { zone: ' ', streetNo: '' } });
  assert.equal(blank.created, existing, 'fields left blank keep the address on file');
  assert.deepEqual(blank.updates, []);
  // A new customer who unticks the box: the address typed becomes the new account's.
  const fresh = await run({ sameAsInstallation: false, billingAddress: { zone: '66', streetNo: '840', buildingNo: '24', aptFlatUnit: '4B' } });
  assert.equal(fresh.created, 'Unit 4B, Building 24, Street 840, Zone 66');
  assert.deepEqual(fresh.updates, []);
  // Continue: blank fields keep the address on file; once any is filled, zone, street, building and unit are all required (the same as a new customer).
  const sim = steps.fixedLineSteps().find((s) => s.key === 'billingAccount');
  const vals = (billingAddress, untouched = false) => ({ billingAccount: { creatingNew: true, newAccount: { profileName: 'T', billCycleDay: 1, primaryContactId: 'CUSTOMER', preferredInvoiceRecipient: 'Primary Contact', ...(untouched ? {} : { sameAsInstallation: false }), ...base, billingAddress } } });
  assert.equal(sim.isValid(vals(undefined)), true, 'untouched: keeps the address on file');
  assert.equal(sim.isValid(vals(undefined, true)), true, 'box never touched on an account on file');
  assert.equal(sim.isValid(vals({ zone: '41', streetNo: '99', buildingNo: '9', aptFlatUnit: '2B' })), true);
  assert.equal(sim.isValid(vals({ zone: '41', streetNo: '99' })), false, 'part-filled: all four required');
  assert.equal(sim.isValid(vals({ zone: '41', streetNo: '99' }, true)), false, 'part-filled with the box untouched');
});
