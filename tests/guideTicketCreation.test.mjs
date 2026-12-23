// The guide's ticket creation screen against the BRSD (CRE-03, ASC-01): the duplicate check before creating, and the interaction's troubleshooting shown as it goes to the ticket.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { boot, load, close } from './harness.mjs';
import { storeApi } from './storeTesting.mjs';

globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};
let wrap;
before(async () => {
  ({ wrap } = await storeApi());
  await boot();
});
after(close);

const DAY = 86400000;
const NOW = Date.UTC(2026, 11, 22);
const ticket = (o) => ({ ticketId: 'TT-1', customerId: 'CUST-1', status: 'Open', category: 'Mobile Complaints', area: 'Data', msisdns: ['55512001'], closedAt: null, ...o });
const base = { customerId: 'CUST-1', serviceType: 'Mobile Complaints', area: 'Data', subArea: 'Mobile Internet', msisdns: ['55512001'], now: NOW };

async function rules() {
  const { DEFAULT_TICKET_RULES } = await load('/src/workspace/support/createTicketModel.ts');
  return DEFAULT_TICKET_RULES;
}

test('an open ticket for the same customer, service type, area and number is a duplicate, whether it stores the Area alone or joined with its Sub-Area', async () => {
  const { guideDuplicates } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const r = await rules();
  const existing = [ticket({ ticketId: 'TT-A', area: 'Data' }), ticket({ ticketId: 'TT-B', area: 'Data - Mobile Internet' })];
  const out = guideDuplicates({ ...base, existing, rules: r });
  assert.deepEqual(out.open.map((t) => t.ticketId).sort(), ['TT-A', 'TT-B']);
  assert.equal(out.reopenable.length, 0);
});

test('a ticket that differs on customer, service type, area or number, or that is cancelled, is not a duplicate (no false positives)', async () => {
  const { guideDuplicates } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const r = await rules();
  const existing = [
    ticket({ ticketId: 'other-customer', customerId: 'CUST-2' }),
    ticket({ ticketId: 'other-type', category: 'Fixed/5G Complaints' }),
    ticket({ ticketId: 'other-area', area: 'Billing' }),
    ticket({ ticketId: 'other-number', msisdns: ['55599999'] }),
    ticket({ ticketId: 'cancelled', status: 'Cancelled' }),
  ];
  const out = guideDuplicates({ ...base, existing, rules: r });
  assert.deepEqual(out, { open: [], reopenable: [] });
});

test('a ticket closed inside the reopen window is offered for reopening, one closed before it is not, and neither blocks the new ticket', async () => {
  const { guideDuplicates } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const r = await rules();
  const days = r.duplicateCheck.reopenWindowDays;
  const existing = [
    ticket({ ticketId: 'recent', status: 'Closed', closedAt: new Date(NOW - (days - 1) * DAY).toISOString() }),
    ticket({ ticketId: 'old', status: 'Closed', closedAt: new Date(NOW - (days + 1) * DAY).toISOString() }),
  ];
  const out = guideDuplicates({ ...base, existing, rules: r });
  assert.deepEqual(out.reopenable.map((t) => t.ticketId), ['recent']);
  assert.equal(out.open.length, 0);
});

test('the duplicate notice links each open ticket and says it cannot be created again; a reopenable one is pointed to for reopening', async () => {
  const { DuplicateNotices } = await load('/src/modules/trouble-tickets/TicketCreationSections.tsx');
  const open = renderToStaticMarkup(wrap(React.createElement(DuplicateNotices, { duplicates: { open: [ticket({ ticketId: 'TT-7' })], reopenable: [] }, reopenWindowDays: 7, onView: () => {} })));
  assert.match(open, /another cannot be created/);
  assert.match(open, /TT-7/);
  assert.match(open, /View Ticket/);
  assert.match(open, /escalate it with a reason/);
  const reopen = renderToStaticMarkup(wrap(React.createElement(DuplicateNotices, { duplicates: { open: [], reopenable: [ticket({ ticketId: 'TT-8', status: 'Closed' })] }, reopenWindowDays: 7, onView: () => {} })));
  assert.match(reopen, /closed in the last 7 days/);
  assert.doesNotMatch(reopen, /cannot be created/);
  assert.equal(renderToStaticMarkup(wrap(React.createElement(DuplicateNotices, { duplicates: { open: [], reopenable: [] }, reopenWindowDays: 7, onView: () => {} }))), '');
});

