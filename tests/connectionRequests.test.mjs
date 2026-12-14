import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// The customer's home connection requests (Customer 360) and the rule for which can be rescheduled.
let mod;
before(async () => {
  await boot();
  mod = await load('/src/engines/connectionRequests.ts');
});
after(close);

const orders = JSON.parse(fs.readFileSync('public/mock-data/orders.json', 'utf8'));
const seededAppointments = JSON.parse(fs.readFileSync('public/mock-data/appointments.json', 'utf8'));

test('a home order still on its way is a connection request; a mobile order or a completed one is not', () => {
  assert.equal(mod.isHomeConnectionOrder('New Home Connection - Fibre'), true);
  assert.equal(mod.isHomeConnectionOrder('New Fixed Line Activation'), true);
  assert.equal(mod.isHomeConnectionOrder('New FWA Postpaid Outdoor Order'), true);
  for (const t of ['New Postpaid Activation', 'New Prepaid Activation', 'MNP Postpaid Port-In', 'Plan Change', 'Add-On', undefined]) assert.equal(mod.isHomeConnectionOrder(t), false, String(t));
  const mix = [
    { orderId: 'A', orderType: 'New Home Connection - Fibre', status: 'Submitted for Approval' },
    { orderId: 'B', orderType: 'New Fixed Line Activation', status: 'Complete' },
    { orderId: 'C', orderType: 'New Postpaid Activation', status: 'Submitted for Approval' },
    { orderId: 'D', orderType: 'New Fixed Line Activation', status: 'Complete' },
  ];
  const appts = [
    { appointmentId: 'P1', orderId: 'D', status: 'pending', appointmentDate: '2026-12-10' },
    { appointmentId: 'P2', orderId: 'B', status: 'Completed', appointmentDate: '2026-11-01' },
  ];
  assert.deepEqual(mod.connectionRequestsOf(mix, appts).map((r) => r.order.orderId).sort(), ['A', 'D'], 'in flight, or a pending installation ahead; a completed install is not a request');
  assert.equal(mod.connectionRequestsOf(mix, appts).find((r) => r.order.orderId === 'D').appointment.appointmentId, 'P1');
});

test('the seeded Fibre order of CUST-1003 (ORD-90090) is a request, with the installation appointment booked at order time (APT-5504)', () => {
  const mine = orders.filter((o) => o.customerId === 'CUST-1003');
  const requests = mod.connectionRequestsOf(mine, seededAppointments);
  assert.ok(requests.some((r) => r.order.orderId === 'ORD-90090'));
  assert.equal(requests.find((r) => r.order.orderId === 'ORD-90090').appointment?.appointmentId, 'APT-5504');
});

test('the earliest open appointment of an order is the one shown; completed and cancelled are not open', () => {
  const o = [{ orderId: 'X', orderType: 'New Fixed Line Activation', status: 'Open' }];
  const a = [
    { appointmentId: '1', orderId: 'X', status: 'cancelled', appointmentDate: '2026-12-01' },
    { appointmentId: '2', orderId: 'X', status: 'pending', appointmentDate: '2026-12-20' },
    { appointmentId: '3', orderId: 'X', status: 'pending', appointmentDate: '2026-12-12' },
  ];
  assert.equal(mod.connectionRequestsOf(o, a)[0].appointment.appointmentId, '3');
});

const personasRaw = JSON.parse(fs.readFileSync('public/config/personas.json', 'utf8'));
const products = JSON.parse(fs.readFileSync('public/mock-data/products.json', 'utf8'));
const level = (r, key) => r.features.find((f) => f.key === key)?.level ?? null;
const LV = ['View', 'Create', 'Edit', 'Approve', 'Full'];
const atLeast = (r, key, min) => level(r, key) !== null && LV.indexOf(level(r, key)) >= LV.indexOf(min);

const fibre = (extra = {}) => ({ order: { orderId: 'H1', orderType: 'New Home Connection - Fibre', status: 'Submitted for Approval', productId: 'PROD-201', ...extra }, appointment: undefined });

test('network provisioning has not started until the order is in progress or its installation day has come; once installed there is nothing left to do', () => {
  assert.equal(mod.provisioningStageOf(fibre(), '2026-12-02'), 'Not Started');
  assert.equal(mod.provisioningStageOf({ ...fibre(), appointment: { appointmentId: 'A', appointmentDate: '2026-12-09', status: 'pending' } }, '2026-12-02'), 'Not Started');
  assert.equal(mod.provisioningStageOf({ ...fibre(), appointment: { appointmentId: 'A', appointmentDate: '2026-12-02', status: 'pending' } }, '2026-12-02'), 'In Progress', 'the installation day has come');
  assert.equal(mod.provisioningStageOf(fibre({ status: 'In Progress' }), '2026-12-02'), 'In Progress');
  assert.equal(mod.provisioningStageOf(fibre({ provisioningStatus: 'In Progress' }), '2026-12-02'), 'In Progress', 'the order may state it');
  assert.equal(mod.provisioningStageOf(fibre({ status: 'Complete' }), '2026-12-02'), 'Completed', 'complete with nothing left to install');
});

