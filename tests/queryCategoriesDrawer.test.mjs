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

test('the drawer is opened from a button at the right of the hero band and is an accordion with a search, over the page', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /<div className="split-top gap-4">[\s\S]*?How can we help today\?[\s\S]*?onClick=\{\(\) => setCategoriesOpen\(true\)\}>[\s\S]*?Query Categories/);
  assert.match(card, /<QueryCategoriesDrawer\s+open=\{categoriesOpen\}[\s\S]*?onClose=\{\(\) => setCategoriesOpen\(false\)\}/);
  const d = fs.readFileSync('src/workspace/customer360/queryFlow/QueryCategoriesDrawer.tsx', 'utf8');
  assert.match(d, /title="Query Categories"/);
  assert.match(d, /placeholder="Search categories"/);
  assert.match(d, /aria-expanded=\{isOpen\}/);
  assert.match(d, /aria-controls=\{panel\}/);
});

test('the Preview Details drawer runs Recent Tickets and the detail groups (no Query Summary section; its values still make the ticket description); has no External Systems and no Resolution section (Mark as Resolved and Create Ticket end it); the detail groups are always shown (no expand / collapse)', () => {
  const src = fs.readFileSync('src/workspace/customer360/queryFlow/QueryPreviewModal.tsx', 'utf8');
  const titles = [...src.matchAll(/<SectionCard (?:wide )?(?:flush )?icon=\{IC\.\w+\} title=("[^"]+"|\{`[^`]+`\})/g)].map((m) => m[1]);
  assert.deepEqual(titles.map((t) => t.replace(/\(\$\{(?:openTickets|lineTickets)\.length\}\)/, '').replace(/[`{}"]/g, '').trim()), ['Recent Tickets']);
  assert.doesNotMatch(src, /title="Query Summary"/, 'the Query Summary section is gone');
  assert.doesNotMatch(src, /title="Additional Details"/, 'the groups (Account & Plan, Other Details ...) are the headings; there is no Additional Details heading');
  assert.doesNotMatch(src, /title="Resolution"/);
  assert.match(src, /Mark as Resolved/);
  assert.doesNotMatch(src, /External Systems/);
  assert.match(src, /ticketServiceIdentifiers\(t as/, 'Recent Tickets are scoped to the selected MSISDN with the ticket-service rule the Network Details use');
  assert.doesNotMatch(src, /detailsOpen|onToggle|aria-expanded/, 'the preview sections do not expand or collapse');
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /className="shrink-0 row gap-2 on-dark-chip-btn"/, 'the Query Categories button lays its icon beside its label');
});