test('the captured troubleshooting is listed as it goes to the ticket: probing, system checks, guided actions and the external-system count', async () => {
  const { TroubleshootingCaptured } = await load('/src/modules/trouble-tickets/TicketCreationSections.tsx');
  const evidence = {
    outcome: 'Not Resolved',
    probes: [{ question: 'Is the signal weak?', answer: 'Weak signal' }],
    diagnostics: { ranAt: '', results: [{ check: 'SIM state', result: 'Active', status: 'Pass' }] },
    actions: [{ action: 'Restart the handset', status: 'Completed', reason: 'Done' }],
  };
  const out = renderToStaticMarkup(wrap(React.createElement(TroubleshootingCaptured, { evidence, externalCount: 2 })));
  for (const text of ['Customer Probing (1)', 'System Checks (1)', 'Guided Troubleshooting (1)', 'Is the signal weak?', 'Weak signal', 'SIM state', 'Restart the handset', '>Done<', 'Not Resolved', '2 saved with the interaction']) assert.ok(out.includes(text), text);
  const none = renderToStaticMarkup(wrap(React.createElement(TroubleshootingCaptured, { evidence: { ...evidence, probes: [], actions: [], diagnostics: undefined }, externalCount: 0 })));
  assert.match(none, /No probing answers were recorded/);
  assert.match(none, /No details were retrieved from external systems/);
});

// ---- CRE-07.1 priority matrix, ASG-01/02/07/12 assignment ----------------------------------------------------------------------------
test('priority: the default matrix is the AS-IS baseline; a row may name more dimensions; an unknown value never matches a condition (CRE-07.1)', async () => {
  const { derivePriority, DEFAULT_TICKET_RULES } = await load('/src/workspace/support/createTicketModel.ts');
  const m = DEFAULT_TICKET_RULES.priorityMatrix;
  assert.equal(derivePriority(m, { segment: 'Enterprise Gold' }), '1-ASAP');
  assert.equal(derivePriority(m, { segment: 'Consumer HRN' }), '2-High');
  assert.equal(derivePriority(m, { segment: 'Consumer' }), '3-Medium');
  assert.equal(derivePriority(m, {}), '3-Medium', 'no segment: the fallback, not a match');
  const wide = { fallback: '4-Low', rows: [{ when: { serviceType: 'Fixed/5G Complaints', language: 'Arabic', nationality: 'Qatari' }, priority: '2-High' }, ...m.rows] };
  assert.equal(derivePriority(wide, { serviceType: 'Fixed/5G Complaints', language: 'arabic', nationality: 'Qatari', segment: 'Consumer' }), '2-High');
  assert.equal(derivePriority(wide, { serviceType: 'Fixed/5G Complaints', language: 'English', nationality: 'Qatari', segment: 'Consumer' }), '4-Low', 'every named condition must hold');
  assert.equal(derivePriority(wide, { segment: 'Enterprise' }), '1-ASAP', 'rows are read in order');
});

test('assignment: the first rule that holds names the queue, else the issue\'s routed queue, else the fallback; the team follows the queue; status and sub-status are the configured ones (ASG-01/02/07/12)', async () => {
  const { assignTicket, DEFAULT_TICKET_RULES } = await load('/src/workspace/support/createTicketModel.ts');
  const a = { ...DEFAULT_TICKET_RULES.assignment, rows: [{ when: { ttCategory: 'Complaints', area: 'Roaming' }, queue: 'Network Team (OWOI)' }] };
  const hit = assignTicket(a, { ttCategory: 'Complaints', area: 'roaming', language: 'Arabic' }, 'Collections Queue');
  assert.deepEqual([hit.queue, hit.viaRule, hit.teamName], ['Network Team (OWOI)', true, 'Network Team (OWOI)'], 'a rule wins over the routed queue');
  const routed = assignTicket(a, { ttCategory: 'Complaints', area: 'Billing' }, 'Collections Queue');
  assert.deepEqual([routed.queue, routed.viaRule], ['Collections Queue', true]);
  const none = assignTicket(a, { ttCategory: 'Complaints', area: 'Billing' });
  assert.deepEqual([none.queue, none.viaRule, none.teamName], [a.genericQueue, false, a.genericQueue], 'nothing matches: the fallback queue');
  assert.deepEqual([none.status, none.subStatus], [a.onQueue.status, 'Unassigned']);
  const blank = assignTicket({ ...a, rows: [{ when: { area: '' }, queue: 'FL Agents' }] }, { area: '' });
  assert.equal(blank.queue, a.genericQueue, 'a blank value never matches a blank condition');
});

