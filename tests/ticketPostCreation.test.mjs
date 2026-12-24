// The submitted ticket's page (CBU): what it shows of the ticket, taking ownership, and re-fetching the network details. The actions are run for real against recorded writes; expectations are written
// from the requirement, not from the code.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { boot, load, close } from './harness.mjs';

const D = '/src/modules/trouble-ticketing-complaints/';
let model, records, actions, dash;
before(async () => {
  await boot();
  [model, records, actions, dash] = await Promise.all([load(`${D}screens/ticketDetailModel.ts`), load(`${D}ticketRecordsModel.ts`), load(`${D}screens/ticketDetailActions.ts`), load(`${D}ticketDashboardModel.ts`)]);
});
after(close);

const read = (f) => fs.readFileSync(`src/modules/trouble-ticketing-complaints/screens/${f}`, 'utf8');
const base = { ticketId: 'TT-1', customerId: 'C-1', status: 'Not Solved', category: 'Mobile Complaints', queue: 'Complaints Team', priority: '3-Medium', assignedTo: null, createdAt: '2026-12-22T08:00:00Z' };

/** The page's actions over recorded writes; `fail` makes the ticket update fail as a back end would. */
function run(ticket, { canChange = true, fail = false } = {}) {
  const updates = [], created = [], toasts = [], results = [];
  let busy = false;
  const s = {
    updateRecord: async (_k, _f, id, patch) => { if (fail) throw new Error('down'); await new Promise((r) => setTimeout(r, 5)); updates.push([id, patch]); },
    createRecord: async (kind, rec) => { created.push([kind, rec]); },
    pushToast: (tone, text) => toasts.push([tone, text]),
  };
  const guard = async (fn) => { if (busy) return false; busy = true; try { await fn(); return true; } catch { toasts.push(['error', 'failed']); return false; } finally { busy = false; } };
  const a = actions.createTicketActions({ ticket, s, notes: [], activities: [], attachments: [], openActivities: [], terminal: false, withinReopenWindow: false, canChange, guard });
  return { a, updates, created, toasts, results };
}

test('the classification shown is the submitted one; a value the ticket does not hold says so', () => {
  const t = { ...base, actualIssue: 'Cannot make calls while roaming.', ttCategory: 'Complaint', area: 'Roaming - Calls', subArea: 'Calls' };
  const map = (x) => Object.fromEntries(model.issueClassificationRows(x).map((r) => [r.label, r.value]));
  assert.deepEqual(map(t), { 'Actual Issue': 'Cannot make calls while roaming.', 'TT Category': 'Complaint', Area: 'Roaming', 'Sub-Area': 'Calls' });
  assert.deepEqual(map(base), { 'Actual Issue': 'Not Available', 'TT Category': 'Not Available', Area: 'Not Available', 'Sub-Area': 'Not Available' });
});

test('nothing leaves the page: each row the Issue Details omit is in the header, the customer card or the classification', () => {
  const header = read('TicketHeaderCard.tsx'), card = read('TicketCustomerCard.tsx');
  const where = { 'Service Type': header, Source: header, Severity: header, 'Service MSISDNs': card };
  const inClassification = ['TT Category', 'Area', 'Sub Area'];
  for (const label of model.SHOWN_ELSEWHERE) {
    if (inClassification.includes(label)) continue;
    assert.ok(where[label], label);
    assert.match(where[label], label === 'Service MSISDNs' ? /aria-label="Ticket MSISDNs"/ : new RegExp(`<Fact label="${label}">`), label);
  }
  for (const label of ['Priority', 'Severity', 'Assigned Team', 'Current Owner', 'Date Opened', 'Source']) assert.match(header, new RegExp(`<Fact label="${label}">`), label);
});

