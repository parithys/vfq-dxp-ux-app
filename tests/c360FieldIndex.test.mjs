// Customer 360 in-page search: pages, sections and individual field labels, each with its full path.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { boot, load, close } from './harness.mjs';

let m;
before(async () => {
  await boot();
  m = await load('/src/workspace/customer360/queryFlow/containerIndex.ts');
});
after(close);
const index = JSON.parse(fs.readFileSync(new URL('../public/config/c360-field-index.json', import.meta.url), 'utf8')).entries;
const all = () => true;

test('the field index is generated from the section sources and is up to date', () => {
  const out = execFileSync('python3', ['reference/scripts/build_c360_field_index.py', '--check'], { encoding: 'utf8' });
  assert.match(out, /In sync/);
  assert.ok(index.length > 200);
  for (const e of index) assert.ok(e.tab && e.field, JSON.stringify(e));
});

test('"Credit Score" is found with its whole route: Alerts & Risks > Risk & Eligibility Indicators > Credit Score', () => {
  const hits = m.searchHierarchy('credit score', all, index);
  const risk = hits.find((h) => h.level === 'field' && h.tab === 'alerts-risks');
  assert.deepEqual(risk.path, ['Alerts & Risks', 'Risk & Eligibility Indicators', 'Credit Score']);
  assert.equal(risk.field, 'Credit Score');
  assert.equal(risk.sectionId, 'c360-risk-eligibility-indicators');
  // The same label on another page is its own result with its own route.
  assert.ok(hits.filter((h) => h.field === 'Credit Score').length >= 2);
  for (const h of hits) assert.equal(h.path[h.path.length - 1].toLowerCase().includes('credit') , true, h.path.join(' > '));
});

test('results are not limited to page or section names: every label in the index is found by its own name, under its own route', () => {
  for (const e of index) {
    if (m.TAB_LABELS[e.tab] === undefined) continue;
    const hits = m.searchHierarchy(e.field.length < 3 ? e.field + '   ' : e.field, all, index);
    if (e.field.length < 3) continue; // under three characters nothing is searched
    const want = [m.TAB_LABELS[e.tab], ...(e.section ? [e.section] : []), e.field];
    assert.ok(hits.some((h) => h.level === 'field' && h.path.join('>') === want.join('>')), want.join(' > '));
  }
});

test('pages, sections and fields are all found, and results of the same page - and of the same section - sit next to each other', () => {
  const hits = m.searchHierarchy('billing', all, index);
  assert.ok(['page', 'section', 'field'].every((l) => hits.some((h) => h.level === l)));
  assert.deepEqual(hits.find((h) => h.level === 'page').path, ['Billing & Payments']);
  assert.equal(hits.find((h) => h.level === 'section').path.length, 2);
  // A page's results are one run: once the list leaves a page it does not come back to it.
  const left = new Set();
  let current;
  for (const h of hits) {
    if (h.tab !== current) {
      assert.ok(!left.has(h.tab), `${h.tab} comes back after other pages`);
      if (current) left.add(current);
      current = h.tab;
    }
  }
  // Within a page: the page itself first, then each section followed by its own fields (one run per section), then fields that sit in no section.
  for (const tab of new Set(hits.map((h) => h.tab))) {
    const run = hits.filter((h) => h.tab === tab);
    const levels = run.map((h) => h.level);
    if (levels.includes('page')) assert.equal(levels[0], 'page', tab);
    const seen = new Set();
    let sec = 'start';
    for (const h of run.filter((x) => x.level !== 'page')) {
      const id = h.sectionId ?? null;
      if (id !== sec) {
        assert.ok(!seen.has(id), `${tab}: section ${id} comes back`);
        seen.add(id);
        sec = id;
      }
      if (h.level === 'section') assert.equal(run.filter((x) => x.sectionId === h.sectionId).indexOf(h), 0, 'a section result leads its own fields');
    }
    const rest = run.filter((h) => h.level !== 'page');
    const firstBare = rest.findIndex((h) => !h.sectionId);
    if (firstBare >= 0) assert.ok(rest.slice(firstBare).every((h) => !h.sectionId), `${tab}: fields with no section come last`);
  }
});

test('only pages the role has are searched, and a search starts at three characters', () => {
  const noAlerts = (tab) => tab !== 'alerts-risks';
  assert.ok(m.searchHierarchy('credit score', noAlerts, index).every((h) => h.tab !== 'alerts-risks'));
  assert.deepEqual(m.searchHierarchy('cr', all, index), []);
  assert.deepEqual(m.searchHierarchy('  ', all, index), []);
  assert.deepEqual(m.searchHierarchy('zzzqqq', all, index), []);
});

test('the section search that was there is unchanged', () => {
  const before = m.searchContainers('account', all).map((e) => e.title);
  assert.ok(before.includes('Account Details') || before.includes('Account Summary') || before.length > 0);
  assert.ok(m.searchContainers('billing profile', all).some((e) => e.title === 'Billing Profile(s)'));
  assert.deepEqual(m.searchContainers('b', all), []);
});
