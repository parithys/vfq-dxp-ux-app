import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { boot, load, close } from './harness.mjs';

// The Troubleshooting module (src/modules/trouble-tickets). The catalogue is checked against the handoff's own index files
// (reference/troubleshooting/SOURCE-RECORD-INDEX.csv, TICKET-TYPE-DISTRIBUTION.csv), which were written independently of the
// generator, so a record dropped, merged or re-keyed by the generator fails here.
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalogue = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/config/troubleshooting-catalogue.json'), 'utf8'));
const HANDOFF = path.join(ROOT, 'reference/troubleshooting');
// The source workbooks are not committed (.gitignore: *.xlsx), so a test that reads one is skipped where the file is absent.
const withoutWorkbook = (name) => !fs.existsSync(path.join(HANDOFF, name)) && `reference/troubleshooting/${name} is not present (it is not committed)`;

function parseCsv(text) {
  const rows = [];
  let row = [], field = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [head, ...body] = rows.filter((r) => r.some((x) => x !== ''));
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
const index = parseCsv(fs.readFileSync(path.join(HANDOFF, 'SOURCE-RECORD-INDEX.csv'), 'utf8'));
const distribution = parseCsv(fs.readFileSync(path.join(HANDOFF, 'TICKET-TYPE-DISTRIBUTION.csv'), 'utf8'));

let engine, store;
before(async () => {
  await boot();
  engine = await load('/src/modules/trouble-tickets/troubleshootingEngine.ts');
  store = await load('/src/modules/trouble-tickets/troubleshootingStore.ts');
});
after(close);

const byId = new Map(catalogue.records.map((r) => [r.id, r]));
const rec = (id) => byId.get(id);
const NOW = new Date('2026-12-17T09:00:00Z');

// ---------------------------------------------------------------------------------------------------------------- catalogue

test('the catalogue holds every source record exactly once, matching the handoff index', () => {
  assert.equal(index.length, 404);
  assert.equal(catalogue.records.length, index.length);
  assert.equal(byId.size, catalogue.records.length, 'record ids are unique');
  for (const row of index) {
    const r = rec(row.id);
    assert.ok(r, `${row.id} is in the catalogue`);
    assert.equal(r.sourceRow, Number(row.sourceRow), `${row.id} source row`);
    // The index predates the workbook import: it keeps stray line breaks and spaces inside a name that the catalogue now has as one line.
    const one = (v) => v.replace(/\s+/g, ' ').trim();
    for (const k of ['ticketType', 'issue', 'subIssue', 'source', 'ttCategory', 'area', 'subArea']) assert.equal(one(r[k]), one(row[k]), `${row.id} ${k}`);
  }
});

test('ticket types and their record counts match the source distribution', () => {
  assert.equal(distribution.length, 37);
  assert.equal(catalogue.ticketTypes.length, 37);
  for (const d of distribution) {
    const t = catalogue.ticketTypes.find((x) => x.ticketType === d['Ticket Type']);
    assert.ok(t, d['Ticket Type']);
    assert.equal(t.records, Number(d['Guide Records']), d['Ticket Type']);
    assert.equal(catalogue.records.filter((r) => r.ticketType === d['Ticket Type']).length, Number(d['Guide Records']));
  }
});

test('records sharing a Ticket Type / Issue / Sub-Issue path are all kept, and each knows how many share it', () => {
  const groups = new Map();
  for (const r of catalogue.records) {
    const k = `${r.ticketType}|${r.issue}|${r.subIssue}`;
    groups.set(k, (groups.get(k) ?? 0) + 1);
  }
  const shared = [...groups.values()].filter((n) => n > 1).reduce((a, n) => a + n, 0);
  assert.ok(shared > 0, 'the source has duplicate taxonomy paths');
  for (const r of catalogue.records) assert.equal(r.variantOf, groups.get(`${r.ticketType}|${r.issue}|${r.subIssue}`), r.id);
  // The guide list shows only the template title and path, so records on one path are told apart by their titles. The source repeats a
  // title on one path for exactly these records; they look the same in the list. A new clash (or a fixed one) fails here.
  const seen = new Map();
  for (const r of engine.listedGuides(catalogue.records)) {
    const k = `${r.ticketType}|${r.issue}|${r.subIssue}|${r.structured.title}`;
    seen.set(k, [...(seen.get(k) ?? []), r.id]);
  }
  const sameInList = [...seen.values()].filter((ids) => ids.length > 1).flat().sort();
  // The exact copies (TT-274, TT-292, TT-309) are hidden; the refund pairs that once shared an "N/A" Sub-Issue now have their own, so no two listed guides look the same.
  assert.deepEqual(sameInList, []);
});

test('raw source fields are preserved alongside the structured reading', () => {
  for (const r of catalogue.records) {
    for (const k of ['systemChecks', 'probingQuestions', 'troubleshootingSteps', 'ttTemplate', 'queryServiceType', 'summary', 'subSummary']) assert.equal(typeof r[k], 'string', `${r.id} ${k}`);
    assert.ok(['auto-structured', 'raw-only'].includes(r.structured.structuring), r.id);
  }
});

test('every guide is the workbook text and nothing else: writing its lists back out gives the three workbook cells, line by line', () => {
  let lines = 0;
  for (const r of catalogue.records) {
    for (const [cell, list] of [['systemChecks', 'checks'], ['probingQuestions', 'questions'], ['troubleshootingSteps', 'steps']]) {
      const written = r.structured[list].flatMap((x, i) => [`${i + 1}. ${x.text}`, ...x.details.map((d) => `- ${d}`)]);
      const source = r[cell].split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
      assert.deepEqual(written, source, `${r.id} ${cell}`);
      lines += source.length;
    }
    for (const k of ['escalation', 'guidance']) assert.ok(!(k in r.structured), `${r.id} carries ${k}, which the workbook does not have`);
  }
  assert.equal(lines, 5027, 'the 4,710 numbered lines and 317 sub-points of the workbook');
});

test('only the five guides with simulated check results carry them, one place per check, and the rest are null', () => {
  const withFixture = catalogue.records.filter((r) => r.structured.diagnosticFixture);
  assert.deepEqual(withFixture.map((r) => r.id), ['TT-002', 'TT-004', 'TT-007', 'TT-008', 'TT-388']);
  for (const r of withFixture) assert.equal(r.structured.diagnosticFixture.length, r.structured.checks.length, r.id);
  assert.equal(rec('TT-388').structured.diagnosticFixture.filter(Boolean).length, 6);
});

test('ticket field labels: no stray marker or half bracket is left in a label, and a (Y/N) line is a Yes / No field', () => {
  for (const r of catalogue.records) for (const f of r.structured.fields) {
    assert.equal(f.label.split('(').length, f.label.split(')').length, `${r.id}: ${f.label}`);
    assert.ok(!/^mandatory$/i.test(f.label), `${r.id}: ${f.sourceLine}`);
    assert.equal(f.type === 'yesno', /\(\s*y(es)?\s*(\/|or)\s*no?\b|\byes or no\)/i.test(f.sourceLine), `${r.id}: ${f.sourceLine}`);
  }
});

test('every decision rule is a proposed rule with a fallback, pointing at a question and option that exist', () => {
  for (const r of catalogue.records) {
    for (const rule of r.structured.decisionRules) {
      assert.equal(rule.status, 'proposed', rule.id);
      assert.ok(rule.fallback, `${rule.id} fallback`);
      const q = r.structured.questions[rule.when.question];
      assert.ok(q, `${rule.id} question`);
      const values = rule.when.equals !== undefined ? [rule.when.equals] : rule.when.in;
      for (const v of values) assert.ok(q.options?.includes(v), `${rule.id} option ${v}`);
      if (rule.then.kind === 'redirect') assert.ok(catalogue.ticketTypes.some((t) => t.ticketType === rule.then.ticketType), `${rule.id} redirect target`);
      if (rule.then.kind === 'focus-step') assert.ok(r.structured.steps[rule.then.step], `${rule.id} step`);
    }
  }
});

test('the source catalogue is the Trouble Ticket Guide workbook: every row, every column', { skip: withoutWorkbook('Synthetic_Trouble_Ticket_Guide_Data.xlsx') }, () => {
  execFileSync('python3', ['reference/scripts/import_troubleshooting_workbook.py', '--check'], { cwd: ROOT, stdio: 'pipe' });
});

test('the catalogue holds all 404 guides, with a Query Service Type on every guide and no column the workbook does not have', () => {
  assert.equal(catalogue.records.length, 404);
  const types = new Set(['Mobile Complaints', 'Mobile Requests', 'Fixed/5G Complaints', 'Any']);
  for (const r of catalogue.records) assert.ok(types.has(r.queryServiceType), `${r.id}: ${r.queryServiceType}`);
  for (const r of catalogue.records) for (const k of ['sourceHeading', 'generalNotes']) assert.ok(!(k in r), `${r.id} still carries ${k}, which the workbook does not have`);
});

test('the committed catalogue is what the generator produces from the handoff files', () => {
  execFileSync('python3', ['reference/scripts/build_troubleshooting_catalogue.py', '--check'], { cwd: ROOT, stdio: 'pipe' });
});

// ---------------------------------------------------------------------------------------------------------------- engine

test('diagnostics come from the local fixture, else the customer records; a check neither answers is a Manual check with a fallback', () => {
  for (const r of catalogue.records) {
    const run = engine.runDiagnostics(r, NOW);
    assert.equal(run.results.length, r.structured.checks.length, r.id);
    run.results.forEach((res, i) => {
      const row = r.structured.diagnosticFixture?.[i];
      if (row) assert.deepEqual([res.result, res.status], [row.result, row.status]);
      else {
        assert.equal(res.status, 'Manual check', `${r.id} check ${i}`);
        assert.ok(res.fallback);
      }
    });
  }
  assert.equal(engine.runDiagnostics(rec('TT-388'), NOW, 2).run, 3, 'a rerun counts up');
});

test('record checks: every mapped check text is a real check in the catalogue', async () => {
  const rc = await load('/src/modules/trouble-tickets/recordChecks.ts');
  const all = new Set(catalogue.records.flatMap((r) => r.structured.checks.map((c) => c.text)));
  for (const t of rc.recordCheckTexts()) assert.ok(all.has(t), t);
});

test('TT-003 checks are answered from the customer orders and TON cases, and stay manual where the records cannot settle them', async () => {
  const rc = await load('/src/modules/trouble-tickets/recordChecks.ts');
  const tt3 = rec('TT-003');
  const run = (records) => engine.runDiagnostics(tt3, NOW, 0, records).results.map((x) => [x.status, x.result]);
  const none = run({ orders: [{ orderId: 'O1', orderType: 'New Postpaid Activation' }], tonCases: [] });
  assert.deepEqual(none.map((x) => x[0]), ['Pass', 'Manual check', 'Pass', 'Not Applicable']);
  const change = { orderId: 'ORD-9', orderType: rc.PLAN_CHANGE_ORDER_TYPE, status: 'Complete', createdAt: '2026-10-01T10:00:00+03:00', msisdn: '+97433001001' };
  const found = run({ orders: [change], tonCases: [{ id: 'TON-1', status: 'created' }] });
  assert.deepEqual(found.map((x) => x[0]), ['Pass', 'Pass', 'Fail', 'Manual check']);
  assert.match(found[0][1], /ORD-9/);
  assert.match(found[2][1], /TON-1/);
  // A plan change on another line is not this line's.
  const other = engine.runDiagnostics(tt3, NOW, 0, { orders: [change], tonCases: [], msisdn: '+97433009999' }).results;
  assert.equal(other[1].status, 'Manual check');
  // A finished TON is not an open one.
  assert.equal(run({ orders: [], tonCases: [{ id: 'TON-2', status: 'completed' }] })[2][0], 'Pass');
  // Without records at all, every check is manual.
  assert.ok(engine.runDiagnostics(tt3, NOW).results.every((x) => x.status === 'Manual check'));
});

test('TT-388 decision rules: each documented answer triggers its rule, anything else falls back to the guide unchanged', () => {
  const rules = rec('TT-388').structured.decisionRules;
  const fired = (answers) => engine.applyDecisionRules(rules, answers).map((x) => x.rule.id);
  assert.deepEqual(fired({}), []);
  assert.deepEqual(fired({ 2: 'One app' }), ['TT-388-R3']);
  assert.deepEqual(fired({ 3: 'Weak signal' }), ['TT-388-R4']);
  assert.deepEqual(fired({ 3: 'No signal' }), ['TT-388-R4']);
  assert.deepEqual(fired({ 4: 'No' }), ['TT-388-R5']);
  for (const fallback of [{ 0: 'Yes' }, { 1: 'Slow data' }, { 3: 'Strong signal' }, { 4: 'Not tested' }, { 4: 'free text' }]) assert.deepEqual(fired(fallback), [], JSON.stringify(fallback));
  // Each rule points at the workbook question and step it restates.
  const { questions, steps } = rec('TT-388').structured;
  const words = { 'TT-388-R3': [/one app/i, /only one app/i], 'TT-388-R4': [/signal/i, /no signal or it is weak/i], 'TT-388-R5': [/voice calls/i, /failed order/i] };
  assert.deepEqual(rules.map((r) => r.id), Object.keys(words));
  for (const r of rules) {
    assert.match(questions[r.when.question].text, words[r.id][0]);
    assert.match(steps[r.sourceStep].text, words[r.id][1]);
  }
});

test('compound answers round-trip, and an answer not among the options is kept as previously recorded', () => {
  const q = rec('TT-388').structured.questions.find((x) => x.parts);
  assert.ok(q, 'TT-388 has a compound question');
  const joined = engine.joinParts(q, ['One location', 'Indoors']);
  assert.equal(joined, 'Location: One location; Environment: Indoors');
  assert.deepEqual(engine.splitParts(q, joined), ['One location', 'Indoors']);
  assert.equal(engine.isAnswered(q, engine.joinParts(q, ['One location', ''])), false, 'half a compound answer is not an answer');
  assert.equal(engine.isLegacyAnswer(q, 'indoors at home'), true);
  const single = rec('TT-388').structured.questions[3];
  assert.equal(engine.isLegacyAnswer(single, 'Weak signal'), false);
  assert.equal(engine.isLegacyAnswer(single, 'two bars'), true);
});

test('an action counts once it has an outcome; Unable to Complete needs no reason', () => {
  assert.equal(engine.isActionDone({ status: 'Completed' }), true);
  assert.equal(engine.isActionDone({ status: 'Not Applicable' }), true);
  assert.equal(engine.isActionDone({ status: 'Unable to Complete' }), true);
  assert.equal(engine.isActionDone({ status: 'Unable to Complete', reason: '  ' }), true);
  assert.equal(engine.isActionDone(undefined), false);
  assert.equal(engine.isActionDone({ status: 'Unable to Complete', reason: 'Customer driving' }), true);
});

test('progress counts checks, answers, actions and the outcome, and never exceeds the total', () => {
  for (const id of ['TT-002', 'TT-388', catalogue.records.find((r) => r.structured.structuring === 'raw-only').id]) {
    const r = rec(id);
    const waiting = engine.newDraft(r, 'CUST-T', undefined, 'agent', NOW, false);
    assert.equal(engine.checksPending(waiting.diagnostics), true, `${id}: the checks wait for the service to be chosen`);
    assert.equal(engine.progressOf(r, waiting).done, 0, `${id}: no check counts before it has run`);
    const d = engine.newDraft(r, 'CUST-T', '+97400000000', 'agent', NOW);
    const p0 = engine.progressOf(r, d);
    assert.equal(p0.done, r.structured.checks.length, `${id}: checks are done once run`);
    const full = { ...d, outcome: 'Resolved', answers: Object.fromEntries(r.structured.questions.map((q, i) => [i, q.parts ? engine.joinParts(q, q.parts.map((p) => p.options[0])) : 'x'])), actions: Object.fromEntries(r.structured.steps.map((_, i) => [i, { status: 'Completed' }])) };
    const p1 = engine.progressOf(r, full);
    assert.equal(p1.done, p1.total, id);
  }
});

test('a line settles the Query Service Type only when exactly one type fits that kind of line', () => {
  const mobile = [{ tab: 'mobile' }];
  const both = [{ tab: 'mobile' }, { tab: 'fibre' }];
  const types = (cat, lines) => engine.serviceTypesForGuide({ ttCategory: cat }, lines);
  assert.equal(engine.impliedServiceType(types('Complaints', both), 'mobile'), 'Mobile Complaints');
  assert.equal(engine.impliedServiceType(types('Complaints', both), 'fibre'), 'Fixed/5G Complaints');
  assert.equal(engine.impliedServiceType(types('Requests', both), 'mobile'), 'Mobile Requests');
  assert.equal(engine.impliedServiceType(types('Requests', both), 'fibre'), 'Fixed/5G Request');
  assert.equal(engine.impliedServiceType(types('N/A', both), 'mobile'), undefined, 'complaint and request types both fit: not decided');
  assert.deepEqual(types('Complaints', mobile), ['Mobile Complaints', 'Mobile/Fixed/5G Complaints'], 'a type no line can carry is not offered');
  assert.deepEqual(types('Complaints', []), [], 'no line, no type');
  // The workbook's own type is the only one offered, whatever the category says; a line that cannot carry it gets none.
  const own = (queryServiceType, lines, ttCategory = 'Complaints') => engine.serviceTypesForGuide({ ttCategory, queryServiceType }, lines);
  assert.deepEqual(own('Mobile Complaints', both), ['Mobile Complaints']);
  assert.deepEqual(own('Mobile Requests', both, 'N/A'), ['Mobile Requests']);
  assert.deepEqual(own('Fixed/5G Complaints', both), ['Fixed/5G Complaints']);
  assert.deepEqual(own('Fixed/5G Complaints', mobile), []);
  assert.deepEqual(own('Any', both), types('Complaints', both), 'Any: the category narrows');
  for (const r of catalogue.records.filter((x) => x.queryServiceType !== 'Any')) assert.deepEqual(engine.serviceTypesForGuide(r, both), [r.queryServiceType], r.id);
  const d = engine.newDraft(rec('TT-002'), 'CUST-T', '+97400000000', 'agent', NOW, true, 'mobile');
  assert.equal(d.serviceType, 'Mobile Complaints');
  assert.equal(engine.newDraft(rec('TT-002'), 'CUST-T', undefined, 'agent', NOW, false).serviceType, undefined);
});

test('a guide starts an interaction: an ACT id on the draft and a record that carries only what is known', () => {
  const r = rec('TT-002');
  const d = engine.newDraft(r, 'CUST-T', '+97400000000', 'agent', NOW, true, 'mobile');
  assert.match(d.interactionId, /^ACT-\d{8}$/);
  const row = engine.buildGuideInteraction(r, d, { accountId: 'ACC-1', channel: 'Store', agentId: 'u1' });
  assert.equal(row.activityNumber, d.interactionId);
  assert.equal(row.status, 'Open');
  assert.equal(row.customerId, 'CUST-T');
  assert.equal(row.queryIssue, 'SMS Notification', 'the Sub-Issue of row 2');
  assert.equal(row.troubleshootingGuide, 'TT-002');
  assert.equal(row.msisdn, '+97400000000');
});

test('the snapshot shows the relevant details and the network details, and Recent Tickets only for a possible duplicate', async () => {
  const { snapshotSectionKeys, possibleDuplicateTickets } = await load('/src/modules/trouble-tickets/customerSnapshotModel.ts');
  assert.deepEqual(snapshotSectionKeys(), ['network'], 'Relevant Details and Recent Tickets stay hidden until an MSISDN or a Service Type is selected');
  assert.deepEqual(snapshotSectionKeys(true), ['details', 'tickets', 'network'], 'Recent Tickets follow the Relevant Details');
  assert.ok(!snapshotSectionKeys(true).includes('checks'), 'System Checks are not part of the snapshot');
  for (const removed of ['customer', 'account', 'activity', 'limits', 'other', 'checks']) assert.ok(!snapshotSectionKeys(true).includes(removed), removed);
  const N = '+97455512001';
  const tickets = [
    { ticketId: 'a', queryCategory: 'Network Related', msisdns: [N] },
    { ticketId: 'b', queryCategory: 'Billing & Payment Related', msisdns: [N] },
    { ticketId: 'c', queryCategory: 'Network Related', msisdns: ['+97455599999'] },
    { ticketId: 'd', queryCategory: 'Network Related', serviceDetails: [{ msisdn: '55512001' }] },
    { ticketId: 'e', queryCategory: 'Network Related' },
    { ticketId: 'f' },
  ];
  assert.deepEqual(possibleDuplicateTickets(tickets, N, 'network related').map((t) => t.ticketId), ['a', 'd'], 'this MSISDN and this category, nothing else (a ticket naming no number is not assumed to be this line)');
  assert.deepEqual(possibleDuplicateTickets(tickets, N, undefined), [], 'no identified category, no duplicate is called');
  assert.deepEqual(possibleDuplicateTickets(tickets, undefined, 'Network Related'), [], 'no selected line, no duplicate is called');
  const all = JSON.parse(fs.readFileSync('public/mock-data/trouble-tickets.json', 'utf8'));
  const rows = Array.isArray(all) ? all : all.records;
  const cats = [...new Set(rows.map((t) => t.queryCategory).filter(Boolean))];
  const named = rows.filter((t) => t.queryCategory && (t.msisdns?.length || t.serviceDetails?.length));
  let seen = 0;
  for (const c of cats) {
    for (const n of new Set(named.filter((t) => t.queryCategory === c).flatMap((t) => t.msisdns ?? []).slice(0, 25))) {
      const hit = possibleDuplicateTickets(rows, n, c);
      assert.ok(hit.length > 0 && hit.every((t) => t.queryCategory === c && (t.msisdns ?? []).concat((t.serviceDetails ?? []).map((d) => d.msisdn)).some((m) => m.replace(/\D/g, '').slice(-8) === n.replace(/\D/g, '').slice(-8))), `${c} ${n}`);
      seen++;
    }
  }
  assert.ok(seen > 0);
});

test('a guide gets its Query Type from the query issue its Summary and Sub-Summary name, and the Auto-Fetch rule for that Query Type and its Service Type picks the Relevant Details', async () => {
  const { queryTypeOfGuide } = await load('/src/modules/trouble-tickets/customerSnapshotModel.ts');
  const { groupPreviewRows } = await load('/src/workspace/customer360/queryFlow/previewFieldResolver.ts');
  const { resolvePreviewRule } = await load('/src/workspace/customer360/queryFlow/lineDetailsModel.ts');
  const issues = JSON.parse(fs.readFileSync('public/config/query-issues.json', 'utf8'));
  const norm = (v) => (v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // Expected, written from the data itself and not from the function: the categories of the issues that carry the guide's Summary + Sub-Summary.
  let typed = 0;
  let untyped = 0;
  for (const r of catalogue.records) {
    const cats = new Set(issues.issues.filter((i) => r.summary && norm(i.summary) === norm(r.summary) && norm(i.subSummary) === norm(r.subSummary)).map((i) => i.category));
    const got = queryTypeOfGuide(issues.issues, r);
    assert.equal(got, cats.size === 1 ? [...cats][0] : undefined, `${r.id}`);
    if (got) typed++;
    else untyped++;
  }
  assert.equal(typed + untyped, 404, 'conservation: every guide is typed or untyped');
  assert.ok(typed > 300 && untyped > 0, 'most guides have a Query Type; those without a Summary stay without one');
  assert.equal(queryTypeOfGuide(issues.issues, { summary: '', subSummary: '' }), undefined, 'no Summary, no Query Type');
  assert.equal(queryTypeOfGuide(issues.issues, { summary: 'No such summary', subSummary: 'x' }), undefined, 'a Summary no query issue carries is not guessed');
  const slow = catalogue.records.find((r) => r.structured.title === 'Slow Data Performance');
  assert.equal(queryTypeOfGuide(issues.issues, slow), 'Network Related');
  const mobile = resolvePreviewRule(issues, 'Network Related', 'Mobile Complaints');
  const fixed = resolvePreviewRule(issues, 'Network Related', 'Fixed/5G Complaints');
  assert.notDeepEqual(mobile.fields, fixed.fields, 'the same Query Type calls for different details on different service types');
  const grouped = groupPreviewRows(fixed.fields.map((label) => ({ label, value: undefined })));
  assert.equal(grouped.flatMap((g) => g.rows).length, fixed.fields.length, 'conservation: every field of the rule is shown once');
  assert.ok(!grouped.some((g) => g.title === 'Limits & Balance'), 'a fixed rule lists no limits');
});

test('the Auto-Fetch rules the snapshot reads are the rules of Auto-Fetch-Requirements.xlsx', { skip: withoutWorkbook('Auto-Fetch-Requirements.xlsx') }, () => {
  execFileSync('python3', ['reference/scripts/check_autofetch_rules.py'], { cwd: ROOT, stdio: 'pipe' });
});

test('a Check shows only the part of Customer 360 its step is mapped to, and nothing is mapped to a field that does not exist', async () => {
  const m = await load('/src/modules/trouble-tickets/customerAccountChecks.ts');
  assert.equal(m.accountCheckTargetFor('Query MSISDN.').view, 'line-items');
  assert.equal(m.accountCheckTargetFor('  highlight promotional line-item, then click modify ').view, 'line-items', 'case and punctuation are ignored');
  assert.equal(m.accountCheckTargetFor('On the order page, make sure that the correct billing profile is attached in the account.').view, 'billing-profile');
  assert.equal(m.accountCheckTargetFor('Ask the customer for an alternate contact number and call them on it, as some steps disconnect the call.').view, 'contacts');
  assert.equal(m.systemCheckTargetFor("Check customer's current notification number.").view, 'contact-information', 'the Contact Information card of Contact & Identity');
  assert.equal(m.accountCheckTargetFor('If the current notification MSISDN is incorrect, update it with the correct MSISDN and save it on Siebel.').view, 'contact-information');
  assert.equal(m.systemCheckTargetFor('Check the type of billing profile').view, 'billing-profile');
  assert.equal(m.systemCheckTargetFor('Check for any outage (planned or unplanned).').view, 'none', 'an outage is not customer information');
  assert.equal(m.accountCheckTargetFor('Something nobody has mapped').view, 'none', 'an unmapped step shows nothing from the account, not the whole Account Information');
  const catalogueFields = JSON.parse(fs.readFileSync('public/config/customer360-fields.json', 'utf8'));
  const rows = Array.isArray(catalogueFields) ? catalogueFields : catalogueFields.fields;
  for (const t of m.mappedFieldTargets()) for (const d of t.details) assert.ok(rows.some((r) => r.topic === t.topic && r.details === d), `${t.topic} / ${d} is not a Customer 360 field`);
  const actions = new Set(catalogue.records.flatMap((r) => r.structured.steps.map((x) => x.text)));
  const checks = new Set(catalogue.records.flatMap((r) => r.structured.checks.map((x) => x.text)));
  const mapped = m.mappedStepTexts();
  for (const t of mapped.actions) assert.ok(actions.has(t), `${t} is a workbook step`);
  for (const t of mapped.checks) assert.ok(checks.has(t), `${t} is a workbook check`);
});

test('billing profile alignment: each line item with its profile, and how many different profiles there are', async () => {
  const { billingProfileAlignment } = await load('/src/modules/trouble-tickets/billingProfileAlignment.ts');
  const profiles = [{ billingProfileId: 'B1', name: 'Main' }, { billingProfileId: 'B2', name: 'Other' }];
  const asset = (n, bp) => ({ installedAssetId: `IA-${n}`, productServiceName: `P${n}`, serviceId: `S${n}`, status: 'Active', ...(bp ? { billingProfileId: bp } : {}) });
  assert.equal(billingProfileAlignment([asset(1, 'B1'), asset(2, 'B1')], profiles).groups, 1);
  const mixed = billingProfileAlignment([asset(1, 'B1'), asset(2, 'B2'), asset(3, 'B1')], profiles);
  assert.equal(mixed.groups, 2);
  assert.equal(mixed.rows.length, 3, 'conservation: every line item is listed');
  const unknown = billingProfileAlignment([asset(1, 'B1'), asset(2, undefined), asset(3, 'B9')], profiles);
  assert.equal(unknown.rows[1].profileLabel, undefined, 'no recorded profile stays unknown');
  assert.equal(unknown.rows[2].profileLabel, 'B9', 'a profile with no record is shown by its id');
  assert.equal(unknown.groups, 2, 'unknown is not counted as the same profile');
});

test('every listed action owner is a real action of a real guide, and an unlisted action has no owner', () => {
  const file = JSON.parse(fs.readFileSync('public/config/troubleshooting-action-owners.json', 'utf8')).owners;
  for (const [id, byText] of Object.entries(file)) {
    const texts = new Set(rec(id).structured.steps.map((s) => s.text));
    for (const [text, owner] of Object.entries(byText)) {
      assert.ok(texts.has(text), `${id}: "${text}" is not one of its actions`);
      assert.ok(owner === 'Agent' || owner === 'Customer', `${id}: ${owner}`);
    }
  }
  assert.equal(engine.actionOwnerOf(file, 'TT-388', 'Restart the device.'), 'Customer');
  assert.equal(engine.actionOwnerOf(file, 'TT-388', 'Ask the customer for an alternate contact number and call them on it, as some steps disconnect the call.'), 'Agent');
  assert.equal(engine.actionOwnerOf(file, 'TT-002', 'If the current notification MSISDN is incorrect, update it with the correct MSISDN and save it on Siebel.'), 'Agent');
  const other = catalogue.records.find((g) => !file[g.id] && g.structured.steps.length);
  assert.equal(engine.actionOwnerOf(file, other.id, other.structured.steps[0].text), undefined, 'no owner on record: unknown stays unknown');
  assert.equal(engine.actionOwnerOf(undefined, 'TT-388', 'x'), undefined);
});

test('probing is sequential: each question appears once the one before is answered, and a redirect answer ends it', () => {
  const r = rec('TT-388');
  const q = r.structured.questions, rules = r.structured.decisionRules;
  const n = (answers) => engine.visibleQuestionCount(q, answers, rules);
  assert.equal(n({}), 1, 'the first question alone');
  assert.equal(n({ 0: 'No' }), 2, 'answered: the next appears');
  assert.equal(n({ 0: 'No', 1: 'No data at all' }), 3);
  assert.equal(n({ 1: 'No data at all' }), 1, 'an unanswered question holds the rest back');
  assert.equal(n({ 0: 'No', 1: 'No data at all', 2: 'All apps', 3: 'Weak signal' }), 4, 'a redirect answer is the last question');
  assert.equal(n({ 0: 'No', 1: 'No data at all', 2: 'All apps', 3: 'Strong signal' }), 5);
  const all = Object.fromEntries(q.map((x, i) => [i, x.parts ? engine.joinParts(x, x.parts.map((p) => p.options[0])) : (x.options?.[0] ?? 'x')]));
  assert.equal(engine.visibleQuestionCount(q, { ...all, 3: 'Strong signal' }, rules), q.length, 'everything answered: all shown');
  for (const g of catalogue.records.filter((x) => x.structured.questions.length)) assert.equal(engine.visibleQuestionCount(g.structured.questions, {}, g.structured.decisionRules), 1, g.id);
});

test('guided actions are put one at a time: none before the probing is complete, then the next only once the one before has its outcome', () => {
  const steps = [{ text: 'a', details: [] }, { text: 'b', details: [] }, { text: 'c', details: [] }];
  const done = { status: 'Completed' };
  assert.equal(engine.visibleActionCount(steps, {}, false), 0, 'probing not complete: no action yet');
  assert.equal(engine.visibleActionCount(steps, {}, true), 1, 'the first action opens the actions');
  assert.equal(engine.visibleActionCount(steps, { 0: done }, true), 2);
  assert.equal(engine.visibleActionCount(steps, { 0: { status: 'Unable to Complete' } }, true), 2, 'Unable to Complete records itself and opens the next');
  assert.equal(engine.visibleActionCount(steps, { 0: { status: 'Unable to Complete', reason: 'no access' } }, true), 2);
  assert.equal(engine.visibleActionCount(steps, { 0: done, 1: done, 2: done }, true), 3, 'never more than the guide has');
  assert.equal(engine.visibleActionCount([], {}, true), 0, 'no steps, none shown');
});

test('guided actions wait for the probing, and a ticket waits for the probing and every action', () => {
  const r = rec('TT-388');
  const q = r.structured.questions, rules = r.structured.decisionRules, steps = r.structured.steps;
  assert.equal(engine.probingComplete(q, {}, rules), false);
  assert.equal(engine.probingComplete(q, { 0: 'No', 1: 'No data at all', 2: 'All apps', 3: 'No signal' }, rules), true, 'a redirect answer completes the probing');
  const all = Object.fromEntries(q.map((x, i) => [i, x.parts ? engine.joinParts(x, x.parts.map((p) => p.options[0])) : (x.options?.[0] ?? 'x')]));
  const answers = { ...all, 3: 'Strong signal' };
  assert.equal(engine.probingComplete(q, answers, rules), true);
  const done = Object.fromEntries(steps.map((_, i) => [i, { status: 'Completed' }]));
  const d = engine.newDraft(r, 'CUST-T', '+97400000000', 'agent', NOW);
  assert.equal(engine.troubleshootingComplete(r, { ...d, answers, actions: done }), true);
  assert.equal(engine.troubleshootingComplete(r, { ...d, answers: {}, actions: done }), false, 'probing not complete');
  assert.equal(engine.troubleshootingComplete(r, { ...d, answers, actions: { ...done, 3: undefined } }), false, 'an action without an outcome');
  assert.equal(engine.troubleshootingComplete(r, { ...d, answers, actions: { ...done, 3: { status: 'Unable to Complete' } } }), true, 'unable to complete needs no reason');
  assert.equal(engine.troubleshootingComplete(r, { ...d, answers, actions: { ...done, 3: { status: 'Unable to Complete', reason: 'customer away' } } }), true);
  const bare = catalogue.records.find((x) => !x.structured.questions.length && !x.structured.steps.length);
  if (bare) assert.equal(engine.troubleshootingComplete(bare, engine.newDraft(bare, 'CUST-T', undefined, 'agent', NOW)), true, 'a guide with nothing to do is complete');
});

test('suggested answers: a yes/no question suggests Yes / No / Not sure; an open or two-part question suggests nothing', () => {
  const q = (text, extra = {}) => ({ text, details: [], ...extra });
  const yn = ['Yes', 'No', 'Not sure'];
  assert.deepEqual(engine.suggestedAnswers(q('Is customer complaining about SMS language which sent from Vodafone?')), yn);
  assert.deepEqual(engine.suggestedAnswers(q('o Has the phone been restarted since the issue started happening?')), yn, 'a leading list marker is ignored');
  assert.deepEqual(engine.suggestedAnswers(q('Is this happening in one location only or on all locations?')), [], 'a question with alternatives is not yes/no');
  assert.deepEqual(engine.suggestedAnswers(q('If you use an iPhone, is Lockdown Mode turned off?')), yn, 'the condition is not the question');
  for (const open of ['What was your balance before the recharge?', 'On what date and time did you try?', 'Has it ever worked in this country, and when did it last work?', 'If you paid with a recharge card, which USSD code did you use?', 'Did you receive an SMS, and what did it say?']) {
    assert.deepEqual(engine.suggestedAnswers(q(open)), [], open);
    assert.deepEqual(engine.answerOptionsFor(q(open), { msisdns: [], billingProfiles: [] }), [], `${open}: typed, never Yes / No`);
  }
  assert.deepEqual(engine.suggestedAnswers(q('Are voice calls working?', { options: ['Yes', 'No'] })), [], 'a question with its own options keeps them');
});

test('contextual answers: a question about the numbers or billing profiles on file offers what the records hold', () => {
  const q = (text, extra = {}) => ({ text, details: [], ...extra });
  const ctx = { msisdns: ['55512001', '55520001'], billingProfiles: ['Personal'] };
  assert.deepEqual(engine.contextualAnswers(q('Which MSISDN should receive notification SMS?'), ctx), ctx.msisdns);
  assert.deepEqual(engine.contextualAnswers(q('Which billing profile should the MSISDN be attached to?'), ctx), ctx.billingProfiles);
  assert.deepEqual(engine.contextualAnswers(q('Which plan did the customer migrate to?'), ctx), [], 'no source in the records: nothing is offered');
  assert.deepEqual(engine.contextualAnswers(q('Which MSISDN should receive notification SMS?'), { msisdns: [], billingProfiles: [] }), [], 'a customer with none gets none');
  assert.deepEqual(engine.contextualAnswers(q('Which MSISDN?', { options: ['A'] }), ctx), [], 'its own options win');
});

test('every probing question suggests answers that fit it, or is open and typed by the agent', () => {
  const ctx = { msisdns: [], billingProfiles: [] };
  const q = (text, extra = {}) => ({ text, details: [], ...extra });
  assert.deepEqual(engine.answerOptionsFor(q('Can you make voice calls?', { options: ['Yes', 'No', 'Not tested'] }), ctx), ['Yes', 'No', 'Not tested'], "the guide's own options win");
  let suggested = 0, typed = 0, total = 0;
  for (const g of catalogue.records) for (const x of g.structured.questions) {
    total += 1;
    if (x.parts) assert.ok(x.parts.every((p) => p.options.length > 0), `${g.id}: every part has options`);
    const options = x.parts ? x.parts[0].options : engine.answerOptionsFor(x, ctx);
    if (options.length) suggested += 1;
    else typed += 1;
    // The question's own opening word, read here independently of the engine: one that asks what / which / when / how is never answered Yes / No.
    if (/^(what|which|when|where|who|why|how)\b/i.test(x.text)) assert.ok(!options.includes('Yes'), `${g.id}: ${x.text}`);
  }
  assert.equal(total, 1494);
  assert.equal(suggested + typed, total);
  assert.ok(suggested > 400 && typed > 600, `${suggested} suggested, ${typed} typed`);
});

test('a ticket is needed for every outcome but Resolved and Awaiting Customer Input; the page offers exactly those three outcomes', () => {
  assert.equal(engine.needsTicket(undefined), false);
  assert.equal(engine.needsTicket('Resolved'), false);
  assert.equal(engine.needsTicket('Awaiting Customer Input'), false, 'the interaction stays open for the customer');
  assert.deepEqual(engine.JOURNEY_OUTCOMES, ['Resolved', 'Not Resolved', 'Awaiting Customer Input']);
  for (const o of ['Not Resolved', 'Unable to Complete Troubleshooting', 'Escalation Required']) assert.equal(engine.needsTicket(o), true, o);
});

test('ticket fields: only source-mandatory fields are required, and prefill fills only exact known labels', () => {
  for (const r of catalogue.records) {
    const fields = r.structured.fields;
    const errors = engine.validateTicketFields(fields, {});
    assert.deepEqual(errors.map((e) => e.fieldId), fields.filter((f) => f.required).map((f) => f.id), r.id);
    for (const f of fields.filter((x) => x.required)) assert.match(r.ttTemplate, /mandatory/i, `${r.id}: ${f.label} is required only where the source says so`);
  }
  const fields = [
    { id: 'a', label: 'MSISDN', type: 'text', required: true },
    { id: 'b', label: 'Account Number', type: 'text', required: false },
    { id: 'c', label: 'Plan', type: 'text', required: false },
    { id: 'd', label: 'Summary of Steps/Troubleshooting done', type: 'textarea', required: false },
  ];
  assert.deepEqual(engine.prefillFields(fields, { msisdn: '+97400000000', accountNumber: 'ACC-1' }, 'steps'), { a: '+97400000000', b: 'ACC-1', d: 'steps' });
  assert.deepEqual(engine.prefillFields(fields, {}, ''), {}, 'nothing known, nothing filled - the plan is never inferred');
  assert.equal(engine.validateTicketFields([{ id: 'x', label: 'When', type: 'date', required: false }], { x: 'not a date' }).length, 1);
});

test('evidence traces the ticket back to its source record and keeps system and manual results apart', () => {
  const r = rec('TT-388');
  let d = engine.newDraft(r, 'CUST-T', '+97400000000', 'agent', NOW);
  d = { ...d, manualVerification: { 0: 'checked by phone' }, answers: { 0: 'No', 2: 'One app' }, actions: { 0: { status: 'Unable to Complete', reason: 'no access' } }, outcome: 'Escalation Required' };
  const e = engine.buildEvidence(r, d);
  assert.equal(engine.buildEvidence(r, { ...d, serviceType: undefined }).serviceType, undefined, 'no type chosen, none recorded');
  assert.equal(engine.buildEvidence(r, { ...d, serviceType: 'Mobile Complaints' }).serviceType, 'Mobile Complaints');
  assert.equal(engine.prefillFields([{ id: 't', label: 'Service Type', type: 'text', required: false }], { serviceType: 'Mobile Complaints' }, '').t, 'Mobile Complaints');
  assert.equal(e.sourceRecordId, 'TT-388');
  assert.equal(e.sourceRow, 388);
  assert.deepEqual(e.diagnostics, d.diagnostics);
  assert.deepEqual(e.manualVerification, { 0: 'checked by phone' });
  assert.deepEqual(e.decisionRulesApplied, ['TT-388-R3']);
  assert.equal(e.probes.length, 2);
  assert.deepEqual(e.actions[0], { action: r.structured.steps[0].text, status: 'Unable to Complete', reason: 'no access' });
  assert.equal(e.outcome, 'Escalation Required');
  assert.match(engine.renderTemplate(r.structured.title, r.structured.fields, {}), /^Issue: /);
});

test('every search example under the guide search finds guides', () => {
  const listed = engine.listedGuides(catalogue.records);
  assert.ok(engine.SEARCH_EXAMPLES.length > 0);
  for (const e of engine.SEARCH_EXAMPLES) assert.ok(engine.searchGuidesByIssue(listed, e).length > 0, `"${e}" finds no guide`);
});

test('search looks in the issue (the Sub-Issue) only: every guide whose issue has the keyword, and no other', () => {
  const listed = engine.listedGuides(catalogue.records);
  const norm = (v) => v.replace(/\s+/g, ' ').trim().toLowerCase();
  // The issue, read here from the workbook columns and not from the engine: the Sub-Issue, or the Issue where the Sub-Issue is only "Yes".
  const issue = (r) => norm(norm(r.subIssue) === 'yes' ? r.issue : r.subIssue);
  const ids = (rows) => rows.map((r) => r.id).sort();
  for (const q of ['sms', 'DATA', 'roaming', 'billing', 'sim', 'ussd', 'vas', 'call', 'no-such-words']) {
    const hits = engine.searchGuidesByIssue(listed, q);
    assert.deepEqual(ids(hits), ids(listed.filter((r) => issue(r).includes(norm(q)))), q);
    const exact = hits.filter((r) => issue(r) === norm(q)).length;
    assert.ok(hits.slice(0, exact).every((r) => issue(r) === norm(q)), `${q}: exact names come first`);
  }
  assert.equal(engine.searchGuidesByIssue(listed, '  ').length, listed.length, 'no keyword, every guide');
  // Every listed guide is found by its own full issue; a full phrase shows only the guides named exactly that.
  for (const r of listed) {
    const hits = engine.searchGuidesByIssue(listed, r.subIssue.toUpperCase());
    if (norm(r.subIssue) !== 'yes') assert.ok(hits.includes(r), `${r.id}: ${r.subIssue}`);
    if (issue(r).includes(' ') && norm(r.subIssue) !== 'yes') assert.ok(hits.every((h) => issue(h) === issue(r)), r.id);
  }
  // Not the ticket type, id, ticket title or guide text.
  for (const q of ['TT-388', 'Voice/SMS/Data', 'Cannot use Mobile Data (Handset)', 'airplane mode']) assert.deepEqual(engine.searchGuidesByIssue(listed, q), [], q);
});

test('toWorkflow lists checks, probes, actions, resolution and ticket nodes in source order', () => {
  for (const r of catalogue.records) {
    const wf = engine.toWorkflow(r);
    const kinds = (k) => wf.nodes.filter((n) => n.kind === k).length;
    assert.equal(kinds('system-check'), r.structured.checks.length);
    assert.equal(kinds('probe'), r.structured.questions.length);
    assert.equal(kinds('action'), r.structured.steps.length);
    assert.equal(kinds('resolution'), 1);
    assert.equal(kinds('ticket'), 1);
    assert.equal(wf.sourceRow, r.sourceRow);
    assert.deepEqual(wf.routing, { ttCategory: r.ttCategory, area: r.area, subArea: r.subArea, source: r.source });
  }
});

// ---------------------------------------------------------------------------------------------------------------- storage

function memoryStorage(initial = {}) {
  const m = new Map(Object.entries(initial));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}

test('storage: a saved state reloads; a corrupt one is set aside; no storage falls back to memory', () => {
  assert.match(store.STORAGE_KEY, /^vfq-/, 'cleared at sign-out with the rest of the agent data');
  const s = memoryStorage();
  const state = { version: 1, drafts: { k: { recordId: 'TT-002' } }, history: [] };
  assert.equal(store.saveState(state, s), 'ok');
  assert.deepEqual(store.loadState(s), { state, health: 'ok' });
  assert.equal(store.loadState(memoryStorage({ [store.STORAGE_KEY]: '{not json' })).health, 'reset-corrupt');
  assert.equal(store.loadState(memoryStorage({ [store.STORAGE_KEY]: '{"version":2}' })).health, 'reset-corrupt');
  const failing = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } };
  assert.equal(store.loadState(failing).health, 'unavailable');
  assert.equal(store.saveState(state, failing), 'unavailable');
  // Guides kept before the workbook's own questions: finished ones are carried over; a draft's answers belong to other questions, so it is not.
  const old = memoryStorage({ [store.PREVIOUS_STORAGE_KEY]: JSON.stringify({ version: 1, drafts: { k: { recordId: 'TT-388' } }, history: [{ recordId: 'TT-388' }] }) });
  assert.deepEqual(store.loadState(old).state, { version: 1, drafts: {}, history: [{ recordId: 'TT-388' }] });
  assert.equal(store.draftKey('CUST-1', 'TT-002'), 'CUST-1|TT-002');
});

