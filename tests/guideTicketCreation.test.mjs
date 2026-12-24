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

test('the captured troubleshooting is listed as it goes to the ticket: probing, system checks and guided actions, with no intro line or external-systems note', async () => {
  const { TroubleshootingCaptured } = await load('/src/modules/trouble-tickets/TicketCreationSections.tsx');
  const evidence = {
    outcome: 'Not Resolved',
    probes: [{ question: 'Is the signal weak?', answer: 'Weak signal' }],
    diagnostics: { ranAt: '', results: [{ check: 'SIM state', result: 'Active', status: 'Pass' }] },
    actions: [{ action: 'Restart the handset', status: 'Completed', reason: 'Done' }],
  };
  const out = renderToStaticMarkup(wrap(React.createElement(TroubleshootingCaptured, { evidence })));
  for (const text of ['Customer Probing (1)', 'System Checks (1)', 'Guided Troubleshooting (1)', 'Is the signal weak?', 'Weak signal', 'SIM state', 'Restart the handset', '>Done<']) assert.ok(out.includes(text), text);
  for (const gone of ['What was captured during the interaction', 'Outcome:', 'external systems']) assert.ok(!out.includes(gone), gone);
  const none = renderToStaticMarkup(wrap(React.createElement(TroubleshootingCaptured, { evidence: { ...evidence, probes: [], actions: [], diagnostics: undefined } })));
  assert.match(none, /No probing answers were recorded/);
  assert.ok(!/external systems/.test(none));
});