test('reschedule and cancel stay open until installed; changing the plan only while provisioning has not started - for every role', () => {
  const notStarted = fibre();
  const underway = fibre({ status: 'In Progress' });
  const installed = fibre({ status: 'Complete' });
  for (const r of personasRaw) {
    const works = atLeast(r, 'fixedline.new-fixed-line-wizard', 'Create') || atLeast(r, 'fwa.new-fwa-wizard', 'Create');
    const a = mod.homeOrderActionsFor(notStarted, r.id, '2026-12-02');
    assert.equal(a.modifyPlan, works, `${r.name} modify`);
    assert.equal(a.reschedule, works || atLeast(r, 'fwa.appointment-booking', 'Create'), `${r.name} reschedule`);
    assert.equal(a.cancel, works || atLeast(r, 'fwa.appointment-booking', 'Edit'), `${r.name} cancel`);
    const b = mod.homeOrderActionsFor(underway, r.id, '2026-12-02');
    assert.equal(b.modifyPlan, false, `${r.name}: no plan change once provisioning has started`);
    assert.equal(b.cancel, a.cancel, `${r.name}: cancel still open before installation is completed`);
    const c = mod.homeOrderActionsFor(installed, r.id, '2026-12-02');
    assert.deepEqual([c.reschedule, c.cancel, c.modifyPlan], [false, false, false], `${r.name}: nothing once installed`);
  }
  assert.equal(mod.homeOrderActionsFor(fibre({ status: 'Cancelled' }), 'ROLE-01', '2026-12-02').cancel, false, 'a cancelled order is not cancelled again');
  assert.equal(mod.homeOrderActionsFor({ order: { orderId: 'M', orderType: 'New Postpaid Activation', status: 'Submitted for Approval' } }, 'ROLE-01').cancel, false, 'a mobile order is not a home order');
});

test('a plan changes only within its category: Dual Play to a different Dual Play plan, Triple Play to a different Triple Play plan, of the same kind of plan', () => {
  const byId = (id) => products.find((p) => p.productId === id);
  const dual = mod.planChangeOptions(byId('PROD-421'), products);
  assert.ok(dual.length > 0 && dual.every((p) => !p.iptvIncluded && p.type === 'Fixed Line Plan' && p.productId !== 'PROD-421'));
  const triple = mod.planChangeOptions(byId('PROD-422'), products);
  assert.ok(triple.length > 0 && triple.every((p) => p.iptvIncluded && p.type === 'Fixed Line Plan' && p.productId !== 'PROD-422'));
  assert.equal(dual.some((p) => p.iptvIncluded) || triple.some((p) => !p.iptvIncluded), false, 'never across categories');
  // 5G Home: the same category AND the same FWA type (an Indoor order stays on Indoor plans here)
  const fwa = mod.planChangeOptions(byId('PROD-451'), products);
  assert.ok(fwa.length > 0 && fwa.every((p) => p.type === 'FWA 5G Home Plan' && p.fwaType === 'indoor' && !p.iptvIncluded));
  const fwaTv = mod.planChangeOptions(byId('PROD-461'), products);
  assert.ok(fwaTv.length > 0 && fwaTv.every((p) => p.type === 'FWA 5G Home Plan' && p.fwaType === 'indoor' && p.iptvIncluded));
  assert.deepEqual(mod.planChangeOptions(undefined, products), []);
  assert.deepEqual(mod.planChangeOptions({ productId: 'X', name: 'Postpaid', type: 'Postpaid Plan' }, products), [], 'not a home plan');
  for (const list of [dual, triple, fwa, fwaTv]) assert.deepEqual(list.map((p) => p.mrcQAR), [...list.map((p) => p.mrcQAR)].sort((a, b) => a - b), 'cheapest first');
});

