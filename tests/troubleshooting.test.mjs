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
    for (const k of ['ticketType', 'issue', 'subIssue', 'source', 'ttCategory', 'area', 'subArea']) assert.equal(r[k], row[k], `${row.id} ${k}`);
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
  // The three exact copies (TT-274, TT-292, TT-309) are hidden; the two "N/A" refund pairs differ in their ticket template and stay listed.
  assert.deepEqual(sameInList, ['TT-314', 'TT-315', 'TT-322', 'TT-323']);
});

test('raw source fields are preserved alongside the structured reading', () => {
  for (const r of catalogue.records) {
    for (const k of ['generalNotes', 'notes', 'ttTemplate']) assert.equal(typeof r[k], 'string', `${r.id} ${k}`);
    assert.ok(['reviewed-sample', 'auto-structured', 'raw-only'].includes(r.structured.structuring), r.id);
  }
});

test('only the five prototype samples are marked reviewed, and only they carry diagnostic fixtures', () => {
  const reviewed = catalogue.records.filter((r) => r.structured.structuring === 'reviewed-sample').map((r) => r.id);
  assert.deepEqual(reviewed, ['TT-002', 'TT-004', 'TT-007', 'TT-008', 'TT-388']);
  const withFixture = catalogue.records.filter((r) => r.structured.diagnosticFixture).map((r) => r.id);
  assert.deepEqual(withFixture, reviewed);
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

test('the committed catalogue is what the generator produces from the handoff files', () => {
  execFileSync('python3', ['reference/scripts/build_troubleshooting_catalogue.py', '--check'], { cwd: ROOT, stdio: 'pipe' });
});

// ---------------------------------------------------------------------------------------------------------------- engine

test('diagnostics come only from the local fixture; a check without one is Unavailable with a manual fallback', () => {
  for (const r of catalogue.records) {
    const run = engine.runDiagnostics(r, NOW);
    assert.equal(run.results.length, r.structured.checks.length, r.id);
    run.results.forEach((res, i) => {
      const row = r.structured.diagnosticFixture?.[i];
      if (row) assert.deepEqual([res.result, res.status], [row.result, row.status]);
      else {
        assert.equal(res.status, 'Unavailable', `${r.id} check ${i}`);
        assert.ok(res.fallback);
      }
    });
  }
  assert.equal(engine.runDiagnostics(rec('TT-388'), NOW, 2).run, 3, 'a rerun counts up');
});

test('TT-388 decision rules: each documented answer triggers its rule, anything else falls back to the guide unchanged', () => {
  const rules = rec('TT-388').structured.decisionRules;
  const fired = (answers) => engine.applyDecisionRules(rules, answers).map((x) => x.rule.id);
  assert.deepEqual(fired({}), []);
  assert.deepEqual(fired({ 0: 'Home internet device' }), ['TT-388-R1']);
  assert.deepEqual(fired({ 0: 'Handset', 1: 'Slow data' }), ['TT-388-R2']);
  assert.deepEqual(fired({ 2: 'One app' }), ['TT-388-R3']);
  assert.deepEqual(fired({ 3: 'Weak signal' }), ['TT-388-R4']);
  assert.deepEqual(fired({ 3: 'No signal' }), ['TT-388-R4']);
  assert.deepEqual(fired({ 4: 'No' }), ['TT-388-R5']);
  for (const fallback of [{ 0: 'Not sure' }, { 1: 'Not sure' }, { 3: 'Strong signal' }, { 4: 'Not tested' }, { 4: 'free text' }]) assert.deepEqual(fired(fallback), [], JSON.stringify(fallback));
});

test('compound answers round-trip, and an answer not among the options is kept as previously recorded', () => {
  const q = rec('TT-388').structured.questions.find((x) => x.parts);
  assert.ok(q, 'TT-388 has a compound question');
  const joined = engine.joinParts(q, ['One location', 'Indoors']);
  assert.equal(joined, 'Location: One location; Environment: Indoors');
  assert.deepEqual(engine.splitParts(q, joined), ['One location', 'Indoors']);
  assert.equal(engine.isAnswered(q, engine.joinParts(q, ['One location', ''])), false, 'half a compound answer is not an answer');
  assert.equal(engine.isLegacyAnswer(q, 'indoors at home'), true);
  const single = rec('TT-388').structured.questions[0];
  assert.equal(engine.isLegacyAnswer(single, 'Handset'), false);
  assert.equal(engine.isLegacyAnswer(single, 'a phone'), true);
});

test('an action marked Unable to Complete counts only once it has a reason', () => {
  assert.equal(engine.isActionDone({ status: 'Completed' }), true);
  assert.equal(engine.isActionDone({ status: 'Not Applicable' }), true);
  assert.equal(engine.isActionDone({ status: 'Unable to Complete' }), false);
  assert.equal(engine.isActionDone({ status: 'Unable to Complete', reason: '  ' }), false);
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

test('a ticket is needed for every outcome but Resolved', () => {
  assert.equal(engine.needsTicket(undefined), false);
  assert.equal(engine.needsTicket('Resolved'), false);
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
  d = { ...d, manualVerification: { 0: 'checked by phone' }, answers: { 0: 'Handset', 1: 'Slow data' }, actions: { 0: { status: 'Unable to Complete', reason: 'no access' } }, outcome: 'Escalation Required' };
  const e = engine.buildEvidence(r, d);
  assert.equal(e.sourceRecordId, 'TT-388');
  assert.equal(e.sourceRow, 388);
  assert.deepEqual(e.diagnostics, d.diagnostics);
  assert.deepEqual(e.manualVerification, { 0: 'checked by phone' });
  assert.deepEqual(e.decisionRulesApplied, ['TT-388-R2']);
  assert.equal(e.probes.length, 2);
  assert.deepEqual(e.actions[0], { action: r.structured.steps[0].text, status: 'Unable to Complete', reason: 'no access' });
  assert.equal(e.outcome, 'Escalation Required');
  assert.match(engine.renderTemplate(r.structured.title, r.structured.fields, {}), /^Issue: /);
});

test('search finds records by id, source row, title and words in the notes', () => {
  const all = catalogue.records;
  const hits = (q) => all.filter((r) => engine.matchesSearch(r, q)).map((r) => r.id);
  assert.equal(hits('').length, all.length);
  assert.ok(hits('TT-388').includes('TT-388'));
  assert.ok(hits('mobile data').includes('TT-388'));
  assert.deepEqual(hits('zzzz-no-such-thing'), []);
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
  assert.equal(store.draftKey('CUST-1', 'TT-002'), 'CUST-1|TT-002');
});

test('a hidden record stays in the catalogue but leaves the guide list, in favour of the guide that supersedes it', () => {
  const decisions = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference/troubleshooting/troubleshooting-catalogue-decisions.json'), 'utf8')).hidden;
  const listed = engine.listedGuides(catalogue.records);
  const listedIds = new Set(listed.map((r) => r.id));
  const hiddenIds = catalogue.records.filter((r) => r.hiddenFromList).map((r) => r.id).sort();
  // The catalogue carries exactly the decisions, no more and no fewer.
  assert.deepEqual(hiddenIds, Object.keys(decisions).sort());
  for (const id of ['TT-274', 'TT-292', 'TT-309', 'TT-394']) assert.ok(hiddenIds.includes(id), id);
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