test('a hidden record stays in the catalogue but leaves the guide list, in favour of the guide that supersedes it', () => {
  const decisions = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference/troubleshooting/troubleshooting-catalogue-decisions.json'), 'utf8')).hidden;
  const listed = engine.listedGuides(catalogue.records);
  const listedIds = new Set(listed.map((r) => r.id));
  const hiddenIds = catalogue.records.filter((r) => r.hiddenFromList).map((r) => r.id).sort();
  // The catalogue carries exactly the decisions, no more and no fewer.
  assert.deepEqual(hiddenIds, Object.keys(decisions).sort());
  for (const id of ['TT-274', 'TT-292', 'TT-309', 'TT-394', 'TT-395']) assert.ok(hiddenIds.includes(id), id);
  for (const id of hiddenIds) {
    const keep = catalogue.records.find((r) => r.id === id).hiddenFromList.supersededBy;
    assert.equal(listedIds.has(id), false, `${id} hidden`);
    assert.equal(listedIds.has(keep), true, `${keep} listed in its place`);
  }
  // Conservation: listed + hidden = every source record.
  assert.equal(listed.length + hiddenIds.length, catalogue.records.length);
  assert.equal(catalogue.records.length, 404);
});


// The repository is public: the guide source names staff by their work email, and none may be published (source transcription, generated catalogue
// or the reports built from them). The generator replaces each with a placeholder and aborts on a source that still carries one.
test('no email address is published in the troubleshooting source, catalogue or reports', () => {
  const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  const files = [
    'public/config/troubleshooting-catalogue.json',
    ...fs.readdirSync(path.join(ROOT, 'reference/troubleshooting')).map((f) => `reference/troubleshooting/${f}`),
    'reference/outputs/Troubleshooting_Coverage_Report.md',
    'reference/outputs/Troubleshooting_Gap_Analysis.md',
  ];
  for (const f of files) {
    const hit = fs.readFileSync(path.join(ROOT, f), 'utf8').match(email);
    assert.equal(hit, null, `${f} carries an email address: ${hit?.[0]}`);
  }
});


