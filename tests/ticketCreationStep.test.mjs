// The CBU ticket creation screen of a troubleshooting guide (TicketCreationStep, ticketCreationModel). The rules are checked against tables written from the requirement and, where a rule reads the
// workbook, over all 404 records; the screen's own source is checked for what it must and must not show.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m, e, r;
before(async () => {
  await boot();
  m = await load('/src/modules/trouble-tickets/ticketCreationModel.ts');
  e = await load('/src/modules/trouble-tickets/troubleshootingEngine.ts');
  r = await load('/src/modules/trouble-ticketing-complaints/ticketRecordsModel.ts');
});
after(close);

const records = JSON.parse(fs.readFileSync('public/config/troubleshooting-catalogue.json', 'utf8')).records;
const byId = (id) => records.find((x) => x.id === id);
const screen = fs.readFileSync('src/modules/trouble-tickets/TicketCreationStep.tsx', 'utf8');
const draftOf = (record, over = {}) => ({ ...e.newDraft(record, 'CUST-1001', '+97455512001', 'AG-1', new Date('2026-12-22T08:00:00Z')), outcome: 'Not Resolved', ...over });
const ticketOf = (record, over = {}, draft = {}) =>
  m.buildGuideTicket({
    ticketId: 'TT-123456',
    record,
    draft: draftOf(record, draft),
    form: { msisdns: ['+97455512001', '+97455512002'], description: 'What happened', language: 'Arabic', serviceLocation: 'Zone 69', attachments: [{ name: 'a.png', size: 3, uploadedAt: '2026-12-22T08:01:00Z' }] },
    lines: [{ identifier: '+97455512001', tab: 'mobile', label: 'Red 400' }],
    fixed: false,
    customer: { segment: 'Consumer', nationality: 'Qatari' },
    accountNumber: 'ACC-5001',
    networkDetails: [{ system: 'IN' }],
    actor: 'AG-1',
    ...over,
  });

test('MSISDNs: the interaction number is first and always kept, the added ones follow in order, none twice', () => {
  assert.deepEqual(m.ticketMsisdns('A', undefined), ['A']);
  assert.deepEqual(m.ticketMsisdns('A', ['B', 'A', 'C', 'B']), ['A', 'B', 'C']);
  assert.deepEqual(m.ticketMsisdns(undefined, ['B']), ['B']);
  assert.deepEqual(m.ticketMsisdns(undefined, undefined), []);
});

test('a Fixed service: the type says so, and a type that names no single kind of service is settled by the lines', () => {
  const mobile = [{ tab: 'mobile' }], fibre = [{ tab: 'fibre' }];
  const table = [
    ['Mobile Complaints', fibre, false], ['Mobile Requests', mobile, false], ['Fixed/5G Complaints', [], true], ['Fixed/5G Request', mobile, true],
    ['Any', mobile, false], ['Any', fibre, true], ['Any', [], false], ['Mobile/Fixed/5G Complaints', mobile, false], ['Mobile/Fixed/5G Complaints', fibre, true], [undefined, fibre, true], [undefined, [], false],
  ];
  for (const [type, lines, want] of table) assert.equal(m.isFixedService(type, lines), want, `${type} ${JSON.stringify(lines)}`);
});

test('the Description starts as the workbook template and reads back, for every guide: no written field lost, repeated labels included', () => {
  for (const x of records) {
    const fields = x.structured.fields.filter((f) => f.type !== 'attachment');
    const values = Object.fromEntries(fields.map((f, i) => [f.id, `value ${i}`]));
    assert.deepEqual(m.templateValuesOf(m.descriptionFromTemplate(x.structured.fields, values), x.structured.fields), values, x.id);
  }
});

test('a value can run over several lines, and a line the agent removed is not in the result', () => {
  const fields = [{ id: 'a', label: 'Country', type: 'text', required: true }, { id: 'b', label: 'Comments', type: 'textarea', required: true }];
  assert.deepEqual(m.templateValuesOf('Country: Oman\nComments: first\nsecond', fields), { a: 'Oman', b: 'first\nsecond' });
  assert.deepEqual(m.templateValuesOf('Comments: x', fields), { b: 'x' });
});