test('a plan change writes the new plan and rental, drops the old plan\'s add-ons and IPTV, and keeps a history; nothing else', () => {
  const order = { orderId: 'H1', productId: 'PROD-201', addonIds: ['A1'], iptv: { enabled: true }, customerId: 'C', totalQAR: 5 };
  const from = products.find((p) => p.productId === 'PROD-201');
  const to = products.find((p) => p.productId === 'PROD-421');
  const patch = mod.planModificationPatch(order, from, to, 'USR-1101', '2026-12-02T10:00:00Z');
  assert.equal(patch.productId, 'PROD-421');
  assert.deepEqual(patch.productIds, ['PROD-421']);
  assert.equal(patch.monthlyRecurringQAR, to.mrcQAR);
  assert.deepEqual(patch.addonIds, []);
  assert.equal(patch.iptv, undefined);
  assert.equal(patch.planModifications.length, 1);
  assert.equal(patch.planModifications[0].rentalDeltaQAR, to.mrcQAR - from.mrcQAR);
  assert.deepEqual(Object.keys(patch).sort(), ['addonIds', 'iptv', 'monthlyRecurringQAR', 'planModifications', 'productId', 'productIds'], 'no other field of the order is touched');
});

test('every 5G Home plan has its Triple Play counterpart (the plan + TV at QAR 50 more) so an FWA order can always be switched; the fibre plan page is unchanged', () => {
  const fwa = products.filter((p) => p.type === 'FWA 5G Home Plan');
  const base = fwa.filter((p) => !p.iptvIncluded);
  const tv = fwa.filter((p) => p.iptvIncluded);
  assert.equal(base.length, tv.length);
  for (const b of base) {
    const t = tv.find((p) => p.name === `${b.name} with TV`);
    assert.ok(t, `${b.name} has a TV counterpart`);
    assert.equal(t.mrcQAR, b.mrcQAR + 50);
    assert.equal(t.fwaType, b.fwaType);
    assert.equal(t.freeExtenders, b.freeExtenders);
    assert.ok(!t.offer, 'a counterpart is not an Offers-tab plan');
  }
  assert.equal(new Set(products.map((p) => p.productId)).size, products.length, 'no product id twice');
});

// ---- KID change (Fibre, before network provisioning) ----
let kid, data;
test('load the KID-change rules', async () => {
  kid = await load('/src/engines/kidChange.ts');
  data = await load('/src/data/reference/serviceAvailabilityData.ts');
});

const fibrePlans = () => products.filter((p) => p.type === 'Fixed Line Plan');

test('plans are checked again for the new location: unlimited takes every Fibre plan, limited capacity only up to 500 Mbps, a location with no fibre none', () => {
  const unlimited = kid.fibrePlansAt(products, 'RFS_UNLIMITED');
  assert.equal(unlimited.eligible.length, fibrePlans().length, 'every Fibre plan, and only Fibre plans');
  assert.equal(unlimited.ineligible.length, 0);
  assert.ok(unlimited.eligible.every((p) => p.type === 'Fixed Line Plan'));
  const limited = kid.fibrePlansAt(products, 'RFS_LIMITED');
  assert.ok(limited.eligible.every((p) => !(p.speedTierMbps > 500)));
  assert.ok(limited.ineligible.length > 0 && limited.ineligible.every((i) => i.plan.speedTierMbps > 500 && /Limited capacity/.test(i.reason)));
  assert.equal(limited.eligible.length + limited.ineligible.length, fibrePlans().length, 'conservation: offered + excluded = every Fibre plan');
  for (const s of ['FWA_INDOOR', 'FWA_OUTDOOR', 'RFA', 'EBU', 'NOT_FOUND']) assert.equal(kid.fibrePlansAt(products, s).eligible.length, 0, s);
  assert.deepEqual(unlimited.eligible.map((p) => p.mrcQAR), [...unlimited.eligible.map((p) => p.mrcQAR)].sort((a, b) => a - b), 'cheapest first');
});

test('a unit cannot be the new KID when it is the order\'s own, carries a service, or has another order in progress', () => {
  const buildings = data.AVAILABILITY_BUILDINGS;
  const unit = (k) => buildings.flatMap((b) => b.units).find((u) => u.kid === k);
  const order = { orderId: 'H1', kid: 'KID-55830120-102' };
  assert.match(kid.kidChangeBlocker(unit('KID-55830120-102'), order, []), /current KID/);
  assert.match(kid.kidChangeBlocker(unit('KID-55830120-201'), order, []), /already carries a Active service/);
  assert.match(kid.kidChangeBlocker(unit('KID-55830120-101'), order, [{ orderId: 'OTHER', kid: 'KID-55830120-101', status: 'Open' }]) ?? '', /^$/, 'the demo KID that is always free');
  assert.match(kid.kidChangeBlocker(unit('KID-66840240-1402'), order, [{ orderId: 'OTHER', kid: 'KID-66840240-1402', status: 'Submitted for Approval' }]), /Order OTHER is already in progress/);
  assert.equal(kid.kidChangeBlocker(unit('KID-66840240-1402'), order, [{ orderId: 'OTHER', kid: 'KID-66840240-1402', status: 'Cancelled' }]), undefined, 'a cancelled order holds nothing');
  assert.equal(kid.kidChangeBlocker(unit('KID-66840240-1402'), order, []), undefined);
});

