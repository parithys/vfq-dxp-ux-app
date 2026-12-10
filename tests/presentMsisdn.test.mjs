// The number a customer is "present" on: the Qnomy ticket's number (Retail Sales) or the call in progress (Customer Care).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let p, cs, q, w;
before(async () => {
  await boot();
  p = await load('/src/engines/presentMsisdn.ts');
  cs = await load('/src/engines/customerServicesEngine.ts');
  q = await load('/src/engines/qnomyQueueEngine.ts');
  w = await load('/src/engines/qnomyWalkIns.ts');
});
after(close);
const calls = JSON.parse(fs.readFileSync(new URL('../public/mock-data/cti-calls.json', import.meta.url), 'utf8'));
const qtickets = JSON.parse(fs.readFileSync(new URL('../public/mock-data/qtickets.json', import.meta.url), 'utf8'));
const none = { kioskMobileNumber: null, assignedQTicketId: null };

test('a Qnomy ticket in hand makes its number present, and it wins over a call', () => {
  const t = qtickets.find((x) => x.qTicketId === 'QTK-7001');
  const r = p.presentMsisdn({ kioskMobileNumber: t.kioskMobileNumber, assignedQTicketId: t.qTicketId, calls, customerId: 'CUST-1001' });
  assert.deepEqual([r.msisdn, r.source, r.reference], [t.kioskMobileNumber, 'qnomy', 'QTK-7001']);
});

test('without a ticket, the customer\'s call in progress makes its number present; an ended call or another customer\'s call does not', () => {
  assert.equal(p.presentMsisdn({ ...none, calls, customerId: 'CUST-3072' }).msisdn, '+97455520042');
  assert.equal(p.presentMsisdn({ ...none, calls, customerId: 'CUST-3004' }), undefined, 'CTI-5003 has ended');
  assert.equal(p.presentMsisdn({ ...none, calls, customerId: 'CUST-1005' }), undefined, 'no call at all');
  assert.equal(p.presentMsisdn({ ...none, calls: undefined, customerId: 'CUST-3072' }), undefined, 'a role that takes no calls');
  assert.equal(p.presentMsisdn({ ...none, calls, customerId: null }), undefined);
});

test('with two calls in progress, the latest is present', () => {
  const two = [
    { ctiCallId: 'A', customerId: 'C', callerMsisdn: '+97455510001', receivedAt: '2026-12-08T09:00:00+03:00', callStatus: 'In Progress' },
    { ctiCallId: 'B', customerId: 'C', callerMsisdn: '+97455510002', receivedAt: '2026-12-08T10:00:00+03:00', callStatus: 'In Progress' },
  ];
  assert.equal(p.presentMsisdn({ ...none, calls: two, customerId: 'C' }).msisdn, '+97455510002');
});

test('exactly one of a customer\'s lines is present, however the number is written; the others are not', () => {
  const present = { msisdn: '+97455520042', source: 'call' };
  const lines = ['+97455520042', '97455520042', '55520042', '+97455520041', '+97455513048'];
  assert.deepEqual(lines.map((l) => p.isPresentLine(l, present)), [true, true, true, false, false]);
  assert.equal(p.isPresentLine('+97455520042', undefined), false);
  assert.equal(p.isPresentLine(undefined, present), false);
});

test('the status names why the line is present: "Active · Calling now" on a call, "Active · At counter" on a Qnomy ticket, unchanged otherwise', () => {
  assert.equal(p.lineStatusLabel('Active', 'call'), 'Active · Calling now');
  assert.equal(p.lineStatusLabel('Active', 'qnomy'), 'Active · At counter');
  assert.equal(p.lineStatusLabel('Active'), 'Active');
  assert.equal(p.lineStatusLabel(undefined), 'Active');
  assert.equal(p.lineStatusLabel('Suspended', 'call'), 'Suspended · Calling now');
});

// ---- the demo queue: every ticket for a customer on file is for one who holds that number as an active mobile line ----------------------------------
const rd = (n) => JSON.parse(fs.readFileSync(new URL(`../public/mock-data/${n}.json`, import.meta.url), 'utf8'));
const sources = () => ({ accounts: rd('accounts'), installedAssets: rd('installed-assets'), gigahome: rd('gigahome-osntv-subscriptions'), iptvBundles: rd('iptv-stb-bundles'), smartDevices: rd('smart-devices') });
const activeMobile = (c, src) => cs.listCustomerServices(c, src).filter((s) => s.tab === 'mobile' && cs.isActiveService(s));
// The protected-segment customers' tickets are the restriction fixtures (restrictedSurfaces.test.mjs): none of those customers has a mobile line on file.
const PROTECTED = new Set(['Safwa', 'Safwa+', 'Royal']);