test('the guide\'s answers, checks and actions show on the ticket as timelines, as recorded and in order; a check that never ran is not listed', async () => {
  const { TicketInteractionCard } = await load(`${D}screens/TicketInteractionCard.tsx`);
  const { evidenceSections } = await load('/src/components/patterns/guideEvidenceModel.ts');
  const e = {
    diagnostics: { results: [{ check: 'Barring', result: 'None', status: 'Pass' }, { check: 'Outage', result: '', status: 'Manual check' }, { check: 'Balance', result: '', status: 'Checking' }] },
    probes: [{ question: 'Correct SIM?', answer: 'Yes' }],
    actions: [{ action: 'Restart', status: 'Completed' }, { action: 'Latch', status: 'Unable to Complete', reason: 'No signal' }],
  };
  assert.deepEqual(evidenceSections(e).map((x) => [x.key, x.entries.map((i) => [i.title, i.tag, i.text || undefined, i.at, i.tone])]), [
    ['probing', [['Correct SIM?', undefined, 'Yes', undefined, 'pass']]],
    ['checks', [['Barring', 'Pass', 'None', undefined, 'pass'], ['Outage', 'Manual check', undefined, undefined, 'pass']]],
    ['guided', [['Restart', 'Completed', undefined, undefined, 'pass'], ['Latch', 'Unable to Complete', 'No signal', undefined, 'fail']]],
  ]);
  const card = (troubleshooting, showGuide = true) => renderToStaticMarkup(React.createElement(TicketInteractionCard, { ticket: { ...base, troubleshooting }, showGuide }));
  for (const text of ['Customer Probing (1)', 'System Checks (2)', 'Guided Troubleshooting (2)']) assert.ok(card(e).includes(text), text);
  assert.ok(!card(e, false).includes('Customer Probing'), 'not shown where the guide is not');
  assert.ok(!card({ probes: [], actions: [] }).includes('Troubleshooting Information'), 'a guide that recorded nothing adds no section');
});

test('the current stage: waiting for an owner, then resolution once owned, none when finished; nothing to come is Completed', () => {
  const now = Date.parse('2026-12-22T09:00:00Z');
  const log = (over) => records.workflowLog({ ...base, slaDueAt: '2026-12-23T08:00:00Z', ...over }, [], now);
  assert.equal(records.currentStepId(log({})), 'assign');
  assert.equal(records.currentStepId(log({ status: 'Assigned', assignedTo: 'X', assignedAt: '2026-12-22T08:30:00Z' })), 'end');
  assert.equal(records.currentStepId(log({ status: 'Closed', assignedTo: 'X', assignedAt: '2026-12-22T08:30:00Z', closedAt: '2026-12-22T08:50:00Z' })), undefined);
  assert.equal(records.currentStepId(log({ status: 'Cancelled' })), undefined);
  for (const s of log({}).filter((x) => !x.at)) assert.equal(s.status, 'Pending', s.name);
});

test('the current stage over every seeded ticket: an open one is at exactly one stage, a finished one at none', () => {
  const all = JSON.parse(fs.readFileSync('public/mock-data/trouble-tickets.json', 'utf8'));
  const now = Date.parse('2026-12-22T09:00:00Z');
  for (const t of all) {
    const id = records.currentStepId(records.workflowLog(t, [], now));
    if (t.status === 'Closed' || t.status === 'Cancelled') assert.equal(id, undefined, t.ticketId);
    else assert.ok(id, t.ticketId);
  }
});

test('Assign to Me: the owner and status change, and the change is on the history and the audit trail', async () => {
  const { a, updates, created, toasts } = run(base);
  assert.equal(await a.assignToMe(), true);
  assert.equal(updates.length, 1);
  assert.equal(updates[0][1].assignedTo, 'Current Agent');
  assert.equal(updates[0][1].status, 'Assigned');
  assert.ok(updates[0][1].assignedAt);
  assert.match(updates[0][1].activities.at(-1).description, /assigned to Current Agent/);
  assert.deepEqual(created.filter(([k]) => k === 'audit-trail').map(([, x]) => x.fieldModified), ['Assignment', 'Status']);
  assert.equal(toasts.at(-1)[0], 'success');
});

test('Assign to Me: a role that may not change the ticket, a finished ticket and a failed call leave the owner alone; two clicks are one request', async () => {
  for (const [ticket, opts] of [[base, { canChange: false }], [{ ...base, status: 'Closed' }, {}], [base, { fail: true }]]) {
    const r = run(ticket, opts);
    await r.a.assignToMe();
    assert.equal(r.updates.length, 0);
    assert.equal(r.created.length, 0);
    assert.deepEqual(r.toasts.map(([tone]) => tone), ['error']);
  }
  const r = run(base);
  await Promise.all([r.a.assignToMe(), r.a.assignToMe()]);
  assert.equal(r.updates.length, 1);
});