test('probing answers and guided actions are timelines like the system checks: the time each was last recorded, its status as a badge, and no time where the log has none', async () => {
  const { TroubleshootingCaptured } = await load('/src/modules/trouble-tickets/TicketCreationSections.tsx');
  const { formatTime } = await load('/src/lib/format.ts');
  const at = (m) => `2026-12-24T10:${m}:00.000Z`;
  const evidence = {
    probes: [{ question: 'Is it weak?', answer: 'Yes' }, { question: 'Not logged?', answer: 'No' }],
    actions: [{ action: 'Restart', status: 'Completed' }, { action: 'Reset', status: 'Unable to Complete', reason: 'Could Not Do It' }],
    activity: [
      { at: at('01'), actor: 'a', event: 'Customer response recorded', value: 'Is it weak?: No' },
      { at: at('02'), actor: 'a', event: 'Customer response changed', value: 'Is it weak?: Yes' },
      { at: at('03'), actor: 'a', event: 'Guided action recorded', value: 'Restart: Completed' },
    ],
  };
  const out = renderToStaticMarkup(wrap(React.createElement(TroubleshootingCaptured, { evidence })));
  for (const label of ['Customer Probing', 'Guided Troubleshooting']) assert.match(out, new RegExp(`<ol class="timeline[^"]*" aria-label="${label}"`), label);
  assert.ok(out.includes(`>${formatTime(at('02'))}<`) && out.includes(`>${formatTime(at('03'))}<`), 'the recorded times');
  assert.ok(!out.includes(`>${formatTime(at('01'))}<`), 'not the time of a replaced answer');
  assert.equal(out.match(/caption-secondary shrink-0/g).length, 2, 'the two unlogged rows show no time');
  assert.match(out, />Completed<\/span>/);
  assert.equal(out.match(/timeline-dot-fail/g).length, 1, 'only the action that could not be done');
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

test('the Create Ticket step shows the Issue-Specific Details section (the template lines are entered there); its date-and-time line is the combined field', async () => {
  const fs = await import('node:fs');
  const step = fs.readFileSync('src/modules/trouble-tickets/TicketCreationStep.tsx', 'utf8');
  assert.match(step, /<IssueSpecificDetails/);
  const sections = fs.readFileSync('src/modules/trouble-tickets/TicketCreationSections.tsx', 'utf8');
  assert.match(sections, /isCallbackTimeField\(f\)/, 'the preferred callback time is the combined Date & Time field');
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
});

test('an Actual Issue picks its own guide: every issue in the catalogue resolves to a guide of that name, an unknown one to none, and the same name prefers the ticket type asked for', async () => {
  const { guideForIssue } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const { issueNameOf } = await load('/src/modules/trouble-tickets/troubleshootingEngine.ts');
  const records = JSON.parse(readFileSync('public/config/troubleshooting-catalogue.json', 'utf8')).records;
  assert.ok(records.length > 10);
  // Whole population: the guide found for a name carries that very name (no false positive), and each name finds one (no false negative).
  for (const r of records) {
    const g = guideForIssue(records, issueNameOf(r), r.ticketType);
    assert.ok(g, issueNameOf(r));
    assert.equal(issueNameOf(g), issueNameOf(r));
    assert.equal(g.ticketType, r.ticketType, 'the same ticket type is preferred');
  }
  assert.equal(guideForIssue(records, 'No such issue anywhere'), undefined);
  assert.equal(guideForIssue(records, '  '), undefined);
});

test('the ticket step refreshes the Issue-Specific Details on a new Actual Issue and shows the chosen one below them', () => {
  const s = readFileSync('src/modules/trouble-tickets/TicketCreationStep.tsx', 'utf8');
  assert.match(s, /const fields = chosenIssue \? chosenGuide\?\.structured\.fields \?\? NO_FIELDS : guideRecord\.structured\.fields/);
  assert.match(s, /patch\(\{ classification: \{ \.\.\.cls, issue: name, template: [^}]*\}, details: undefined \}\)/, 'the typed values of the old issue are dropped');
  assert.match(s, /actualIssue=\{issueNameOf\(record\)\}/);
  const sec = readFileSync('src/modules/trouble-tickets/TicketCreationSections.tsx', 'utf8');
  assert.match(sec, /Actual Issue: /);
});

// ---- Slow Data Performance: the Issue-Specific Details the app can answer ----------------------------------------------------------------
test('Slow Data Performance details: each sourced line is filled from its fact, none is guessed, and every line and question named in the table exists in the catalogue', async () => {
  const { slowDataDetailValues, isSlowDataGuide, SLOW_DATA_SOURCES } = await load('/src/modules/trouble-tickets/issueDetailSources.ts');
  const records = JSON.parse(readFileSync('public/config/troubleshooting-catalogue.json', 'utf8')).records;
  const slow = records.filter(isSlowDataGuide);
  // The Sub-Area decides, over the whole catalogue: exactly the guides whose own Sub-Area begins with it (written independently here).
  assert.deepEqual(slow.map((r) => r.id).sort(), records.filter((r) => r.subArea.trim().toLowerCase().startsWith('slow data performance')).map((r) => r.id).sort());
  assert.ok(slow.length >= 2);
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const questionsOf = (r) => r.structured.questions.map((q) => norm(q.text));
  // Every entry of the table is used by at least one Slow Data guide (no dead line), and each probing question it names is one that guide asks.
  for (const [label, src] of Object.entries(SLOW_DATA_SOURCES)) {
    const users = slow.filter((r) => r.structured.fields.some((f) => norm(f.label) === norm(label)));
    assert.ok(users.length > 0, `no Slow Data guide has the line "${label}"`);
    // A guide that has the line but does not ask the question leaves it empty (its answer is not there); at least one guide must ask it, so the entry is live.
    if (src.from === 'probe') assert.ok(users.some((r) => questionsOf(r).includes(norm(src.question))), `no guide with "${label}" asks: ${src.question}`);
  }
  const probes = [
    { question: 'Is this happening all day or only at certain times of the day?', answer: 'Evenings only' },
    { question: 'Is this happening on all applications or just one app?', answer: 'Just one app' },
    { question: 'Is it happening indoors or outdoors?', answer: 'Indoors' },
    { question: 'Can you run a speed test on Speedtest.net and share the download and upload results?', answer: '2 Mbps down / 1 Mbps up' },
  ];
  const facts = { msisdn: '55520114', customerName: 'Aisha Al-Kuwari', accountNumber: 'ACC-1', agentId: 'VFQ12341', address: { building: '21', zone: '69', street: '305', line: 'Building 21, Street 305, Zone 69' }, probes, steps: 'Restarted the handset - Completed', snapshot: (f) => (f === 'Current Balance' ? 'QAR 12' : undefined) };
  for (const r of slow) {
    const fields = r.structured.fields;
    const out = slowDataDetailValues(r, fields, facts);
    const byLabel = Object.fromEntries(Object.entries(out).map(([id, v]) => [norm(fields.find((f) => f.id === id).label), v]));
    // Conservation: nothing is returned for a field the template does not have.
    for (const id of Object.keys(out)) assert.ok(fields.some((f) => f.id === id), `${r.id} ${id}`);
    const has = (l) => fields.some((f) => norm(f.label) === l);
    assert.equal(byLabel['msisdn'], '55520114', r.id);
    if (has('current balance')) assert.equal(byLabel['current balance'], 'QAR 12', r.id);
    for (const l of ['indoors or outdoors', 'problem is indoors or outdoors']) if (has(l) && questionsOf(r).includes(norm('Is it happening indoors or outdoors?'))) assert.equal(byLabel[l], 'Indoors', `${r.id} ${l}`);
    // Lines with no source stay empty: the location, the device, the callback time and the comments are the agent's.
    if (has('agent id am')) assert.equal(byLabel['agent id am'], 'VFQ12341', r.id);
    if (has('zone')) assert.equal(byLabel['zone'], '69', r.id);
    if (has('building')) assert.equal(byLabel['building'], '21', r.id);
    if (has('location details')) assert.equal(byLabel['location details'], 'Building 21, Street 305, Zone 69', r.id);
    for (const label of ['device model', 'preffered callback time', 'preferred time for callback', 'comments', 'google coordinates', 'is this a home or work location']) assert.ok(!(label in byLabel), `${r.id}: ${label} must stay empty`);
  }
  // Unknown stays unknown: no answers and no balance on file fill nothing but the identity lines.
  const bare = slow[0];
  const none = slowDataDetailValues(bare, bare.structured.fields, { msisdn: '55520114', probes: [], steps: '' });
  assert.deepEqual(Object.keys(none).map((id) => norm(bare.structured.fields.find((f) => f.id === id).label)), ['msisdn']);
  // The address defaults come from the customer's primary address in use, and only from it.
  const { primaryAddress } = await load('/src/modules/trouble-tickets/issueDetailSources.ts');
  const A = (o) => ({ buildingNo: '1', zone: '2', streetNo: '3', addressLine1: 'L', ...o });
  assert.equal(primaryAddress(undefined), undefined);
  assert.equal(primaryAddress([]), undefined);
  assert.deepEqual(primaryAddress([A({ buildingNo: '9', primaryStatus: 'Other' }), A({ primaryStatus: 'Primary' })]), { building: '1', zone: '2', street: '3', line: 'L' });
  assert.equal(primaryAddress([A({ buildingNo: '9', primaryStatus: 'Primary', effectiveTo: '2020-01-01' }), A({ buildingNo: '8' })])?.building, '8', 'an ended address is not in use');
  assert.equal(primaryAddress([A({ activeFlag: false })]), undefined);
  assert.equal(primaryAddress([A({ zone: '  ' })])?.zone, undefined, 'a blank value is not a value');
  // Another issue's guide gets nothing from this table, whatever its labels.
  for (const r of records.filter((x) => !isSlowDataGuide(x))) assert.deepEqual(slowDataDetailValues(r, r.structured.fields, facts), {}, r.id);
});

test('an Actual Issue from the categorization workbook finds its guide through the Summary and Sub-Summary the workbook links, preferring the guide the ticket is on', async () => {
  const { guideForIssue } = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  const records = JSON.parse(readFileSync('public/config/troubleshooting-catalogue.json', 'utf8')).records;
  const issues = JSON.parse(readFileSync('public/config/query-issues.json', 'utf8')).issues;
  const byId = (id) => records.find((r) => r.id === id);
  // "Slow Data Performance" is a query issue, not the name of any guide; TT-196 and TT-348 carry its Summary and Sub-Summary.
  assert.ok(!records.some((r) => r.subIssue.trim() === 'Slow Data Performance'));
  assert.equal(guideForIssue(records, 'Slow Data Performance', 'Network Coverage', { issues })?.id, 'TT-196');
  assert.equal(guideForIssue(records, 'Slow Data Performance', undefined, { issues, current: byId('TT-348') })?.id, 'TT-348', 'the guide the ticket is on wins');
  assert.equal(guideForIssue(records, 'Slow Data Performance', undefined, { issues, current: byId('TT-405') })?.id, 'TT-196', 'a guide that is not linked to the issue never wins');
  assert.equal(guideForIssue(records, 'Slow Data Performance'), undefined, 'without the workbook there is no link');
  // Whole population: a guide found through the link carries the query issue's own Summary and Sub-Summary (no false positive).
  const lower = (s) => (s ?? '').trim().toLowerCase();
  for (const name of new Set(issues.map((i) => i.name.trim()))) {
    const g = guideForIssue(records, name, undefined, { issues });
    if (g && g.subIssue.trim() !== name) assert.ok(issues.some((i) => i.name.trim() === name && lower(i.summary) === lower(g.summary) && lower(i.subSummary) === lower(g.subSummary) && lower(g.summary)), `${name} -> ${g.id}`);
  }
});

test('saving the ticket as a draft names its reserved ticket number in the toast', () => {
  const s = readFileSync('src/modules/trouble-tickets/TicketCreationStep.tsx', 'utf8');
  assert.match(s, /draft\.ticketId \? `Ticket \$\{draft\.ticketId\}` : 'The ticket'\} was saved as a draft/);
});