test('the troubleshooting screens show the workbook\'s Query Service Type as written ("Any" is not renamed)', () => {
  const dir = path.join(ROOT, 'src/modules/trouble-tickets');
  const files = [...fs.readdirSync(dir, { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => path.join(dir, f)), path.join(ROOT, 'src/workspace/customer360/queryFlow/QueryFlowCard.tsx')];
  for (const f of files) assert.doesNotMatch(fs.readFileSync(f, 'utf8'), /serviceTypeLabel/, f);
});

test('Customer 360 "How can we help today?" finds issues with the guide search and runs the chosen guide through the one GuideRunner', () => {
  const card = fs.readFileSync(path.join(ROOT, 'src/workspace/customer360/queryFlow/QueryFlowCard.tsx'), 'utf8');
  const page = fs.readFileSync(path.join(ROOT, 'src/modules/trouble-tickets/TroubleTicketWorkflowPage.tsx'), 'utf8');
  assert.match(card, /searchGuidesByIssue\(/, 'the guide list\'s own search');
  assert.match(card, /SEARCH_EXAMPLES/, 'the guide list\'s own examples');
  assert.match(card, /aria-label="Matching issues"/, 'results stay in the Matching issues container');
  assert.match(card, /Pages, Sections & Fields/, 'the Pages, Sections & Fields container stays');
  assert.match(card, /<GuideRunner/, 'the chosen issue opens the guide');
  assert.match(page, /<GuideRunner/, 'the Troubleshoot Issue page runs guides through the same component');
  assert.doesNotMatch(card, /QueryPreviewModal|QueryCategoriesDrawer|CloseInteractionDrawer/, 'the earlier issue-selection flow is not mixed in');
});

test('a recurring probe with no options of its own offers answers that fit its topic, never the plain Yes / No / Not sure', () => {
  const ask = (text) => engine.answerOptionsFor({ text, details: [] }, { msisdns: [], billingProfiles: [] });
  assert.deepEqual(ask('Is the signal on the handset weak or strong?'), ['No signal', 'Weak signal', 'Strong signal']);
  assert.deepEqual(ask('Is it happening indoors or outdoors?'), ['Indoors', 'Outdoors', 'Both']);
  assert.equal(ask('How many signal bars do you see?').length, 6);
  assert.deepEqual(ask('Did you receive any error or confirmation message?'), ['Error message', 'Confirmation message', 'No message']);
  assert.deepEqual(ask('Is the device charged, and is the battery placed properly in the device?'), ['Yes', 'No', 'Not sure'], 'a real yes/no question keeps its plain answers');
  const texts = new Set(catalogue.records.flatMap((r) => r.structured.questions.filter((q) => !q.options && !q.parts).map((q) => q.text)));
  const topical = [...texts].filter((t) => engine.topicAnswers({ text: t, details: [] }).length > 0);
  assert.ok(topical.length >= 7, `the topic table covers the recurring probes: ${topical.length}`);
  for (const t of topical) assert.notDeepEqual(ask(t), ['Yes', 'No', 'Not sure'], t);
});

test('the guide drawer searches every page by all the words typed, and opens at the guide most like the current one', async () => {
  const doc = await load('/src/modules/trouble-tickets/guideDocumentModel.ts');
  const ofType = catalogue.records.filter((r) => r.ticketType === 'Voice/SMS/Data');
  assert.ok(ofType.length > 3);
  const hits = doc.searchGuideDocuments(ofType, 'airplane mode');
  assert.ok(hits.length > 0, 'a keyword in the steps is found');
  for (const h of hits) {
    const g = ofType.find((x) => x.id === h.guideId);
    const sec = doc.troubleshootingSections(g.troubleshootingSteps)[h.section];
    const text = `${sec.heading} ${sec.lines.join(' ')}`.toLowerCase();
    assert.ok(text.includes('airplane') && text.includes('mode'), `${h.guideId}: every word is in the section it points to`);
  }
  assert.deepEqual(doc.searchGuideDocuments(ofType, '   '), []);
  assert.deepEqual(doc.searchGuideDocuments(ofType, 'zzzznotaword'), []);
  const current = ofType.find((r) => r.id === 'TT-393');
  assert.equal(doc.relevantGuide(ofType, current)?.id, 'TT-393', 'a guide is most like itself');
  assert.equal(doc.relevantGuide([], current), undefined);
});

test('a guide section reads as steps with their sub-points, and no line of it is dropped', async () => {
  const doc = await load('/src/modules/trouble-tickets/guideDocumentModel.ts');
  const blocks = doc.formatSection(['Local Calls', '1. Check A.', '2. Check B', '- If on, remove it.', '- Otherwise go on.', '3. Raise TT.', 'International Calls', '1. Check C.']);
  assert.deepEqual(blocks.map((b) => b.kind), ['heading', 'steps', 'heading', 'steps']);
  assert.deepEqual(blocks[1].items.map((i) => i.n), [1, 2, 3]);
  assert.deepEqual(blocks[1].items[1].subs, ['If on, remove it.', 'Otherwise go on.']);
  // Over the whole catalogue: every line of every section comes out exactly once (as a heading, a text, a step or a sub-point).
  for (const r of catalogue.records) {
    for (const s of doc.troubleshootingSections(r.troubleshootingSteps)) {
      const out = doc.formatSection(s.lines).reduce((n, b) => n + (b.kind === 'steps' ? b.items.reduce((m, i) => m + 1 + i.subs.length, 0) : 1), 0);
      assert.equal(out, s.lines.length, `${r.id} / ${s.heading}`);
    }
  }
});

test('the guide drawer opens at the section most like the question, and at none when nothing is shared', async () => {
  const doc = await load('/src/modules/trouble-tickets/guideDocumentModel.ts');
  const ofType = catalogue.records.filter((r) => r.ticketType === 'WIFI/MIFI/MBB/GigaHome 4G');
  const hit = doc.relevantSection(ofType, 'What is the location of the customer when trying to make the call?');
  assert.ok(hit, 'a shared word is found');
  const g = ofType.find((x) => x.id === hit.guideId);
  const text = `${doc.troubleshootingSections(g.troubleshootingSteps)[hit.section].lines.join(' ')}`.toLowerCase();
  assert.ok(text.includes('location') || text.includes('customer') || text.includes('call'));
  assert.equal(doc.relevantSection(ofType, 'zzzz qqqq'), undefined);
  assert.equal(doc.relevantSection(ofType, ''), undefined);
});

test('the guide drawer shows the Troubleshooting Steps column of a guide, every line of it, and nothing else', async () => {
  const doc = await load('/src/modules/trouble-tickets/guideDocumentModel.ts');
  for (const r of catalogue.records) {
    const sections = doc.troubleshootingSections(r.troubleshootingSteps);
    assert.deepEqual(sections.map((x) => x.heading), ['Troubleshooting Steps'], r.id);
    assert.deepEqual(sections[0].lines, r.troubleshootingSteps.split('\n').map((l) => l.trim()).filter(Boolean), r.id);
  }
  assert.deepEqual(doc.troubleshootingSections('  \n'), []);
});

test('the outcomes offered for a guided action are worded for the step and always record one of the three outcomes', () => {
  const plain = ['Completed', 'Not Applicable', 'Unable to Complete'];
  const statuses = (t) => engine.actionOutcomesFor(t).map((o) => o.status);
  assert.deepEqual(engine.actionOutcomesFor('Check RTB if the customer has enough balance.').map((o) => o.label), ['Checked', 'Not Applicable', 'Could Not Check']);
  assert.deepEqual(engine.actionOutcomesFor('Ask the customer to try another handset.').map((o) => o.label), ['Customer Confirmed', 'Not Applicable', 'Customer Declined']);
  assert.deepEqual(engine.actionOutcomesFor('Restart handset').map((o) => o.label), ['Done', 'Not Applicable', 'Could Not Do It']);
  assert.deepEqual(engine.actionOutcomesFor('Raise TT.').map((o) => o.label), plain, 'a step that fits no wording keeps the plain three');
  // Over every action of the catalogue: three outcomes, in the order Completed / Not Applicable / Unable to Complete, each labelled in Title Case.
  for (const r of catalogue.records) {
    for (const st of r.structured.steps) {
      assert.deepEqual(statuses(st.text), plain, st.text);
      for (const o of engine.actionOutcomesFor(st.text)) assert.match(o.label, /^[A-Z][A-Za-z]*( (to|[A-Z][A-Za-z]*))*$/, o.label);
    }
  }
});

test('the snapshot shows Network Details only for the Query Categories that call for them; an unknown category does not show it', async () => {
  const { snapshotSectionKeys, showsNetworkDetails } = await load('/src/modules/trouble-tickets/customerSnapshotModel.ts');
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/config/snapshot-network-categories.json'), 'utf8'));
  const issues = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/config/query-issues.json'), 'utf8'));
  const known = new Set(issues.issues.map((i) => i.category));
  for (const c of cfg.categories) assert.ok(known.has(c), `${c} is a Query Category`);
  assert.equal(showsNetworkDetails('Network Related', cfg.categories), true);
  assert.equal(showsNetworkDetails('Account & Order Related', cfg.categories), false);
  assert.equal(showsNetworkDetails('Service Related', cfg.categories), true);
  assert.equal(showsNetworkDetails(undefined, cfg.categories), false, 'unknown category: the section is not shown');
  assert.equal(showsNetworkDetails('Network Related', undefined), false, 'list not loaded: not shown');
  assert.deepEqual(snapshotSectionKeys(true, false), ['details', 'tickets']);
  assert.deepEqual(snapshotSectionKeys(true), ['details', 'tickets', 'network']);
});

test('Recent Tickets: this line\'s tickets of the last six months, newest first by creation date, three listed', async () => {
  const { recentTicketsOfLine, RECENT_TICKET_LIMIT } = await load('/src/modules/trouble-tickets/customerSnapshotModel.ts');
  const now = new Date('2026-12-21T10:00:00Z');
  const n = '+97455513050';
  const t = (id, createdAt, extra = {}) => ({ id, createdAt, msisdns: [n], ...extra });
  const tickets = [
    t(1, '2026-06-22T00:00:00Z'), // inside six months (oldest)
    t(2, '2026-06-20T00:00:00Z'), // just outside
    t(3, '2026-12-01T00:00:00Z'),
    t(4, '2026-09-15T00:00:00Z'),
    t(5, '2026-12-20T00:00:00Z'),
    t(6, '2026-11-02T00:00:00Z', { msisdns: ['+97455520045'] }), // another line
    t(7, undefined), // no known age
    t(8, 'not a date'),
    t(9, '2026-10-10T00:00:00Z'),
  ];
  const all = recentTicketsOfLine(tickets, n, now);
  assert.deepEqual(all.map((x) => x.id), [5, 3, 9, 4, 1], 'six months, this line only, newest first');
  assert.equal(RECENT_TICKET_LIMIT, 3);
  assert.deepEqual(recentTicketsOfLine(tickets, undefined, now), []);
  // Conservation: every ticket of the line is either listed or outside the window / undated.
  assert.equal(all.length + [2, 7, 8].length, tickets.filter((x) => x.msisdns?.includes(n)).length);
});

test('changing an earlier answer: the same flow keeps what follows; a different flow loads afresh from the new answer', () => {
  const rules = [
    { id: 'R1', when: { question: 0, equals: 'Home internet device' }, then: { kind: 'redirect', ticketType: 'WIFI/MIFI/MBB/GigaHome 4G', text: 'x' }, fallback: '', sourceStep: 1, status: 'proposed' },
    { id: 'R2', when: { question: 1, in: ['No data'] }, then: { kind: 'focus', step: 0, text: 'y' }, fallback: '', sourceStep: 2, status: 'proposed' },
  ];
  const answers = { 0: 'Handset', 1: 'No data', 2: 'Yes' };
  const actions = { 0: { status: 'Completed', reason: 'done' } };
  // Typed wording that triggers no rule either way: nothing after it is touched.
  const typo = engine.changeAnswer(rules, answers, actions, 0, 'A handset');
  assert.equal(typo.flowChanged, false);
  assert.deepEqual(typo.answers, { 0: 'A handset', 1: 'No data', 2: 'Yes' });
  assert.deepEqual(typo.actions, actions);
  // The new answer triggers a redirect: the answers after it and the actions are cleared.
  const redirect = engine.changeAnswer(rules, answers, actions, 0, 'Home internet device');
  assert.equal(redirect.flowChanged, true);
  assert.deepEqual(redirect.answers, { 0: 'Home internet device' });
  assert.deepEqual(redirect.actions, {});
  // Back to a handset from the redirect: the flow loads afresh again.
  const back = engine.changeAnswer(rules, { 0: 'Home internet device' }, {}, 0, 'Handset');
  assert.deepEqual(back.answers, { 0: 'Handset' });
  // A middle answer that changes which rule fires keeps the answers before it and clears those after.
  const middle = engine.changeAnswer(rules, answers, actions, 1, 'Slow data');
  assert.equal(middle.flowChanged, true);
  assert.deepEqual(middle.answers, { 0: 'Handset', 1: 'Slow data' });
  // A first answer has nothing after it to clear; taking an answer back clears what follows it.
  assert.equal(engine.changeAnswer(rules, {}, {}, 0, 'Handset').flowChanged, false);
  assert.deepEqual(engine.changeAnswer(rules, answers, actions, 1, '').answers, { 0: 'Handset', 1: '' });
  // The new answer is shown through the same rules: a redirect is the last question visible.
  const questions = [{ text: 'a', details: [] }, { text: 'b', details: [] }, { text: 'c', details: [] }];
  assert.equal(engine.visibleQuestionCount(questions, redirect.answers, rules), 1);
  assert.equal(engine.visibleQuestionCount(questions, answers, rules), 3);
});

test('a guide\'s query Category and Area come from the one query issue its Summary and Sub-Summary name; more than one, or none, is unknown', async () => {
  const { queryTypeOfGuide, queryAreaOfGuide } = await load('/src/modules/trouble-tickets/customerSnapshotModel.ts');
  const issues = [
    { summary: 'Roaming', subSummary: 'Roaming Data', category: 'Service Related', area: 'Roaming' },
    { summary: 'Billing', subSummary: 'Charges', category: 'Billing Related', area: 'N/A' },
    { summary: 'Mixed', subSummary: 'One', category: 'A', area: 'X' },
    { summary: 'Mixed', subSummary: 'One', category: 'B', area: 'Y' },
  ];
  assert.equal(queryTypeOfGuide(issues, { summary: 'roaming', subSummary: 'Roaming Data' }), 'Service Related');
  assert.equal(queryAreaOfGuide(issues, { summary: 'roaming', subSummary: 'Roaming Data' }), 'Roaming');
  assert.equal(queryAreaOfGuide(issues, { summary: 'Billing', subSummary: 'Charges' }), undefined, 'N/A is not an Area');
  assert.equal(queryAreaOfGuide(issues, { summary: 'Mixed', subSummary: 'One' }), undefined, 'two Areas: unknown');
  assert.equal(queryAreaOfGuide(issues, { summary: '', subSummary: '' }), undefined);
  assert.equal(queryAreaOfGuide(issues, { summary: 'Nothing', subSummary: 'Here' }), undefined);
});

test('a guide is named by its Sub-Issue (the workbook\'s actual issue); only a "Yes" there falls back to the Issue column', () => {
  const clean = (v) => v.trim().replace(/\s+/g, ' ');
  const fallback = [];
  for (const r of catalogue.records) {
    // Expectation written from the workbook's values, not from the engine.
    if (r.subIssue.trim().toLowerCase() === 'yes') {
      fallback.push(r.sourceRow);
      assert.equal(engine.issueNameOf(r), clean(r.issue), r.id);
      assert.match(r.issue, /^VAS Charges Disputes?$/i, r.id);
    } else assert.equal(engine.issueNameOf(r), clean(r.subIssue), r.id);
  }
  assert.deepEqual(fallback, [32, 33, 61, 62, 308, 309]);
});

test('a line\'s recent tickets are those that name it, and a ticket\'s modified date is the latest of its own records', async () => {
  const { ticketsOfLine, ticketModifiedAt } = await load('/src/modules/trouble-tickets/customerSnapshotModel.ts');
  const tickets = [{ id: 1, msisdns: ['+97455513050'] }, { id: 2, msisdns: ['+97455520045'] }, { id: 3, serviceDetails: [{ msisdn: '55513050' }] }, { id: 4 }];
  assert.deepEqual(ticketsOfLine(tickets, '+97455513050').map((t) => t.id), [1, 3], 'by number, either form; a ticket naming none belongs to no line');
  assert.deepEqual(ticketsOfLine(tickets, undefined), []);
  assert.equal(ticketModifiedAt({ createdAt: '2026-12-01T10:00:00Z', assignedAt: '2026-12-02T10:00:00Z', activities: [{ createdAt: '2026-12-03T10:00:00Z' }] }), '2026-12-03T10:00:00Z');
  assert.equal(ticketModifiedAt({}), undefined);
});
