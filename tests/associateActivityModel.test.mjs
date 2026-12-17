// Associate an existing activity (interaction) with a trouble ticket (BRSD TT-001-VEW-03.1), checked against small cases written from the rules and over the seeded interactions.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m, r;
before(async () => {
  await boot();
  m = await load('/src/modules/trouble-ticketing-complaints/associateActivityModel.ts');
  r = await load('/src/modules/trouble-ticketing-complaints/ticketRecordsModel.ts');
});
after(close);

const NOW = Date.parse('2026-12-16T08:00:00Z');
const ticket = (o = {}) => ({ ticketId: 'TT-1', customerId: 'C-1', status: 'Assigned', activities: [], ...o });
const intr = (n, o = {}) => ({ activityNumber: n, customerId: 'C-1', interactionType: 'Inbound Call', type: 'Complaint', comments: 'Called about X.', transactionDate: '2026-12-15T06:00:00Z', ...o });

test('only an ongoing ticket takes an association', () => {
  for (const s of ['Not Solved', 'Assigned', 'Escalate']) assert.equal(m.canAssociateActivity({ status: s }), true, s);
  for (const s of ['Closed', 'Cancelled', 'Solved', 'Completed', 'Pending Approval']) assert.equal(m.canAssociateActivity({ status: s }), false, s);
});

test('the interactions on offer are the customer\'s own that are not on a ticket yet, newest first', () => {
  const list = [
    intr('A-1', { transactionDate: '2026-12-10T06:00:00Z' }),
    intr('A-2', { transactionDate: '2026-12-14T06:00:00Z' }),
    intr('A-3', { customerId: 'C-2' }),
    intr('A-4', { ticketId: 'TT-9', linkedTicketId: 'TT-9' }),
    intr('A-5', { ticketId: 'TT-1' }),
    intr('A-6', { draftCancelledAt: '2026-12-12T00:00:00Z' }),
    intr('A-7', { customerId: undefined, accountId: 'ACC-1' }),
    intr('A-8', { customerId: undefined, accountId: 'ACC-OTHER' }),
  ];
  const t = ticket({ interactionId: 'A-9', activities: [{ type: 'Auto', description: 'x', createdAt: 'x', createdBy: 'x', open: false, associatedId: 'A-2b' }] });
  assert.deepEqual(m.associableInteractions(t, list, ['ACC-1']).map((i) => i.activityNumber), ['A-2', 'A-7', 'A-1'].sort((a, b) => list.find((x) => x.activityNumber === b).transactionDate.localeCompare(list.find((x) => x.activityNumber === a).transactionDate)));
  // Nothing already on the ticket, another ticket's, another customer's or a discarded one is offered.
  const offered = m.associableInteractions(t, list, ['ACC-1']).map((i) => i.activityNumber);
  for (const gone of ['A-3', 'A-4', 'A-5', 'A-6', 'A-8']) assert.ok(!offered.includes(gone), gone);
  assert.deepEqual(m.associableInteractions(ticket({ interactionId: 'A-1' }), [intr('A-1')], []), [], 'the interaction a ticket was raised from is not offered again');
});

test('associating adds an activity per interaction on the ticket, links each interaction, and audits it; none twice', () => {
  const chosen = [intr('A-1', { transactionDate: '2026-12-10T06:00:00Z' }), intr('A-2')];
  const c = m.associateActivities(ticket(), chosen, 'Current Agent', NOW);
  assert.equal(c.patch.activities.length, 2);
  assert.deepEqual(c.patch.activities.map((a) => a.associatedId), ['A-1', 'A-2']);
  assert.ok(c.patch.activities.every((a) => a.interaction === true && a.createdBy === 'Current Agent' && a.open === false));
  assert.match(c.patch.activities[0].description, /Inbound Call - Complaint \(A-1, .*\) associated with this ticket: Called about X\./);
  assert.equal(c.patch.activities[0].createdAt, '2026-12-10T06:00:00Z', 'it sits at the time the interaction happened');
  assert.deepEqual(c.interactionPatch, { 'A-1': { ticketId: 'TT-1', linkedTicketId: 'TT-1' }, 'A-2': { ticketId: 'TT-1', linkedTicketId: 'TT-1' } });
  assert.deepEqual(c.audit.map((a) => a.field), ['Activity Associated', 'Activity Associated']);
  // Already associated: nothing more. Finished ticket or nothing chosen: nothing.
  const after = ticket({ activities: c.patch.activities });
  assert.equal(m.associateActivities(after, chosen, 'x', NOW), undefined, 'not twice');
  assert.equal(m.associateActivities(after, [...chosen, intr('A-3')], 'x', NOW).patch.activities.length, 3, 'only the new one is added');
  assert.equal(m.associateActivities(ticket({ status: 'Closed' }), chosen, 'x', NOW), undefined);
  assert.equal(m.associateActivities(ticket(), [], 'x', NOW), undefined);
});

test('an associated interaction shows on the ticket\'s timeline and in All Activities under its own number, once', () => {
  const t = ticket({ createdAt: '2026-12-16T04:00:00Z', interactionId: 'INT-1', publicNotes: [] });
  const c = m.associateActivities(t, [intr('INT-2')], 'Current Agent', NOW);
  const withIt = { ...t, ...c.patch };
  const items = r.activityTimeline(withIt, []);
  assert.deepEqual(items.map((i) => i.kind), ['Interaction']);
  const record = { activityNumber: 'INT-2', agentId: 'USR-1', transactionDate: '2026-12-15T06:00:00Z', status: 'Unresolved', ticketId: 'TT-1', linkedTicketId: 'TT-1' };
  const rows = r.activityRows([withIt], [], [record], (a) => a);
  assert.equal(rows.filter((x) => x.activityNumber === 'INT-2').length, 1, 'listed once, under its own number');
});

test('the seeded interactions: every customer-linked one names a customer that exists, and an already-linked one is not offered for another ticket', () => {
  const acts = JSON.parse(fs.readFileSync('public/mock-data/customer-activities.json', 'utf8'));
  const customers = new Set(JSON.parse(fs.readFileSync('public/mock-data/customers.json', 'utf8')).map((c) => c.customerId));
  const demo = acts.filter((a) => String(a._note ?? '').startsWith('Associate Activity demo'));
  assert.ok(demo.length >= 4);
  for (const a of demo) assert.ok(customers.has(a.customerId), `${a.activityNumber}: ${a.customerId}`);
  const t = ticket({ ticketId: 'TT-OTHER', customerId: 'CUST-3504' });
  const offered = m.associableInteractions(t, acts, []).map((i) => i.activityNumber);
  assert.ok(offered.includes('INT-7104'));
  assert.ok(!offered.includes('INT-7105'), 'INT-7105 is on 1-SR-4471840 already');
});