test('every Qnomy ticket for a customer on file has a kiosk number that is an active mobile line on that customer\'s account (protected-segment fixtures aside)', () => {
  const src = sources();
  const customers = rd('customers');
  const checked = [];
  for (const t of qtickets.filter((x) => x.customerId)) {
    const c = customers.find((x) => x.customerId === t.customerId);
    assert.ok(c, `${t.qTicketId}: customer ${t.customerId} exists`);
    if (PROTECTED.has(c.segment)) continue;
    assert.ok(activeMobile(c, src).some((s) => q.mobileMatches(t.kioskMobileNumber, s.identifier)), `${t.qTicketId}: ${t.kioskMobileNumber} is not an active mobile line of ${t.customerId}`);
    checked.push(t.qTicketId);
  }
  assert.ok(checked.length >= 10, `checked ${checked.length} tickets`);
  // The tickets with no customer are the Other Operator walk-ins: their number matches nobody.
  for (const t of qtickets.filter((x) => !x.customerId)) assert.ok(!customers.some((c) => q.mobileMatches(t.kioskMobileNumber, c.phone)), `${t.qTicketId} is unknown`);
});

test('a walk-in is issued only for a customer whose own number is an active mobile line, and carries that number', () => {
  const src = sources();
  const customers = rd('customers');
  const eligible = new Set(customers.filter((c) => p.ownNumberIsActiveMobileLine(c, src)).map((c) => c.customerId));
  assert.ok(eligible.size > 40 && eligible.size < customers.length, 'some customers are eligible and some are not');
  assert.ok(!eligible.has('CUST-1004') && !eligible.has('CUST-1003'), 'no active mobile line, or the number is not on the account');
  const seen = new Set();
  for (let i = 0; i < 80; i++) {
    const t = w.walkInTicket(undefined, qtickets.slice(0, i % 16), customers, new Date(2026, 11, 8, 10, i), 'existing', eligible);
    assert.ok(eligible.has(t.customerId), `${t.customerId} may be called`);
    const c = customers.find((x) => x.customerId === t.customerId);
    assert.ok(activeMobile(c, src).some((s) => q.mobileMatches(t.kioskMobileNumber, s.identifier)));
    seen.add(t.customerId);
  }
  assert.ok(seen.size > 5, 'the walk-ins are not all the same customer');
});

// ---- verifying the present number against the customer's account --------------------------------------------------------------------------------
test('the present number is verified against the customer\'s own lines: on the account, not active, someone else\'s, or not a Vodafone number', () => {
  const lines = [{ identifier: '+97455520041', status: 'Active' }, { identifier: '+97455520042' }, { identifier: '+97455520043', status: 'Suspended' }];
  const others = ['+97455513002', null, undefined];
  const at = (msisdn) => p.verifyPresentNumber({ msisdn, source: 'call' }, lines, others);
  assert.equal(at('+97455520041'), 'on-account');
  assert.equal(at('55520042'), 'on-account', 'a status-less line is Active; the number may be written without the prefix');
  assert.equal(at('+97455520043'), 'not-active');
  assert.equal(at('+97455513002'), 'other-account');
  assert.equal(at('+97455599999'), 'not-registered');
  assert.equal(p.verifyPresentNumber(undefined, lines, others), undefined, 'no present number, nothing to verify');
});

test('over the seeded calls and tickets, the verdict is what the data says (written out by hand)', () => {
  const src = sources();
  const customers = rd('customers');
  const customer = (id) => customers.find((c) => c.customerId === id);
  const verdict = (id, msisdn, source) => {
    const c = customer(id);
    const mine = new Set(src.accounts.filter((a) => a.customerId === id).map((a) => a.accountId));
    const lines = cs.listCustomerServices(c, src).filter((s) => s.tab === 'mobile');
    const others = [...customers.filter((x) => x.customerId !== id).map((x) => x.phone), ...src.installedAssets.filter((a) => !mine.has(a.accountId)).map((a) => a.serviceId)];
    return p.verifyPresentNumber({ msisdn, source }, lines, others);
  };
  const expected = { 'CTI-5001': 'on-account', 'CTI-5002': 'on-account', 'CTI-5004': 'on-account', 'CTI-5006': 'other-account', 'CTI-5007': 'not-registered' };
  for (const [id, want] of Object.entries(expected)) {
    const call = calls.find((c) => c.ctiCallId === id);
    assert.equal(verdict(call.customerId, call.callerMsisdn, 'call'), want, id);
  }
  // Every Qnomy ticket for a customer on file (protected fixtures aside) is verified: the demo queue never shows a mismatch.
  for (const t of qtickets.filter((x) => x.customerId && !PROTECTED.has(customer(x.customerId).segment))) {
    assert.equal(verdict(t.customerId, t.kioskMobileNumber, 'qnomy'), 'on-account', t.qTicketId);
  }
});

test('the message says where the number came from, and only a verified number is a success', () => {
  const call = { msisdn: '+97455520042', source: 'call' };
  const kiosk = { msisdn: '+97455512001', source: 'qnomy' };
  assert.deepEqual([p.numberMatchMessage('on-account', call).tone, /incoming call/.test(p.numberMatchMessage('on-account', call).text)], ['success', true]);
  assert.match(p.numberMatchMessage('on-account', kiosk).text, /Qnomy ticket/);
  for (const m of ['not-active', 'other-account', 'not-registered']) assert.equal(p.numberMatchMessage(m, call).tone, 'warn', m);
  assert.match(p.numberMatchMessage('other-account', call).text, /different customer/);
  assert.match(p.numberMatchMessage('not-registered', call).text, /not a registered Vodafone number/);
});