test('the change writes the new KID, installation address and plan, releases the old KID\'s resources, and touches nothing else', () => {
  const building = data.AVAILABILITY_BUILDINGS.find((b) => b.name === 'West Bay Pearl Heights');
  const newUnit = building.units[0];
  const from = products.find((p) => p.productId === 'PROD-201');
  const to = products.find((p) => p.productId === 'PROD-421');
  const order = { orderId: 'H1', kid: 'KID-55830120-102', productId: 'PROD-201', addonIds: ['A'], customerId: 'C', customerName: 'X' };
  const patch = kid.kidChangePatch(order, { building, unit: newUnit, status: building.status }, { from, to }, 'USR-1101', '2026-12-02T10:00:00Z');
  assert.equal(patch.kid, 'KID-66840240-1402');
  assert.equal(patch.rfsStatus, 'RFS_LIMITED');
  for (const k of ['installationAddress', 'address']) {
    assert.equal(patch[k].zone, '66');
    assert.equal(patch[k].streetNo, '840');
    assert.equal(patch[k].buildingNo, '24');
    assert.equal(patch[k].aptFlatUnit, '1402');
    assert.equal(patch[k].area, 'West Bay');
    assert.equal(patch[k].buildingName, 'West Bay Pearl Heights');
  }
  assert.equal(patch.productId, 'PROD-421');
  assert.equal(patch.monthlyRecurringQAR, to.mrcQAR);
  assert.deepEqual(patch.addonIds, []);
  assert.deepEqual(patch.releasedKidResources.map((r) => [r.kid, r.resources.join('|')]), [['KID-55830120-102', 'KID|PON port|Fibre ONT / CPE']]);
  assert.equal(patch.kidChanges.at(-1).fromKid, 'KID-55830120-102');
  assert.equal(patch.kidChanges.at(-1).toKid, 'KID-66840240-1402');
  assert.ok(!('customerId' in patch) && !('customerName' in patch) && !('attachments' in patch) && !('billingProfileId' in patch), 'customer, billing and documents stand');
  // an address searched without a unit: the building's own address, no unit / floor / VFID, and nothing of the old address carried over
  const bare = kid.kidChangePatch({ ...order, address: { zone: '55', streetNo: '830', buildingNo: '12', aptFlatUnit: '999' } }, { building, unit: { unit: '', floor: '-', kid: 'KID-66840240-0', vfid: '-', state: 'Available', patch: null, sla: null }, status: building.status }, { from, to: from }, 'USR-1101');
  assert.deepEqual([bare.installationAddress.zone, bare.installationAddress.streetNo, bare.installationAddress.buildingNo, bare.installationAddress.buildingName], ['66', '840', '24', 'West Bay Pearl Heights']);
  assert.ok(!('aptFlatUnit' in bare.installationAddress) && !('vodafoneId' in bare.installationAddress) && !('floor' in bare.installationAddress));
  const same = kid.kidChangePatch(order, { building, unit: newUnit, status: building.status }, { from, to: from }, 'USR-1101');
  assert.ok(!('productId' in same) && !('planModifications' in same), 'the plan is untouched when it is kept');
});

test('only a Fibre order can change KID: a 5G Home order has no KID to change here, and it is blocked once provisioning has started', () => {
  const fwa = { order: { orderId: 'F', orderType: 'New FWA Postpaid Outdoor Order', status: 'Submitted for Approval', productId: 'PROD-452' } };
  assert.equal(mod.homeOrderActionsFor(fwa, 'ROLE-01', '2026-12-02').changeKid, false);
  assert.equal(mod.homeOrderActionsFor(fibre(), 'ROLE-01', '2026-12-02').changeKid, true);
  assert.equal(mod.homeOrderActionsFor(fibre({ status: 'In Progress' }), 'ROLE-01', '2026-12-02').changeKid, false, 'before network provisioning only');
});

// ---- Plan change eligibility, add-ons and FWA Outdoor to Indoor ----
let home;
test('load the in-flight home rules', async () => {
  home = await load('/src/engines/inFlightHome.ts');
});

