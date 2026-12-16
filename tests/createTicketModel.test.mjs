// Create Ticket page rules (BRSD TT-001-ASC-01 duplicate check, CRE-05 MSISDNs, CRE-06 submit/draft). Expectations are written from the BRSD wording.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m;
before(async () => {
  await boot();
  m = await load('/src/workspace/support/createTicketModel.ts');
});
after(close);

const NOW = Date.parse('2026-12-07T12:00:00Z');
const daysAgo = (n) => new Date(NOW - n * 86400000).toISOString();
const T = (id, extra) => ({ ticketId: id, customerId: 'C1', status: 'Assigned', category: 'Mobile Complaints', area: 'Billing - Payment', ...extra });
const cand = { customerId: 'C1', category: 'Mobile Complaints', area: 'Billing - Payment', msisdns: ['97433009001'] };

test('an open ticket for the same customer, category and area is a duplicate that blocks creation', () => {
  const r = m.findDuplicates(cand, [T('A')], NOW);
  assert.deepEqual(r.open.map((t) => t.ticketId), ['A']);
});

test('different customer, category or area is not a duplicate; Cancelled never is', () => {
  const others = [T('B', { customerId: 'C2' }), T('C', { category: 'Fixed/5G Complaints' }), T('D', { area: 'Billing - Refund' }), T('E', { status: 'Cancelled' })];
  assert.deepEqual(m.findDuplicates(cand, others, NOW), { open: [], reopenable: [] });
});

test('Solved and Completed still count as open (their closing step is pending); Closed does not', () => {
  const r = m.findDuplicates(cand, [T('S', { status: 'Solved' }), T('P', { status: 'Completed' }), T('X', { status: 'Closed', closedAt: daysAgo(30) })], NOW);
  assert.deepEqual(r.open.map((t) => t.ticketId).sort(), ['P', 'S']);
  assert.deepEqual(r.reopenable, []);
});

test('a ticket Closed within the 7-day reopen window is offered for reopening, not blocked; outside the window it is ignored', () => {
  const r = m.findDuplicates(cand, [T('IN', { status: 'Closed', closedAt: daysAgo(6) }), T('OUT', { status: 'Closed', closedAt: daysAgo(8) }), T('NODATE', { status: 'Closed' })], NOW);
  assert.deepEqual(r.open, []);
  assert.deepEqual(r.reopenable.map((t) => t.ticketId), ['IN']);
});

test('MSISDN narrows the match only when both tickets name numbers; numbers compare on their last 8 digits', () => {
  assert.equal(m.findDuplicates(cand, [T('N', { msisdns: ['97433990000'] })], NOW).open.length, 0, 'a different line is not a duplicate');
  assert.equal(m.findDuplicates(cand, [T('Y', { msisdns: ['+974 3300 9001'] })], NOW).open.length, 1, 'same line, other format');
  assert.equal(m.findDuplicates(cand, [T('NONE')], NOW).open.length, 1, 'an existing ticket with no numbers still matches');
  assert.equal(m.findDuplicates({ ...cand, msisdns: [] }, [T('Z', { msisdns: ['97433990000'] })], NOW).open.length, 1, 'a new ticket with no numbers matches on the rest');
});

test('bulk numbers are matched to the customer\'s own lines; unknown ones are reported, repeats are added once', () => {
  const lines = [{ ref: 'a', identifier: '97433009001', label: 'x' }, { ref: 'b', identifier: '97455110022', label: 'y' }];
  const r = m.parseBulkNumbers('33009001, 55110022\n33009001\n+974 7000 0000', lines);
  assert.deepEqual(r.matched.map((l) => l.ref), ['a', 'b'], 'the repeated number is added once');
  assert.deepEqual(r.unknown, ['+974 7000 0000'], 'a number written with spaces stays one number, and is reported as not on the account');
  assert.deepEqual(m.parseBulkNumbers('33009001 55110022', lines).matched.map((l) => l.ref), ['a', 'b'], 'whole numbers separated by spaces');
  assert.equal(m.parseBulkNumbers('', lines).matched.length, 0);
});

test('submit needs the mandatory fields: a description, the four classification fields, and a queue only when routing leaves it open; an MSISDN is optional', () => {
  const ok = { description: 'Slow data', selectedLines: 1, availableLines: 3, queueRequired: false, queue: '', classification: { source: 'Customer', ttCategory: 'Complaints', area: 'Network Coverage', subArea: 'Slow Data' } };
  assert.deepEqual(m.missingFields(ok), []);
  assert.deepEqual(m.missingFields({ ...ok, description: '   ' }), ['Ticket Description']);
  assert.deepEqual(m.missingFields({ ...ok, selectedLines: 0 }), [], 'no MSISDN selected: the ticket can still be raised');
  assert.deepEqual(m.missingFields({ ...ok, selectedLines: 0, availableLines: 0 }), [], 'no lines on the account: nothing to select');
  assert.deepEqual(m.missingFields({ ...ok, selectedLines: 3 }), [], 'several MSISDNs: fine too');
  assert.deepEqual(m.missingFields({ ...ok, queueRequired: true }), ['Queue']);
  assert.deepEqual(m.missingFields({ ...ok, queueRequired: true, queue: 'FL Agents' }), []);
  assert.deepEqual(m.missingFields({ ...ok, classification: { source: 'Customer', ttCategory: '', area: 'Network Coverage', subArea: '' } }), ['TT Category', 'Sub Area'], 'the four classification fields are mandatory');
});