test('the guide ticket takes its priority, queue, team and sub-status from the rules (CRE-07.1, ASG-01/02/07/12), and a guide whose issues disagree on routing is not routed', async () => {
  const eng = await load('/src/modules/trouble-tickets/troubleshootingEngine.ts');
  const { buildGuideTicket } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const { DEFAULT_TICKET_RULES } = await load('/src/workspace/support/createTicketModel.ts');
  const fs = await import('node:fs');
  const records = JSON.parse(fs.readFileSync('public/config/troubleshooting-catalogue.json', 'utf8')).records;
  const record = { ...records.find((r) => r.id === 'TT-338') };
  const draft = { ...eng.newDraft(record, 'CUST-1', '+97455512001', 'AG-1', new Date('2026-12-22T08:00:00Z')), outcome: 'Not Resolved' };
  const form = { msisdns: ['+97455512001'], description: 'd', language: 'English', attachments: [] };
  const build = (over) => buildGuideTicket({ ticketId: 'TT-1', record, draft, form, lines: [], fixed: false, customer: { segment: 'Enterprise', nationality: 'Qatari' }, accountNumber: 'A', networkDetails: [], actor: 'AG-1', ...over });
  const plain = build({});
  assert.equal(plain.priority, '1-ASAP');
  assert.equal(plain.queue, DEFAULT_TICKET_RULES.assignment.genericQueue);
  assert.equal(plain.teamName, plain.queue);
  assert.equal(plain.subStatus, 'Unassigned');
  const routed = build({ issues: [{ name: 'x', summary: record.summary, subSummary: record.subSummary, routing: 'collections' }] });
  assert.equal(routed.queue, 'Collections Queue');
  assert.equal(routed.teamName, 'Collections Queue');
  const split = build({ issues: [{ name: 'x', summary: record.summary, subSummary: record.subSummary, routing: 'collections' }, { name: 'y', summary: record.summary, subSummary: record.subSummary, routing: 'number-management' }] });
  assert.equal(split.queue, DEFAULT_TICKET_RULES.assignment.genericQueue, 'two routings for one guide: unknown, not guessed');
  const custom = build({ rules: { ...DEFAULT_TICKET_RULES, priorityMatrix: { fallback: '4-Low', rows: [] }, assignment: { ...DEFAULT_TICKET_RULES.assignment, rows: [{ when: { area: record.area }, queue: 'Field Engineering' }], onQueue: { status: 'Not Solved', subStatus: 'Awaiting Pickup' } } } });
  assert.deepEqual([custom.priority, custom.queue, custom.subStatus], ['4-Low', 'Field Engineering', 'Awaiting Pickup']);
});

test('a document is mandatory only where a configured rule names the ticket, and the form stops the submit without one (CRE-06.4)', async () => {
  const { mandatoryAttachments, DEFAULT_TICKET_RULES } = await load('/src/workspace/support/createTicketModel.ts');
  const { validateTicketForm } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  assert.deepEqual(DEFAULT_TICKET_RULES.attachmentRules, [], 'no row is invented');
  const rules = [{ when: { area: 'Roaming', subArea: 'Data' }, document: 'Roaming bill' }, { when: {}, document: 'never' }];
  assert.deepEqual(mandatoryAttachments(rules, { area: 'roaming', subArea: 'DATA' }).map((r) => r.document), ['Roaming bill']);
  assert.deepEqual(mandatoryAttachments(rules, { area: 'Roaming' }), [], 'a missing value never matches');
  assert.deepEqual(mandatoryAttachments(rules, {}), []);
  const form = { fields: [], msisdns: [], available: [], description: 'd', language: 'English', fixed: false, serviceLocation: '', requiredDocuments: ['Roaming bill'] };
  assert.match(validateTicketForm({ ...form, attachments: 0 }).attachments, /Roaming bill/);
  assert.equal(validateTicketForm({ ...form, attachments: 1 }).attachments, undefined, 'attaching removes the error');
  assert.equal(validateTicketForm({ ...form, requiredDocuments: [], attachments: 0 }).attachments, undefined);
});