const fibreOrder = (extra = {}) => ({ orderId: 'F1', orderType: 'New Home Connection - Fibre', status: 'Submitted for Approval', productId: 'PROD-421', kid: 'KID-55830120-101', ...extra });
const fwaOrder = (extra = {}) => ({ orderId: 'W1', orderType: 'New FWA Postpaid Outdoor Order', status: 'Submitted for Approval', productId: 'PROD-452', installationAddress: { zone: '71', streetNo: '910', buildingNo: '3' }, ...extra });

test('a Fibre order\'s plans are checked against its KID, an FWA order\'s against its ZSB; a location the data does not know offers nothing', () => {
  const byId = (id) => products.find((p) => p.productId === id);
  const f = home.eligiblePlansForOrder(fibreOrder(), products);
  assert.equal(f.basis, 'KID');
  assert.equal(f.known, true);
  assert.equal(f.eligible.length, products.filter((p) => p.type === 'Fixed Line Plan').length, 'KID-55830120-101 is RFS Unlimited: every Fibre plan');
  const limited = home.eligiblePlansForOrder(fibreOrder({ kid: 'KID-66840240-1402' }), products);
  assert.ok(limited.ineligible.length > 0 && limited.eligible.every((p) => !(p.speedTierMbps > 500)), 'a limited-capacity KID takes plans up to 500 Mbps only');
  const w = home.eligiblePlansForOrder(fwaOrder(), products);
  assert.equal(w.basis, 'ZSB');
  assert.ok(w.eligible.length > 0 && w.eligible.every((p) => p.type === 'FWA 5G Home Plan' && p.fwaType === 'outdoor'), 'Wakrah Garden Compound is FWA Outdoor: Outdoor plans only');
  const both = home.eligiblePlansForOrder(fwaOrder({ installationAddress: { zone: '72', streetNo: '120', buildingNo: '5' } }), products);
  assert.ok(both.eligible.some((p) => p.fwaType === 'indoor') && both.eligible.some((p) => p.fwaType === 'outdoor'), 'FWA Indoor & Outdoor takes both');
  for (const o of [fibreOrder({ kid: 'KID-00000000-0', installationAddress: undefined }), fwaOrder({ installationAddress: { zone: '1', streetNo: '2', buildingNo: '3' } })]) {
    const r = home.eligiblePlansForOrder(o, products);
    assert.deepEqual([r.known, r.eligible.length], [false, 0], 'unknown location: no plan offered');
  }
  assert.equal(byId('PROD-452').fwaType, 'outdoor');
});

test('only plans of the order\'s own category that the location can take are offered for a change', () => {
  const byId = (id) => products.find((p) => p.productId === id);
  const r = home.changeablePlansForOrder(fibreOrder({ kid: 'KID-66840240-1402', productId: 'PROD-421' }), byId('PROD-421'), products);
  assert.ok(r.eligible.length > 0 && r.eligible.every((p) => !p.iptvIncluded && p.speedTierMbps <= 500 && p.type === 'Fixed Line Plan'));
  assert.ok(r.ineligible.every((i) => !i.plan.iptvIncluded), 'the ones left out are of the same category too (and over the capacity)');
  const w = home.changeablePlansForOrder(fwaOrder(), byId('PROD-452'), products);
  assert.ok(w.eligible.length > 0 && w.eligible.every((p) => p.fwaType === 'outdoor' && !p.iptvIncluded && p.productId !== 'PROD-452'));
});

test('the agent may also move an order between Dual Play and Triple Play, keeping the plan kind and what the location can take', () => {
  const byId = (id) => products.find((p) => p.productId === id);
  const toTriple = home.changeablePlansForOrder(fibreOrder({ productId: 'PROD-421' }), byId('PROD-421'), products, 'triple');
  assert.ok(toTriple.eligible.length > 0 && toTriple.eligible.every((p) => p.iptvIncluded && p.type === 'Fixed Line Plan'));
  const toDual = home.changeablePlansForOrder(fibreOrder({ productId: 'PROD-422' }), byId('PROD-422'), products, 'double');
  assert.ok(toDual.eligible.length > 0 && toDual.eligible.every((p) => !p.iptvIncluded));
  const fwa = home.changeablePlansForOrder(fwaOrder(), byId('PROD-452'), products, 'triple');
  assert.ok(fwa.eligible.length > 0 && fwa.eligible.every((p) => p.iptvIncluded && p.fwaType === 'outdoor'), 'an Outdoor FWA order stays Outdoor');
  const same = home.changeablePlansForOrder(fibreOrder({ productId: 'PROD-421' }), byId('PROD-421'), products);
  assert.deepEqual(same.eligible.map((p) => p.productId), home.changeablePlansForOrder(fibreOrder({ productId: 'PROD-421' }), byId('PROD-421'), products, 'double').eligible.map((p) => p.productId), 'no target play = its own');
});

