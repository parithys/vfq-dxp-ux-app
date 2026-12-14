// Query flow: browsing the hierarchy (BRSD CRE-01.4) and resuming the search (CRE-01.10). Expectations come from the knowledge base files, not the code.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m;
before(async () => {
  await boot();
  m = await load('/src/workspace/customer360/queryFlow/queryFlowModel.ts');
});
after(close);

const kb = JSON.parse(fs.readFileSync('reference/knowledge/trouble-tickets/ticket-categorization.json', 'utf8')).issues;
const config = JSON.parse(fs.readFileSync('public/config/query-issues.json', 'utf8')).issues;

test('the first level is the workbook\'s Query Categories, with counts that add up to every issue', () => {
  const top = m.browseLevel(config);
  assert.equal(top.level, 'category');
  assert.deepEqual(top.items.map((i) => i.key).sort(), [...new Set(kb.map((r) => r.queryCategory))].sort());
  assert.equal(top.items.reduce((n, i) => n + i.count, 0), kb.length);
  for (const it of top.items) assert.equal(it.count, kb.filter((r) => r.queryCategory === it.key).length, it.key);
});

test('a category leads to the service types used under it, and a service type to exactly its issues', () => {
  const byCat = (cat) => kb.filter((r) => r.queryCategory === cat);
  for (const cat of new Set(kb.map((r) => r.queryCategory))) {
    const types = m.browseLevel(config, cat);
    assert.equal(types.level, 'serviceType');
    assert.deepEqual(types.items.map((i) => i.key).sort(), [...new Set(byCat(cat).map((r) => r.queryServiceType))].sort(), cat);
    assert.equal(types.items.reduce((n, i) => n + i.count, 0), byCat(cat).length, `${cat}: service types account for every issue`);
    for (const t of types.items) {
      const leaf = m.browseLevel(config, cat, t.key);
      assert.equal(leaf.level, 'issue');
      assert.deepEqual(leaf.issues.map((i) => i.name).sort(), byCat(cat).filter((r) => r.queryServiceType === t.key).map((r) => r.queryIssue).sort(), `${cat} / ${t.key}`);
    }
  }
});

test('every issue is reachable through exactly one path (nothing dropped, nothing listed twice)', () => {
  const seen = [];
  for (const c of m.browseLevel(config).items) for (const t of m.browseLevel(config, c.key).items) seen.push(...m.browseLevel(config, c.key, t.key).issues.map((i) => i.id));
  assert.equal(seen.length, config.length);
  assert.equal(new Set(seen).size, config.length);
});

test('the service type "Any" is shown as "Others", as the rest of the flow shows it', () => {
  const any = m.browseLevel(config, 'Retention').items.find((i) => i.key === 'Any');
  assert.equal(any.label, 'Others');
});

test('a saved search is read back; empty, malformed or wrongly shaped storage starts a fresh one', () => {
  const full = { query: 'slow', issueId: 'QI-X', msisdnRefs: ['r1', 'r2'], msisdnNone: false, manualType: 'Mobile Complaints', category: 'Network Related', serviceType: 'Mobile Complaints' };
  assert.deepEqual({ ...m.parseSnapshot(JSON.stringify(full)) }, full);
  const empty = { query: '', issueId: '', msisdnRefs: [], msisdnNone: false, manualType: '', category: '', serviceType: '' };
  for (const raw of [null, undefined, '', 'not json', '[]', '5', '{"query": 5, "issueId": null}']) assert.deepEqual({ ...m.parseSnapshot(raw) }, empty, String(raw));
  assert.equal(m.isEmptySnapshot(empty), true);
  assert.equal(m.isEmptySnapshot({ ...empty, category: 'x' }), false);
  // Several numbers, "no number" as a choice of its own, and an earlier snapshot's single number.
  assert.equal(m.isEmptySnapshot({ ...empty, msisdnRefs: ['r1'] }), false);
  assert.equal(m.isEmptySnapshot({ ...empty, msisdnNone: true }), false, 'choosing no number is something to keep');
  assert.deepEqual(m.parseSnapshot(JSON.stringify({ msisdnRef: 'old' })).msisdnRefs, ['old']);
  assert.deepEqual(m.parseSnapshot(JSON.stringify({ msisdnRefs: ['a', 'a', '', 5, 'b'] })).msisdnRefs, ['a', 'b'], 'duplicates, blanks and non-text are dropped');
  assert.equal(m.parseSnapshot(JSON.stringify({ msisdnNone: 'yes' })).msisdnNone, false);
});

test('the saved search is kept per customer', () => {
  assert.notEqual(m.queryFlowKey('C1'), m.queryFlowKey('C2'));
});