test('draftTicketsOf lists only this customer\'s saved tickets with a reserved number, newest first, and the resume path', async () => {
  const { draftTicketsOf } = await load('/src/modules/trouble-tickets/draftTickets.ts');
  const d = (customerId, recordId, over = {}) => ({ recordId, customerId, startedAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z', ...over });
  const drafts = {
    a: d('CUST-1', 'TT-1', { ticketId: 'TKT-1', updatedAt: '2026-12-02T10:00:00.000Z', ticketForm: { classification: { issue: 'Chosen Issue' } } }),
    b: d('CUST-1', 'TT-2', { ticketId: 'TKT-2', updatedAt: '2026-12-03T10:00:00.000Z' }),
    c: d('CUST-1', 'TT-3'),
    e: d('CUST-2', 'TT-4', { ticketId: 'TKT-4' }),
  };
  const rows = draftTicketsOf(drafts, 'CUST-1', []);
  assert.deepEqual(rows.map((r) => r.ticketId), ['TKT-2', 'TKT-1']);
  assert.equal(rows[1].issue, 'Chosen Issue');
  assert.match(rows[0].resumePath, /customerId=CUST-1.*guide=TT-2.*step=ticket/);
  assert.deepEqual(draftTicketsOf({}, 'CUST-1', []), []);
});