test('validation: each mandatory and conditional field stops the ticket on its own, and a complete form passes', () => {
  const fields = [{ id: 'a', label: 'Country', type: 'text', required: true }, { id: 'c', label: 'City', type: 'text', required: false }];
  const ok = { fields, msisdns: ['A'], available: ['A', 'B'], description: 'Country: Oman\nCity:', language: 'English', fixed: false, serviceLocation: '', attachments: 0 };
  assert.deepEqual(m.validateTicketForm(ok), {});
  const only = (over, key) => assert.deepEqual(Object.keys(m.validateTicketForm({ ...ok, ...over })), [key], JSON.stringify(over));
  only({ msisdns: [] }, 'msisdns');
  only({ msisdns: ['Z'] }, 'msisdns');
  only({ description: '  ' }, 'description');
  only({ description: 'Country:\nCity: Muscat' }, 'description');
  only({ language: '' }, 'language');
  only({ fixed: true }, 'serviceLocation');
  only({ fields: [...fields, { id: 'p', label: 'Proof of Payment', type: 'attachment', required: true }] }, 'attachments');
  assert.deepEqual(m.validateTicketForm({ ...ok, fixed: true, serviceLocation: 'Zone 69' }), {});
  assert.deepEqual(m.validateTicketForm({ ...ok, msisdns: [], available: [] }), {}, 'a customer with no active service has none to choose');
  assert.match(m.validateTicketForm({ ...ok, description: 'Country:' }).description, /Country/);
});

test('a ticket number is the next free one', () => {
  assert.equal(m.nextTicketId(new Set(), 1700000123456), 'TT-123456');
  assert.equal(m.nextTicketId(new Set(['TT-123456', 'TT-123457']), 1700000123456), 'TT-123458');
});