test('the resolver answers the templates\u2019 own wording (Plan, Account #, current balance, spend limit, barring) from a real customer, over every customer', async () => {
  await boot();
  const c360 = await load('/src/engines/customer360Engine.ts');
  const { makePreviewResolver } = await load('/src/workspace/customer360/queryFlow/previewFieldResolver.ts');
  const { listCustomerServices } = await load('/src/engines/customerServicesEngine.ts');
  const sourcesOf = (d) => ({ accounts: d.accounts, installedAssets: d.installedAssets, gigahome: d.gigahomeSubscriptions ?? d.gigahome ?? [], iptvBundles: d.iptvBundles ?? [], smartDevices: d.smartDevices ?? [] });
  const ids = (await c360.searchCustomers('CUST-')).map((r) => r.customer.customerId);
  assert.ok(ids.length > 5, 'many customers, not one');
  let withPlan = 0;
  let postpaid = 0;
  let nonPostpaidLimits = 0;
  for (const id of ids) {
    const data = await c360.getCustomer360(id);
    if (!data) continue;
    const services = listCustomerServices(data.customer, sourcesOf(data));
    for (const service of services.slice(0, 3)) {
      const r = makePreviewResolver({ data, service, services, now: '2026-12-22T00:00:00Z' });
      // Same answer under the template's wording as under the resolver's own.
      assert.equal(r.resolveField('Plan'), r.resolveField('Plan Name'));
      assert.equal(r.resolveField('Account #'), r.resolveField('Account Number'));
      assert.equal(r.resolveField('Account ID'), r.resolveField('Account Number'));
      if (r.resolveField('Plan')) withPlan++;
      const limit = r.resolveField('SPEND LIMIT (Postpaid)');
      if (service.category === 'Postpaid') postpaid++;
      else if (limit !== undefined) nonPostpaidLimits++;
    }
  }
  assert.ok(withPlan > 0 && postpaid > 0, 'the population has plans and postpaid lines to test against');
  assert.equal(nonPostpaidLimits, 0, 'a spend limit is never shown for a service that is not postpaid');
});

// The dedicated section: callback time and the entries the records cannot answer, written into the Description and read back from it.
test('a value entered in Issue-Specific Details is written into its Description line and read back; the other lines are untouched', async () => {
  const m = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const fields = ['MSISDN', 'Handset Model', 'Preferred Time for Callback', 'Comments'].map((label, i) => ({ id: `f${i}`, label, type: 'text', required: i > 0, sourceLine: label }));
  const start = m.descriptionFromTemplate(fields, { f0: '55512001' });
  const next = m.withTemplateValue(start, fields, 'f2', '2026-12-23 14:30');
  assert.equal(next, ['MSISDN: 55512001', 'Handset Model:', 'Preferred Time for Callback: 2026-12-23 14:30', 'Comments:'].join('\n'));
  assert.deepEqual(m.templateValuesOf(next, fields), { f0: '55512001', f1: '', f2: '2026-12-23 14:30', f3: '' });
  // A line the agent took out stays out.
  const trimmed = start.split('\n').filter((l) => !l.startsWith('Handset')).join('\n');
  assert.doesNotMatch(m.withTemplateValue(trimmed, fields, 'f3', 'x'), /Handset/);
  // Multi-line text keeps its lines.
  assert.equal(m.templateValuesOf(m.withTemplateValue(start, fields, 'f3', 'one\ntwo'), fields).f3, 'one\ntwo');
  for (const label of ['Preferred Time for Callback', 'Preferred Time of Call-back', 'preferred time for callback']) assert.equal(m.isCallbackTimeField({ label }), true, label);
  for (const label of ['Comments', 'Preferred Language']) assert.equal(m.isCallbackTimeField({ label }), false, label);
});

test('the Create Ticket step shows the Issue-Specific Details section, in template order (the callback time is a single field) and every line is entered there', async () => {
  const fs = await import('node:fs');
  const step = fs.readFileSync('src/modules/trouble-tickets/TicketCreationStep.tsx', 'utf8');
  assert.match(step, /<IssueSpecificDetails/);
  const sections = fs.readFileSync('src/modules/trouble-tickets/TicketCreationSections.tsx', 'utf8');
  assert.doesNotMatch(sections, /isCallbackTimeField/, 'the callback time is one plain field, like the template\'s others');
  assert.match(sections, /<DateInput[^>]*format="iso"/);
  assert.doesNotMatch(sections, /type="datetime-local"/, 'the app\'s own date and time pickers, not a native one');
});

