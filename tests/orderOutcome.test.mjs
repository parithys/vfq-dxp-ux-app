import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { boot, load, close } from './harness.mjs';

// An approval fulfils the order's lines and a rejection releases what it held; the same outcome code serves the direct path.
let outcome;
before(async () => {
  await boot();
  outcome = await load('/src/engines/orderOutcome.ts');
});
after(close);

/** An in-memory store with the same read / update / create shape the API layer gives the outcome. */
function fakeStore(seed) {
  const db = Object.fromEntries(Object.entries(seed).map(([k, v]) => [k, v.map((r) => ({ ...r }))]));
  return {
    db,
    ops: {
      list: async (kind) => (db[kind] ??= []).map((r) => ({ ...r })),
      update: async (kind, field, id, patch) => {
        const row = (db[kind] ??= []).find((r) => r[field] === id);
        if (row) Object.assign(row, patch);
      },
      create: async (kind, record) => void (db[kind] ??= []).push({ ...record }),
    },
  };
}

const base = () => ({
  'billing-profiles': [{ billingProfileId: 'BILL-1', accountId: 'ACC-1' }],
  products: [{ productId: 'PROD-1', name: 'Postpaid Plan 100', mrcQAR: 100 }],
  numbers: [{ msisdn: '+97433000001', status: 'AVAILABLE' }],
  sims: [{ simSerial: 'SIM-1', stockStatus: 'Available' }],
  'installed-assets': [],
  'multi-sim-lines': [{ id: 'MSIM-1', status: 'Submitted for Approval' }],
});

const postpaid = { orderId: 'ORD-1', orderType: 'New Postpaid Activation', billingProfileId: 'BILL-1', msisdn: '+97433000001', productId: 'PROD-1', monthlyRecurringQAR: 120, simSerial: 'SIM-1', simType: 'Physical', multiSimLineIds: ['MSIM-1'] };

test('approving a held postpaid order writes its connection on the customer\'s account, assigns the number and SIM, activates the Multi-SIM line - once', async () => {
  const { db, ops } = fakeStore(base());
  await outcome.fulfilOrder(postpaid, ops);
  assert.equal(db['installed-assets'].length, 1);
  const asset = db['installed-assets'][0];
  assert.equal(asset.accountId, 'ACC-1');
  assert.equal(asset.status, 'Active');
  assert.equal(asset.productServiceName, 'Postpaid Plan 100');
  assert.equal(asset.price, 120);
  assert.equal(asset.orderNumber, 'ORD-1');
  assert.equal(db.numbers[0].status, 'Assigned');
  assert.equal(db.sims[0].stockStatus, 'Issued');
  assert.equal(db['multi-sim-lines'][0].status, 'Active');
  await outcome.fulfilOrder(postpaid, ops);
  assert.equal(db['installed-assets'].length, 1, 'running it again writes no second connection');
});

test('an order with no resolvable account writes no connection (unknown stays unknown)', async () => {
  const { db, ops } = fakeStore({ ...base(), 'billing-profiles': [] });
  await outcome.fulfilOrder(postpaid, ops);
  assert.equal(db['installed-assets'].length, 0);
});

test('rejecting a held postpaid order releases its Multi-SIM lines', async () => {
  const { db, ops } = fakeStore(base());
  await outcome.releaseOrder(postpaid, ops, 'Documents invalid');
  assert.equal(db['multi-sim-lines'][0].status, 'Rejected');
  assert.equal(db['installed-assets'].length, 0);
});

const prepaid = { orderId: 'ORD-2', orderType: 'New Prepaid Activation', accountId: 'ACC-2', customerId: 'CUST-2', lines: [{ msisdn: '+97433000001', productId: 'PROD-1', starterPackChargeQAR: 50, simSerial: 'SIM-1', simKind: 'Physical SIM' }] };

test('approving a held prepaid order activates each line with its balance; rejecting it returns the SIMs to stock', async () => {
  const a = fakeStore(base());
  await outcome.fulfilOrder(prepaid, a.ops);
  assert.equal(a.db['installed-assets'].length, 1);
  assert.equal(a.db['installed-assets'][0].price, 50);
  assert.equal(a.db['in-platform-balances'].length, 1);
  assert.equal(a.db.sims[0].stockStatus, 'Issued');
  const b = fakeStore({ ...base(), sims: [{ simSerial: 'SIM-1', stockStatus: 'Issued' }] });
  await outcome.releaseOrder(prepaid, b.ops, 'Rejected');
  assert.equal(b.db.sims[0].stockStatus, 'Available');
});