test('classification: every guide puts each workbook column in its own field of the ticket, with N/A left out', () => {
  const said = (v) => (/^#?N\/A$/i.test(v.trim()) ? undefined : v);
  for (const x of records) {
    const t = ticketOf(x);
    assert.equal(t.ticketType, x.ticketType, x.id);
    assert.equal(t.category, x.queryServiceType, x.id);
    assert.equal(t.ttCategory, said(x.ttCategory), x.id);
    assert.equal(t.area, said(x.area) ?? '', x.id);
    assert.equal(t.subArea, said(x.subArea), x.id);
    assert.equal(t.source, said(x.source), x.id);
    assert.equal(t.actualIssue, e.issueNameOf(x), x.id);
  }
});

test('the ticket carries every number, the entries, the attachments, the captured details and the rule-derived values', () => {
  const x = byId('TT-335');
  const t = ticketOf(x, {}, { answers: { 0: 'Yes' }, activity: [{ at: '2026-12-22T07:59:00Z', actor: 'AG-1', event: m.SMS_SENT, value: 'Hello' }] });
  assert.deepEqual(t.msisdns, ['+97455512001', '+97455512002']);
  assert.deepEqual(t.serviceDetails.map((s) => s.msisdn), t.msisdns);
  assert.equal(t.description, 'What happened');
  assert.equal(t.language, 'Arabic');
  assert.equal(t.accountId, 'ACC-5001');
  assert.equal(t.attachments.length, 1);
  assert.deepEqual(t.externalSystemDetails, [{ system: 'IN' }]);
  assert.equal(t.troubleshooting.sourceRecordId, 'TT-335');
  assert.equal(t.troubleshooting.probes.length, 1);
  assert.match(t.activities[0].description, /SMS sent.*Hello/);
  // Priority, SLA and queue come from the app's rules although the screen never shows them.
  assert.deepEqual([t.priority, t.slaTargetHours, t.queue, t.assignedTo, t.status], ['3-Medium', 24, 'Complaints Team', null, 'Not Solved']);
  assert.equal('serviceLocation' in t, false, 'a mobile ticket has no Service Location even when one was typed');
  assert.equal(ticketOf(x, { fixed: true }).serviceLocation, 'Zone 69');
});

test('the lifecycle before submission has the stages of a new ticket, and none of them started', () => {
  const now = Date.parse('2026-12-22T08:00:00Z');
  const base = { ticketId: '', status: 'Not Solved', interactionId: 'ACT-1', category: 'Roaming' };
  const before = r.preSubmissionLog(base);
  const created = r.workflowLog({ ...base, createdAt: new Date(now).toISOString(), slaDueAt: new Date(now + 1000).toISOString() }, [], now);
  assert.deepEqual(before.map((s) => s.name), created.map((s) => s.name));
  assert.ok(before.length > 3);
  assert.ok(before.every((s) => s.status === 'Pending' && s.at === undefined));
});

test('the screen shows the fields asked for, and none of those that must not be there (the Description is labelled Issue Description)', () => {
  assert.match(screen, /resolveLanguage\(undefined, config\)/, 'the language starts as the configured default (English), not the customer\'s preference');
  for (const label of ['Issue Description', 'Service Location']) assert.match(screen, new RegExp(`label="${label}"`), label);
  assert.doesNotMatch(screen, /label="(Contact Email|Customer ID|Customer Type|Priority|Severity|Assign[^"]*|Queue)"/);
  assert.doesNotMatch(screen, /PerformedWorkflowPanel|CustomerSnapshotPanel|Re-?fetch/);
  assert.match(screen, /\{fixed && <Textarea label="Service Location"/);
  const workspace = fs.readFileSync('src/modules/trouble-tickets/TroubleshootingWorkspace.tsx', 'utf8');
  assert.doesNotMatch(workspace, /<PerformedWorkflowPanel|<TroubleTicketTemplateForm/);
});

test('success is told, and the created ticket opened, only after the ticket was written; before that an SMS can quote only the number reserved when Create Ticket was chosen', () => {
  assert.ok(screen.indexOf("await createRecord('trouble-tickets'") < screen.indexOf("pushToast('success', `Ticket"));
  assert.match(fs.readFileSync('src/modules/trouble-tickets/GuideRunner.tsx', 'utf8'), /if \(entry\.ticketId\) navigate\(`\$\{TICKET_DETAIL_PATH\}\?id=/);
  assert.match(screen, /<TicketCommunicationTab ticketId=\{draft\.ticketId\}/);
  assert.match(fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketCommunicationTab.tsx', 'utf8'), /filter\(\(i\) => ticketId \|\| i\.id !== 'ticketId'\)/);
});

test('severity: over every guide, set only where the categorization workbook gives the guide\'s Area and Sub-Area one severity', () => {
  const issues = JSON.parse(fs.readFileSync('public/config/query-issues.json', 'utf8')).issues;
  const records = JSON.parse(fs.readFileSync('public/config/troubleshooting-catalogue.json', 'utf8')).records;
  const blank = (v) => !v || ['', 'N/A', '#N/A'].includes(v.trim().toUpperCase());
  const counts = { BAU: 0, Critical: 0, none: 0 };
  for (const r of records) {
    const seen = new Set();
    if (!blank(r.area) && !blank(r.subArea)) for (const i of issues) if (i.area === r.area.trim() && i.subArea === r.subArea.trim() && !blank(i.severity)) seen.add(i.severity);
    const expected = seen.size === 1 ? [...seen][0] : undefined;
    const ticket = ticketOf(r, { issues });
    assert.equal(ticket.severity ?? undefined, expected, r.id);
    counts[expected ?? 'none'] += 1;
  }
  assert.deepEqual(counts, { BAU: 104, Critical: 4, none: records.length - 108 });
  assert.equal(ticketOf(records.find((r) => r.id === 'TT-338'), { issues }).severity, 'Critical');
  assert.ok(!ticketOf(records.find((r) => r.id === 'TT-338')).severity, 'no workbook, no severity: the ticket is still made');
});

test('the ticket carries the customer\'s contact details and, for a Fixed service, the CPE, when the rules ask for them (BRSD CRE-03.5); none when they do not', () => {
  const x = byId('TT-338');
  const cpe = [{ id: 'CPE-1', cpeModel: 'Huawei HG8145', serialNumber: 'SN1', macAddress: 'AA:BB' }];
  const t = ticketOf(x, { contact: { phone: '+97455512001', email: 'a@example.qa' }, cpe });
  assert.deepEqual(t.contactDetails, { phone: '+97455512001', email: 'a@example.qa' });
  assert.deepEqual(t.cpeDetails, [{ id: 'CPE-1', model: 'Huawei HG8145', serialNumber: 'SN1', macAddress: 'AA:BB' }]);
  const none = ticketOf(x);
  assert.equal('contactDetails' in none, false);
  assert.equal('cpeDetails' in none, false);
});

test('demo build: an empty Description or an unfilled mandatory template line does not block the submit; production blocks it, and the other checks apply in both', () => {
  const fields = [{ id: 'comments', label: 'Comments', type: 'text', required: true }];
  const base = { fields, msisdns: ['55513069'], available: ['55513069'], language: 'English', fixed: false, serviceLocation: '', attachments: 0 };
  const empty = { ...base, description: '' };
  const unfilled = { ...base, description: 'Comments:', details: 'Comments:' };
  assert.deepEqual(m.validateTicketForm({ ...empty, demo: true }), {});
  assert.deepEqual(m.validateTicketForm({ ...unfilled, demo: true }), {});
  assert.ok(m.validateTicketForm({ ...empty, demo: false }).description);
  assert.ok(m.validateTicketForm({ ...unfilled, demo: false }).description);
  assert.ok(m.validateTicketForm({ ...empty, demo: true, language: '' }).language, 'the language is required in the demo too');
});