test('the Create Ticket draft status says when it was saved, and that nothing is saved before anything is entered', async () => {
  const { draftSaveLabel } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const fmt = (iso) => iso.slice(11, 16);
  assert.equal(draftSaveLabel({ ticketForm: { language: 'English' }, updatedAt: '2026-12-23T10:05:00Z' }, fmt), 'Draft saved at 10:05');
  assert.match(draftSaveLabel({ updatedAt: '2026-12-23T10:05:00Z' }, fmt), /not saved yet/);
});

test('duplicate dialog actions: each is offered by the existing ticket\'s own status, age, owner and the role, and says why not', async () => {
  const { duplicateActions } = await load('/src/modules/trouble-tickets/duplicateActionsModel.ts');
  const NOW = Date.UTC(2026, 11, 23);
  const ctx = { canChange: true, isOwner: false, reopenWindowDays: 7, now: NOW };
  const a = (t, c = {}) => duplicateActions(t, { ...ctx, ...c });
  assert.ok(a({ status: 'Assigned' }).open.available, 'open is always there');
  assert.equal(a({ status: 'Assigned' }).escalate.available, true);
  assert.equal(a({ status: 'Escalate' }).escalate.available, false, 'already escalated');
  for (const status of ['Solved', 'Closed', 'Cancelled']) assert.equal(a({ status }).escalate.available, false, status);
  assert.equal(a({ status: 'Closed', closedAt: new Date(NOW - 3 * 864e5).toISOString() }).reopen.available, true);
  assert.match(a({ status: 'Closed', closedAt: new Date(NOW - 9 * 864e5).toISOString() }).reopen.reason, /more than 7 days/);
  assert.match(a({ status: 'Assigned' }).reopen.reason, /Only a Closed ticket/);
  assert.equal(a({ status: 'Closed' }).reopen.available, false, 'no close time: unknown stays unknown');
  assert.equal(a({ status: 'Assigned', assignedTo: 'Current Agent' }, { isOwner: true }).edit.available, true);
  assert.match(a({ status: 'Assigned', assignedTo: 'Someone Else' }).edit.reason, /Someone Else/);
  assert.match(a({ status: 'Not Solved' }).edit.reason, /no owner/);
  assert.equal(a({ status: 'Closed' }, { isOwner: true }).edit.available, false);
  const ro = a({ status: 'Assigned', assignedTo: 'Current Agent' }, { canChange: false, isOwner: true });
  assert.deepEqual([ro.reopen.available, ro.edit.available, ro.escalate.available, ro.open.available], [false, false, false, true]);
  const src = (await import('node:fs')).readFileSync('src/modules/trouble-tickets/TicketCreationSections.tsx', 'utf8');
  assert.match(src, /Cancel Creation/);
  assert.match(src, /Open Existing Ticket/);
});

test('bulk MSISDN entry: every number is added or accounted for, by kind - nothing is accepted or dropped silently', async () => {
  const m = await load('/src/workspace/support/createTicketModel.ts');
  const lines = [{ ref: 'a', identifier: '+97455512001', label: 'x' }, { ref: 'b', identifier: '+97455512002', label: 'y' }, { ref: 'c', identifier: '+97455512003', label: 'z' }];
  const text = '55512001; 55512002\n55512002\t12345,abc 999\n+974 5551 9999,55512003';
  const r = m.classifyBulkNumbers(text, lines, ['c']);
  assert.deepEqual(r.added.map((l) => l.ref), ['a', 'b']);
  assert.deepEqual(r.alreadySelected.map((l) => l.ref), ['c']);
  assert.deepEqual(r.repeated, ['55512002']);
  assert.deepEqual(r.invalid, ['12345', 'abc 999']);
  assert.deepEqual(r.notOnAccount, ['+974 5551 9999']);
  const tokens = r.added.length + r.alreadySelected.length + r.repeated.length + r.invalid.length + r.notOnAccount.length;
  assert.equal(tokens + r.otherService.length, 7, 'conservation: every token of the input is in exactly one kind');
  assert.equal(m.bulkSummary(r).length, 5);
  const other = m.classifyBulkNumbers('55512009', lines, [], [...lines, { ref: 'd', identifier: '+97455512009', label: 'fibre' }]);
  assert.deepEqual([other.otherService, other.notOnAccount], [['55512009'], []], 'on the account but another kind of service is said so, not "not on account"');
  assert.deepEqual(m.bulkSummary(m.classifyBulkNumbers('', lines, [])), []);
  const drawer = (await import('node:fs')).readFileSync('src/workspace/support/SelectMsisdnsDrawer.tsx', 'utf8');
  assert.match(drawer, /Upload a List/);
  assert.match(drawer, /file\.text\(\)/);
});

