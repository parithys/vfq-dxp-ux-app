// The Query Categories drawer: accordion of every category, narrowed by a search.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, close } from './harness.mjs';

let m;
before(async () => {
  m = await load('/src/workspace/customer360/queryFlow/queryFlowModel.ts');
});
after(close);

const cat = JSON.parse(fs.readFileSync('public/config/query-issues.json', 'utf8'));
const issues = cat.issues;
const withCategory = issues.filter((i) => i.category);

test('no search lists every category once, alphabetically, with every issue under it (nothing is lost or repeated)', () => {
  const groups = m.categoryAccordion(issues, '');
  assert.deepEqual(groups.map((g) => g.category), [...new Set(withCategory.map((i) => i.category))].sort((a, b) => a.localeCompare(b)));
  const listed = groups.flatMap((g) => g.byServiceType.flatMap((t) => t.issues.map((i) => i.id)));
  assert.equal(listed.length, withCategory.length, 'conservation: issues shown = issues with a category');
  assert.equal(new Set(listed).size, listed.length);
  for (const g of groups) assert.equal(g.count, g.byServiceType.reduce((n, t) => n + t.issues.length, 0), g.category);
});

test('a search matches a category by name (all its issues) or by its issues\' names (only those); case-insensitive; an empty result is empty', () => {
  const name = m.categoryAccordion(issues, 'NETWORK');
  const network = withCategory.filter((i) => i.category.toLowerCase().includes('network')).length;
  assert.ok(name.some((g) => /network/i.test(g.category)));
  assert.equal(name.find((g) => /network/i.test(g.category)).count, network, 'a category matched by name keeps all its issues');
  const sample = withCategory.find((i) => !/network/i.test(i.category));
  const word = sample.name.split(/\s+/)[0].toLowerCase();
  for (const g of m.categoryAccordion(issues, word)) {
    const matched = g.category.toLowerCase().includes(word);
    for (const t of g.byServiceType) for (const i of t.issues) assert.ok(matched || i.name.toLowerCase().includes(word), `${g.category}: ${i.name}`);
  }
  assert.ok(m.categoryAccordion(issues, word).some((g) => g.byServiceType.some((t) => t.issues.some((i) => i.id === sample.id))), 'the issue it was taken from is found');
  assert.deepEqual(m.categoryAccordion(issues, 'zzzz-no-such'), []);
  assert.deepEqual(m.categoryAccordion(issues, '   ').length, m.categoryAccordion(issues, '').length, 'blank = no search');
});