test('the activation status reads not started / in progress / activated / failed, with a failure reason only when the order states one', () => {
  const at = (extra, appt) => mod.activationStatusOf({ order: { orderId: 'A', orderType: 'New Home Connection - Fibre', status: 'Submitted for Approval', ...extra }, appointment: appt }, '2026-12-02');
  assert.deepEqual([at({}).stage, at({}).label, at({}).variant], ['Not Started', 'Not Started', 'filled-neutral']);
  assert.deepEqual([at({ status: 'In Progress' }).label, at({ status: 'In Progress' }).variant], ['In Progress', 'info']);
  assert.deepEqual([at({ status: 'Complete' }).label, at({ status: 'Complete' }).variant], ['Activated', 'success']);
  const failed = at({ status: 'In Progress', provisioningStatus: 'Failed', failureReason: 'No fibre port free' });
  assert.deepEqual([failed.label, failed.variant, failed.reason], ['Failed', 'danger', 'No fibre port free']);
  assert.equal(at({ provisioningStatus: 'Failed' }).reason, undefined, 'no reason is invented');
  assert.equal(at({ status: 'Failed' }).stage, 'Failed');
});

test('orders that have ended - installed, rejected, cancelled, failed - are listed as outcomes with the reason they state, newest first; live requests and drafts are not', () => {
  const o = (orderId, status, extra = {}) => ({ orderId, orderType: 'New Home Connection - Fibre', status, createdAt: `2026-11-0${orderId.slice(-1)}`, ...extra });
  const orders = [o('A1', 'Complete'), o('A2', 'Cancelled', { cancelReason: 'Customer changed mind' }), o('A3', 'Rejected - Correction', { rejectComment: 'ID unclear' }), o('A4', 'Failed', { failureReason: 'No port' }), o('A5', 'Submitted for Approval'), o('A6', 'Draft')];
  const res = mod.homeOrderOutcomesOf(orders, []);
  assert.deepEqual(res.map((r) => [r.order.orderId, r.outcome, r.reason]), [['A4', 'Failed', 'No port'], ['A3', 'Rejected', 'ID unclear'], ['A2', 'Cancelled', 'Customer changed mind'], ['A1', 'Completed', undefined]]);
  assert.deepEqual(mod.homeOrderOutcomesOf([{ orderId: 'M', orderType: 'New Postpaid Activation', status: 'Complete' }], []), [], 'a mobile order is not a home outcome');
});

test('add-ons and the FWA type change only while provisioning has not started, by the roles that may', () => {
  for (const r of personasRaw) {
    const works = atLeast(r, 'fixedline.new-fixed-line-wizard', 'Create') || atLeast(r, 'fwa.new-fwa-wizard', 'Create');
    const override = atLeast(r, 'fwa.appointment-booking', 'Edit');
    const fibreA = mod.homeOrderActionsFor({ order: fibreOrder() }, r.id, '2026-12-02');
    const fwaA = mod.homeOrderActionsFor({ order: fwaOrder() }, r.id, '2026-12-02');
    assert.equal(fibreA.modifyAddons, works, `${r.name} fibre add-ons`);
    assert.equal(fwaA.modifyAddons, works, `${r.name} fwa add-ons`);
    assert.equal(fwaA.changeFwaType, override, `${r.name} FWA type change`);
    assert.equal(fibreA.changeFwaType, false, 'FWA only');
    assert.equal(mod.homeOrderActionsFor({ order: fwaOrder({ orderType: 'New FWA Postpaid Indoor Order' }) }, r.id, '2026-12-02').changeFwaType, override, 'an Indoor order may be amended to Outdoor by the same roles');
    assert.equal(mod.homeOrderActionsFor({ order: fwaOrder({ orderType: 'New FWA Order' }) }, r.id, '2026-12-02').changeFwaType, false, 'a type the order does not state is not amended');
    for (const o of [fibreOrder({ status: 'In Progress' }), fwaOrder({ status: 'In Progress' })]) {
      const a = mod.homeOrderActionsFor({ order: o }, r.id, '2026-12-02');
      assert.deepEqual([a.modifyAddons, a.modifyPlan, a.changeFwaType, a.changeKid], [false, false, false, false], `${r.name}: nothing after provisioning has started`);
    }
  }
  assert.equal(mod.homeOrderActionsFor({ order: { orderId: 'M', orderType: 'New Postpaid Activation', status: 'Submitted for Approval' } }, 'ROLE-01').modifyAddons, false, 'a mobile order');
});