test('assignment: a rule naming a person assigns to them (Assigned / Assigned), a queue rule or the fallback gives the queue status', async () => {
  const { assignTicket, DEFAULT_TICKET_RULES } = await load('/src/workspace/support/createTicketModel.ts');
  const rules = { ...DEFAULT_TICKET_RULES.assignment, rows: [{ when: { area: 'Data' }, queue: 'Data Team', user: 'Sara' }, { when: { area: 'Voice' }, queue: 'Voice Team' }] };
  assert.deepEqual(assignTicket(rules, { area: 'Data' }), { queue: 'Data Team', viaRule: true, teamName: 'Data Team', status: 'Assigned', subStatus: 'Assigned', assignedTo: 'Sara' });
  const q = assignTicket(rules, { area: 'Voice' });
  assert.deepEqual([q.queue, q.status, q.subStatus, q.assignedTo], ['Voice Team', 'Not Solved', 'Unassigned', undefined]);
  const generic = assignTicket(rules, { area: 'Other' });
  assert.deepEqual([generic.queue, generic.viaRule, generic.assignedTo], [rules.genericQueue, false, undefined]);
  const cfg = JSON.parse((await import('node:fs')).readFileSync('public/config/ticket-rules.json', 'utf8'));
  assert.deepEqual(cfg.assignment.onUser, { status: 'Assigned', subStatus: 'Assigned' });
});

test('a draft reloaded from the browser says which attachments must be attached again, and they do not count toward a mandatory document', () => {
  const src = readFileSync('src/modules/trouble-tickets/TicketCreationStep.tsx', 'utf8');
  assert.match(src, /lostAttachments = attachments\.filter\(\(a\) => !a\.fileId \|\| !documentFileOf\(a\.fileId\)\)/);
  assert.match(src, /attachments: heldAttachments/);
  assert.match(src, /must be attached again/);
  assert.match(src, /listed = \[\.\.\.duplicates\.open, \.\.\.duplicates\.reopenable/);
});


test('the Description starts as the Customer Snapshot\'s Relevant Details, every row as "Label: value"; the template lines are kept apart and join it on the ticket', async () => {
  const m = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const rows = [{ label: 'MSISDN', value: '55512001' }, { label: 'Bill Limit', value: 'QAR 1,500' }, { label: 'Last Recharge Date', value: undefined }, { label: 'SIM State', value: '' }];
  assert.equal(m.relevantDetailsText(rows), 'MSISDN: 55512001\nBill Limit: QAR 1,500\nLast Recharge Date: Not available\nSIM State: Not available');
  assert.equal(m.relevantDetailsText(rows, (v) => v.toUpperCase()).split('\n')[1], 'Bill Limit: QAR 1,500');
  assert.equal(m.relevantDetailsText([]), '');
  const f = (id, label) => ({ id, label, type: 'text', required: false });
  const fields = [f('a', 'Country'), f('b', 'City'), f('c', 'Comments')];
  const details = m.withTemplateValue(m.descriptionFromTemplate(fields, {}), fields, 'a', 'Oman');
  assert.equal(m.ticketDescription('MSISDN: 55512001', details, fields), 'MSISDN: 55512001\n\nCountry: Oman', 'only the template lines with a value join the ticket\'s Description');
  assert.equal(m.ticketDescription('', m.descriptionFromTemplate(fields, {}), fields), '');
  const v = m.validateTicketForm({ fields: [{ ...f('a', 'Country'), required: true }], msisdns: [], available: [], description: 'x', details: 'Country:', language: 'English', fixed: false, serviceLocation: '', attachments: 0 });
  assert.match(v.description, /Country/, 'a mandatory template line is checked in Issue-Specific Details, not in the free Description');
  const step = readFileSync('src/modules/trouble-tickets/TicketCreationStep.tsx', 'utf8');
  assert.match(step, /relevantDetailsText\(relevantRows, stripCountryCode\)/);
  assert.match(step, /patch\(\{ details: withTemplateValue\(details, fields, id, v\) \}\)/);
});