test('a draft is kept per customer and issue', () => {
  assert.notEqual(m.draftKey('C1', 'QI-A'), m.draftKey('C1', 'QI-B'));
  assert.notEqual(m.draftKey('C1', 'QI-A'), m.draftKey('C2', 'QI-A'));
});

test('Create Ticket in the Preview opens the page instead of raising the ticket, and the page is routed to the Tickets dashboard grant', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /navigate\('\/trouble-ticketing-complaints\/create-ticket'/);
  assert.ok(!/createRecord\('trouble-tickets'/.test(card), 'the card no longer writes the ticket');
  assert.match(fs.readFileSync('src/next/routes.tsx', 'utf8'), /CreateTicketRoute[^\n]*featureKey="tickets.dashboard"/);
  assert.ok(fs.existsSync('app/trouble-ticketing-complaints/create-ticket/page.tsx'));
});

test('Ticket Type is Complaint or Request from the Query Service Type; "Any" is left for the agent', () => {
  assert.equal(m.ticketTypeOf('Mobile Complaints'), 'Complaint');
  assert.equal(m.ticketTypeOf('Fixed/5G Complaints'), 'Complaint');
  assert.equal(m.ticketTypeOf('Mobile Requests'), 'Request');
  assert.equal(m.ticketTypeOf('Fixed/5G Request'), 'Request');
  assert.equal(m.ticketTypeOf('Any'), undefined);
});

const ISSUES = [
  { name: 'A', source: 'Customer', ticketCategory: 'Complaints', area: 'Billing', subArea: 'Payment', severity: 'Critical' },
  { name: 'B', source: 'Customer', ticketCategory: 'Complaints', area: 'Billing', subArea: 'Refund', severity: 'BAU' },
  { name: 'C', source: 'Customer', ticketCategory: 'Fixed_QA', area: 'Network', subArea: 'Slow', severity: 'Minor' },
  { name: 'D', source: 'Customer', ticketCategory: 'Complaints', area: 'Network', subArea: 'Slow', severity: 'Minor' },
  { name: 'E', source: 'Customer', ticketCategory: 'Complaints', area: '#N/A', subArea: 'Other', severity: 'N/A' },
];

test('pick-lists offer the workbook values (N/A left out) first, then the prototype\'s extras, and the sub areas that belong to the chosen area', () => {
  const o = m.classificationOptions(ISSUES, 'Billing');
  const startsWith = (list, head) => assert.deepEqual(list.slice(0, head.length), head);
  startsWith(o.sources, ['Customer']);
  startsWith(o.ttCategories, ['Complaints', 'Fixed_QA']);
  startsWith(o.areas, ['Billing', 'Network']);
  startsWith(o.subAreas, ['Payment', 'Refund']);
  assert.ok(o.sources.includes('Outage Mgmt System') && o.severities.includes('3-Medium'), 'the prototype\'s Source and Severity values are offered');
  assert.ok(o.subAreas.includes('Bill Dispute') && !o.subAreas.includes('Call Drop'), 'the prototype\'s Billing sub areas are added, other areas\' are not');
  for (const list of [o.sources, o.ttCategories, o.areas, o.subAreas, o.severities]) assert.equal(new Set(list).size, list.length, 'no value twice');
  assert.deepEqual(m.classificationOptions(ISSUES, undefined).subAreas, []);
});

test('severity: the issue\'s own while Area and Sub Area are unchanged; a changed pair gives what every issue in it agrees on, else nothing', () => {
  const [a] = ISSUES;
  assert.equal(m.severityFor(ISSUES, a, 'Billing', 'Payment'), 'Critical');
  assert.equal(m.severityFor(ISSUES, a, 'Network', 'Slow'), 'Minor', 'C and D agree');
  assert.equal(m.severityFor([...ISSUES, { name: 'F', area: 'Network', subArea: 'Slow', severity: 'Critical' }], a, 'Network', 'Slow'), undefined, 'they disagree: unknown stays unknown');
  assert.equal(m.severityFor(ISSUES, a, 'Nowhere', 'Nothing'), undefined);
  assert.equal(m.severityFor(ISSUES, ISSUES[4], undefined, 'Other'), undefined, 'N/A severity is not a severity');
});

test('attachments: any number and any type are accepted, and the same file picked twice is kept once', () => {
  const t = '2026-12-07T10:00:00Z';
  const one = m.addAttachments([], [{ name: 'a.pdf', size: 10 }, { name: 'b.eml', size: 20 }, { name: 'c.xls', size: 3_000_000 }], t);
  assert.equal(one.length, 3, 'no type or size limit');
  const two = m.addAttachments(one, [{ name: 'a.pdf', size: 10 }, { name: 'a.pdf', size: 11 }], t);
  assert.deepEqual(two.map((x) => `${x.name}:${x.size}`), ['a.pdf:10', 'b.eml:20', 'c.xls:3000000', 'a.pdf:11']);
});