test('an add-on change writes the new selection, moves the rental by what was added and taken off, and keeps a history', () => {
  const catalogue = [{ addonDiscountId: 'A1', name: 'Speed Booster', price: 30 }, { addonDiscountId: 'A2', name: 'Mesh', price: 20 }, { addonDiscountId: 'A3', name: 'Voice', price: 10 }];
  const order = { orderId: 'F1', addonIds: ['A1', 'A2'], monthlyRecurringQAR: 300, productId: 'PROD-421', kid: 'K' };
  const patch = home.addonModificationPatch(order, { addonIds: ['A2', 'A3'], iptv: undefined }, catalogue, 'USR-1101', '2026-12-02T10:00:00Z');
  assert.deepEqual(patch.addonIds, ['A2', 'A3']);
  assert.equal(patch.monthlyRecurringQAR, 300 + 10 - 30);
  assert.deepEqual([patch.addonModifications[0].added, patch.addonModifications[0].removed], [['Voice'], ['Speed Booster']]);
  assert.ok(!('productId' in patch) && !('kid' in patch), 'plan and KID stand');
  assert.equal(home.addonsChanged(order, ['A2', 'A1']), false);
  assert.equal(home.addonsChanged(order, ['A1']), true);
  assert.ok(!('monthlyRecurringQAR' in home.addonModificationPatch({ orderId: 'x', addonIds: [] }, { addonIds: ['A1'] }, catalogue)), 'no rental on record: none invented');
});

