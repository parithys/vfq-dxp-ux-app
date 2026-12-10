import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// The Order Details page shows what a Home order captured across the journey: each step's facts are saved on the order (or on the record it points to) and then shown, and a row with no value is left out.
const read = (f) => fs.readFileSync(f, 'utf8');

test('the Home journey saves the identity, payment and HRN facts the page shows', () => {
  const submit = read('src/modules/fixed-line-fibre/fixedActivation/submitFixedActivationOrder.ts');
  for (const key of ['customerIdType', 'customerIdExpiry', 'customerDob', 'customerGender', 'customerMobile', 'customerPreferredLanguage', 'paymentMethod', 'paymentReference', 'hrnAdvanceQAR', 'customerSalutation', 'customerWorkEmail', 'activationMode', 'devices', 'serviceType']) {
    assert.match(submit, new RegExp(`\\b${key}\\b`), key);
  }
});

test('the Order Details page gathers each step into its cards: identity with the customer, the service with the plan, the appointment with the installation, billing with the charges', () => {
  const page = read('src/modules/order-management/OrderApprovalDetail.tsx');
  for (const call of ['homeIdentityRows(raw)', 'homeServiceRows(raw', 'useHomeAppointmentRows(raw)', 'useHomeBillingRows(raw)']) assert.ok(page.includes(call), call);
  for (const [title, rows] of [['Customer', '{identityRows}'], ['Plan & Service', '{serviceRows}'], ['Installation', '{appointmentRows}']]) {
    const card = page.slice(page.indexOf(`<DetailSection title="${title}">`));
    assert.ok(card.slice(0, card.indexOf('</DetailSection>')).includes(rows), `${title} holds ${rows}`);
  }
  assert.match(page, /Billing & Charges/);
  assert.match(page, /label="Payment"/);
  assert.match(page, /label="HRN Advance"/);
  for (const gone of ['Customer Standing', 'Status & Fulfilment', 'Plan & Connection', '"Charges"']) assert.ok(!page.includes(`title="${gone.replace(/"/g, '')}"`) && !page.includes(`>${gone.replace(/"/g, '')}</h3>`), `${gone} is merged into another card`);
  const parts = read('src/modules/order-management/HomeOrderCapture.tsx');
  for (const label of ['Salutation', 'ID Expiry Date', 'Date of Birth', 'IPTV', 'Wi-Fi Extenders', 'Scanned Devices', 'Indoor Unit', 'SIM ICCID', 'Replaces Existing Connection', 'Technician Collects', 'Bill Cycle', 'Credit Limit', 'VAT Registration']) assert.ok(parts.includes(`label="${label}"`), label);
});

test('the Passport visa stays off the order page (the BRSD shows it in Customer 360 only), and the hidden National Address is not shown', () => {
  const parts = read('src/modules/order-management/HomeOrderCapture.tsx');
  assert.doesNotMatch(parts, /label="Passport Visa"/);
  assert.doesNotMatch(parts, /nationalAddress/);
});

test('every section renders nothing for a fact the order does not carry, and belongs to Home orders only', () => {
  const parts = read('src/modules/order-management/HomeOrderCapture.tsx');
  assert.equal((parts.match(/!isHomeOrder\(/g) ?? []).length >= 4, true);
  assert.match(read('src/modules/order-management/OrderDetailParts.tsx'), /if \(!hasValue\(value\)\) return null;/);
});

test('an order never lists no documents: its own scans and CAF win, else the customer\'s identity document on file; every seeded Home order carries its ID scans and CAF', () => {
  const page = read('src/modules/order-management/OrderApprovalDetail.tsx');
  assert.match(page, /const shownAttachments = useOrderAttachments\(order\);/);
  assert.match(page, /<AttachmentsPanel attachments=\{shownAttachments\}/);
  assert.match(page, /attachments=\{shownAttachments\}/, 'the Compare view uses the same list');
  const helper = read('src/modules/order-management/customerIdAttachments.ts');
  assert.match(helper, /return recorded \? \(order\?\.attachments \?\? \[\]\) : fallback;/, 'recorded documents win over the identity record');
  const orders = JSON.parse(read('public/mock-data/orders.json'));
  for (const id of ['ORD-90090', 'ORD-90003', 'ORD-90004', 'ORD-90013', 'ORD-90014']) {
    const a = orders.find((o) => o.orderId === id).attachments ?? [];
    assert.ok(a.some((x) => /- Front$/.test(x.label)) && a.some((x) => /- Back$/.test(x.label)) && a.some((x) => x.label === 'Signed CAF'), `${id} carries its ID front, ID back and CAF`);
  }
});

test('for demos the data always holds Home orders waiting for approval (more than one, so deciding one leaves another), each with ID scans, CAF and tasks', () => {
  const orders = JSON.parse(read('public/mock-data/orders.json'));
  const tasks = JSON.parse(read('public/mock-data/order-tasks.json'));
  const waiting = orders.filter((o) => /Home Connection|FWA 5G/.test(o.orderType) && o.status === 'Submitted for Approval');
  assert.ok(waiting.length >= 3, `Home orders waiting for approval: ${waiting.map((o) => o.orderId).join(', ')}`);
  for (const o of waiting) {
    assert.ok((o.attachments ?? []).length >= 3, `${o.orderId} has its documents`);
    assert.ok(tasks.some((t) => t.orderId === o.orderId), `${o.orderId} has tasks`);
  }
});