test('re-fetched network details are added to the saved ones, never over them; a failed save says so', async () => {
  const cap = (retrievedAt) => ({ system: 'IN', identifier: '+97455512001', retrievedAt, mode: 'Manual', fields: {} });
  const held = { ...base, networkDetails: [cap('2026-12-22T08:10:00Z')] };
  const r = run(held);
  await r.a.saveNetworkDetails([cap('2026-12-22T09:00:00Z')]);
  assert.deepEqual(r.updates[0][1].networkDetails.map((c) => c.retrievedAt), ['2026-12-22T08:10:00Z', '2026-12-22T09:00:00Z']);
  assert.equal(await run(held, { fail: true }).a.saveNetworkDetails([cap('2026-12-22T09:00:00Z')]), false);
  const tab = read('TicketNetworkDetailsTab.tsx');
  assert.match(tab, /services\.length === 1 \? services\[0\] : ''/, 'with several numbers none is chosen for the agent');
  assert.match(tab, /\(await save\(fetched\)\) !== false\) setFetched\(null\)/, 'an unsaved fetch is kept when the save fails');
  assert.match(tab, /listEntities<ExternalSystemRecord>\('external-system-data', \{ fresh: true \}\)/);
});

test('EBU tickets keep their own layout; every approved tab stays, in order', () => {
  assert.deepEqual(['Enterprise (EBU)', 'Consumer', 'Consumer (HRN)', undefined].map(dash.businessUnitOf), ['EBU', 'CBU', 'CBU', undefined]);
  const page = read('TicketDetail.tsx');
  assert.match(page, /\{ebu \? \(\s*<TicketOverviewCard ticket=\{ticket\} \/>/);
  assert.match(page, /management=\{!ebu\}/);
  assert.match(page, /refetchNetwork=\{ebu \? undefined :/);
  assert.deepEqual([...page.matchAll(/^\s+(?:\{ )?key: '[a-z]+',\s*label: '([^']+)'/gm)].map((x) => x[1]), ['Issue Details', 'Ticket Lifecycle', 'Interaction Details', 'Other Tickets', 'Overview & Network Details', 'Attachments', 'Activities', 'Notes', 'Communication', 'ITSM', 'WFM', 'Escalation', 'Resolution & Feedback', 'SLA & Team Time', 'Audit & Logs'], 'the four ticket sections, then the eleven P4 tabs in the brief\'s order');
  assert.match(page, /flushSync\(\(\) => setActiveTab\('overview'\)\);\s*network\.current\?\.refetch\(\);/, 'Re-fetch Network opens the section it fetches in, whichever is open');
});

// BRSD SLA-01.4: duration, due time, elapsed and remaining time, and the breach, worked from the ticket's own times.
test('SLA position: elapsed and remaining while open, overdue by how much when breached, time taken once closed, unknown stays unknown', () => {
  const t0 = Date.parse('2026-12-22T10:00:00Z');
  const open = { createdAt: '2026-12-22T10:00:00Z', slaTargetHours: 24, slaDueAt: '2026-12-23T10:00:00Z' };
  const half = model.slaPosition(open, t0 + 6 * 3600e3 + 30 * 60e3);
  assert.equal(half.durationHours, 24);
  assert.equal(model.formatSpan(half.elapsedMs), '6h 30m');
  assert.equal(model.formatSpan(half.remainingMs), '17h 30m');
  assert.equal(half.breached, false);
  const late = model.slaPosition(open, t0 + 26 * 3600e3);
  assert.equal(late.breached, true);
  assert.equal(model.formatSpan(-late.remainingMs), '2h 0m');
  const exactly = model.slaPosition(open, t0 + 24 * 3600e3);
  assert.equal(exactly.breached, false, 'at the due time it is not yet overdue');
  const closed = model.slaPosition({ ...open, closedAt: '2026-12-22T16:00:00Z' }, t0 + 99 * 3600e3);
  assert.equal(closed.finished, true);
  assert.equal(model.formatSpan(closed.elapsedMs), '6h 0m', 'a closed ticket stops its clock');
  const none = model.slaPosition({}, t0);
  assert.equal(none.elapsedMs, undefined);
  assert.equal(none.remainingMs, undefined);
  assert.equal(none.breached, false);
  assert.equal(model.formatSpan(2 * 86400e3 + 3 * 3600e3 + 5 * 60e3), '2d 3h 5m');
  assert.equal(model.formatSpan(-5), '0m');
});

// BRSD ATT-03.2: download is offered for every attachment whatever the ticket's status; a file with no held content cannot be downloaded.
test('attachment download is on the tab for open and closed tickets', () => {
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketAttachmentsTab.tsx', 'utf8');
  assert.match(src, /Download \{a\.name\}/);
  assert.match(src, /disabled=\{!held\}/);
  assert.doesNotMatch(src, /terminal[^\n]*Download|Download[^\n]*terminal/, 'download is not gated on the ticket being open');
});