test('FWA Outdoor to Indoor and Indoor to Outdoor: plans of the new type, the same category first, no location check; the order records the new type and that ZSB validation was not run', () => {
  const byId = (id) => products.find((p) => p.productId === id);
  // the type an order is, and the one it can be amended to
  assert.equal(mod.fwaTypeOf(fwaOrder()), 'Outdoor');
  assert.equal(mod.fwaTypeOf(fwaOrder({ orderType: 'New FWA Postpaid Indoor Order' })), 'Indoor');
  assert.equal(mod.fwaTypeOf(fwaOrder({ orderType: 'New Fixed Line Activation', serviceType: 'FWA Indoor' })), 'Indoor');
  assert.equal(mod.fwaTypeOf(fwaOrder({ orderType: 'New FWA Postpaid Outdoor Order', fwaType: 'Indoor' })), 'Indoor', 'an amended order\'s recorded type wins');
  assert.equal(mod.fwaTypeOf(fwaOrder({ orderType: 'New FWA Order' })), undefined, 'neither said: never assumed');
  assert.equal(mod.fwaTypeOf(fibreOrder()), undefined, 'a Fibre order has no FWA type');
  assert.deepEqual([mod.otherFwaType('Indoor'), mod.otherFwaType('Outdoor')], ['Outdoor', 'Indoor']);
  for (const [current, target, base, tvBase] of [['PROD-452', 'Indoor', 'PROD-451', 'PROD-462'], ['PROD-451', 'Outdoor', 'PROD-452', 'PROD-461']]) {
    const opts = home.fwaTypePlanOptions(byId(current), products, target);
    assert.ok(opts.length > 0 && opts.every((p) => p.fwaType === target.toLowerCase() && p.type === 'FWA 5G Home Plan'), `${current} -> ${target}`);
    assert.ok(!opts[0].iptvIncluded, 'a Dual Play plan lists Dual Play plans of the new type first');
    const triple = home.fwaTypePlanOptions(byId(tvBase), products, target);
    assert.ok(triple[0].iptvIncluded, 'a Triple Play plan lists Triple Play plans of the new type first');
    const to = byId(base);
    const patch = home.fwaTypeChangePatch(fwaOrder({ addonIds: ['A'] }), byId(current), to, target, 'USR-1102', '2026-12-02T10:00:00Z');
    assert.equal(patch.fwaType, target);
    assert.equal(patch.serviceType, `FWA ${target}`);
    assert.equal(patch.productId, to.productId);
    assert.equal(patch.monthlyRecurringQAR, to.mrcQAR);
    assert.deepEqual(patch.addonIds, []);
    assert.deepEqual([patch.fwaTypeChanges[0].from, patch.fwaTypeChanges[0].to], [target === 'Indoor' ? 'Outdoor' : 'Indoor', target]);
    assert.match(patch.fwaTypeChanges[0].zsbValidation, /Not run/);
    assert.ok(!('installationAddress' in patch) && !('kid' in patch), 'the location stands');
  }
  const src = fs.readFileSync('src/engines/inFlightHome.ts', 'utf8');
  assert.equal(/buildingAt\(|orderLocationOf\(|eligiblePlansForOrder\(/.test(src.slice(src.indexOf('export function fwaTypePlanOptions'))), false, 'the type change never reads the ZSB');
});

test('a request shows ONE status: the order stage until the order is approved, then the activation stage', () => {
  const req = (order, appointment) => ({ order: { orderId: 'O1', orderType: 'New Home Connection - Fibre', ...order }, appointment });
  // Before approval: the order's own stage, whatever the appointment says.
  assert.deepEqual(['Order', 'Submitted for Approval'], [mod.requestStatusOf(req({ status: 'Submitted for Approval', approvalStatus: 'Pending' })).phase, mod.requestStatusOf(req({ status: 'Submitted for Approval', approvalStatus: 'Pending' })).label]);
  const early = { appointmentId: 'A', appointmentDate: '2026-12-01', status: 'pending' };
  assert.equal(mod.requestStatusOf(req({ status: 'Submitted for Approval', approvalStatus: 'Pending' }, early), '2026-12-02').label, 'Submitted for Approval', 'an installation day that has come does not start activation before approval');
  assert.equal(mod.requestStatusOf(req({ status: 'Missing Information' })).label, 'Missing Information');
  // After approval: the activation stage.
  const approved = (o, a, today) => mod.requestStatusOf(req({ approvalStatus: 'Approved', ...o }, a), today);
  assert.deepEqual([approved({ status: 'Open' }, undefined, '2026-12-02').phase, approved({ status: 'Open' }, undefined, '2026-12-02').label], ['Activation', 'Activation: Not Started']);
  assert.equal(approved({ status: 'Open' }, early, '2026-12-02').label, 'Activation: In Progress');
  assert.equal(approved({ status: 'In Progress' }).label, 'Activation: In Progress');
  assert.equal(approved({ status: 'Open', provisioningStatus: 'Failed', failureReason: 'No power' }).reason, 'No power');
  assert.equal(approved({ status: 'Open', provisioningStatus: 'Completed' }).label, 'Activation: Activated');
});

test('the FWA type change for Retail Sales (a role that may work Home orders but not override the recommendation) is offered only where the order\'s location can take the other type, and only onto plans that location takes', () => {
  const retail = 'ROLE-01';
  const fulfil = 'ROLE-14';
  const outdoorOnly = fwaOrder(); // Wakrah Garden Compound: FWA Outdoor only
  const both = fwaOrder({ installationAddress: { zone: '72', streetNo: '120', buildingNo: '5' } }); // Wakrah Palm Villas: Indoor and Outdoor
  const act = (order, role) => mod.homeOrderActionsFor({ order }, role, '2026-12-02');
  // The persona flags: Retail is the validated route, Fulfilment the override route; never both.
  assert.deepEqual([act(both, retail).changeFwaType, act(both, retail).changeFwaTypeValidated], [false, true]);
  assert.deepEqual([act(both, fulfil).changeFwaType, act(both, fulfil).changeFwaTypeValidated], [true, false]);
  // The location decides what Retail is offered.
  assert.equal(home.canAmendFwaTypeHere(outdoorOnly, 'Indoor'), false, 'an Outdoor-only building cannot take Indoor');
  assert.equal(home.canAmendFwaTypeHere(both, 'Indoor'), true);
  assert.equal(home.canAmendFwaTypeHere(fwaOrder({ orderType: 'New FWA Postpaid Indoor Order', installationAddress: { zone: '72', streetNo: '120', buildingNo: '5' } }), 'Outdoor'), true, 'the other way round too');
  assert.equal(home.canAmendFwaTypeHere(fwaOrder({ installationAddress: { zone: '1', streetNo: '2', buildingNo: '3' } }), 'Indoor'), false, 'a location the data does not know takes neither: unknown stays unknown');
  // The patch records how it was checked.
  const to = products.find((p) => p.productId === 'PROD-440');
  assert.match(home.fwaTypeChangePatch(both, products.find((p) => p.productId === 'PROD-452'), to, 'Indoor', 'U', '2026-12-02T00:00:00Z', true).fwaTypeChanges.at(-1).zsbValidation, /^Passed/);
  assert.match(home.fwaTypeChangePatch(both, products.find((p) => p.productId === 'PROD-452'), to, 'Indoor', 'U').fwaTypeChanges.at(-1).zsbValidation, /^Not run/);
  // Nothing after provisioning has started, for either route.
  for (const role of [retail, fulfil]) assert.equal(act(fwaOrder({ status: 'In Progress' }), role).changeFwaTypeValidated || act(fwaOrder({ status: 'In Progress' }), role).changeFwaType, false);
});