const heldMnp = () => ({
  'mnp-portin-orders': [{ id: 'MNP-1', orderId: 'ORD-3', portInNumber: '97466001102', orderStatus: 'Submitted', portStatus: 'Submitted', trackingStatus: 'In Progress', simSerial: 'SIM-1', simStatus: 'Reserved', simPreviousStockStatus: 'Available', notifications: [], history: [{ status: 'Submitted', at: 'x' }] }],
  sims: [{ simSerial: 'SIM-1', stockStatus: 'Reserved' }],
});
const mnp = { orderId: 'ORD-3', orderType: 'MNP Postpaid Port-In' };

test('approving a held MNP order sends the port request to NPAS (the order is not Complete yet)', async () => {
  const { db, ops } = fakeStore(heldMnp());
  const result = await outcome.fulfilOrder(mnp, ops);
  assert.equal(result.nextStatus, 'Pending NPAS Approval');
  const r = db['mnp-portin-orders'][0];
  assert.equal(r.orderStatus, 'Pending NPAS Approval');
  assert.equal(r.portStatus, 'Pending Approval');
  assert.ok(r.npasReference && r.npasDeadline);
  assert.equal(r.history.at(-1).status, 'Pending NPAS Approval');
  assert.equal(db.sims[0].stockStatus, 'Reserved', 'the SIM stays reserved while NPAS answers');
  const again = await outcome.fulfilOrder(mnp, ops);
  assert.equal(again.nextStatus, undefined, 'a request already with NPAS is not sent twice');
});

test('rejecting a held MNP order cancels the port request and returns the reserved SIM to stock', async () => {
  const { db, ops } = fakeStore(heldMnp());
  await outcome.releaseOrder(mnp, ops, 'Not approved');
  const r = db['mnp-portin-orders'][0];
  assert.equal(r.orderStatus, 'Cancelled');
  assert.equal(r.trackingStatus, 'Cancelled');
  assert.equal(db.sims[0].stockStatus, 'Available');
});

test('an instant fixed-line order writes its connection; an installation order does not until the engineer completes it; rejecting cancels the appointment', async () => {
  const seed = { ...base(), appointments: [{ appointmentId: 'APT-1', orderId: 'ORD-4', status: 'pending' }] };
  const instant = { orderId: 'ORD-4', orderType: 'New Fixed Line Activation', billingProfileId: 'BILL-1', productId: 'PROD-1', activationMode: 'instant', monthlyRecurringQAR: 200, kid: 'KID-1' };
  const a = fakeStore(seed);
  await outcome.fulfilOrder(instant, a.ops);
  assert.equal(a.db['installed-assets'].length, 1);
  assert.equal(a.db['installed-assets'][0].kid, 'KID-1');
  const b = fakeStore(seed);
  await outcome.fulfilOrder({ ...instant, activationMode: 'field' }, b.ops);
  assert.equal(b.db['installed-assets'].length, 0);
  await outcome.releaseOrder({ ...instant, activationMode: 'field' }, b.ops, 'Rejected');
  assert.equal(b.db.appointments[0].status, 'cancelled');
});

test('the approval screen runs the outcome on approve and on reject', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/modules/order-management/OrderApprovalDetail.tsx', 'utf8');
  assert.match(src, /const fulfilled = await fulfilOrder\(/);
  assert.match(src, /const released = await releaseOrder\(/);
});

test('cancelling an in-flight home order marks it Cancelled with the reason and releases its installation appointment', async () => {
  const { db, ops } = fakeStore({ orders: [{ orderId: 'ORD-9', status: 'Submitted for Approval', assignedApproverId: 'USR-2' }], appointments: [{ appointmentId: 'APT-1', orderId: 'ORD-9', status: 'pending' }, { appointmentId: 'APT-2', orderId: 'ORD-OTHER', status: 'pending' }] });
  const notes = await outcome.cancelInFlightOrder({ orderId: 'ORD-9', orderType: 'New Home Connection - Fibre' }, ops, 'Customer changed their mind', 'USR-1101');
  assert.equal(db.orders[0].status, 'Cancelled');
  assert.equal(db.orders[0].cancelReason, 'Customer changed their mind');
  assert.equal(db.orders[0].cancelledBy, 'USR-1101');
  assert.equal(db.orders[0].assignedApproverId, null, 'it leaves the approver\'s queue');
  assert.equal(db.appointments[0].status, 'cancelled');
  assert.equal(db.appointments[1].status, 'pending', 'another order\'s appointment is untouched');
  assert.match(notes.join(' '), /APT-1/);
});
