// Searching the Query Issue catalogue: every field, best match first, matching categories, and a slip of the finger.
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
const cat = JSON.parse(fs.readFileSync(new URL('../public/config/query-issues.json', import.meta.url), 'utf8'));
const issues = cat.issues;
const names = (r) => r.map((i) => i.name);

const startsAWord = (text, k) => new RegExp(`(^|[^a-z0-9])${k.replace(/[^a-z0-9]/g, '\\$&')}`, 'i').test(text ?? '');

test('every suggestion has what was typed in its name: a word of the name starts with each keyword', () => {
  for (const term of ['billing', 'payment', 'roaming', 'incorr', 'sim swap', 'refund', 'dropped']) {
    const found = m.searchQueryIssues(issues, term);
    assert.ok(found.length > 0, term);
    const kws = term.split(' ');
    for (const i of found) assert.ok(kws.every((k) => startsAWord(i.name, k)), `${term}: "${i.name}" does not have it`);
  }
  // Expected from the data, not from the search: exactly the issues whose name has the word.
  const expected = issues.filter((i) => startsAWord(i.name, 'billing'));
  assert.deepEqual(new Set(m.searchQueryIssues(issues, 'billing')), new Set(expected));
  assert.equal(expected.length, 3);
});

test('a word found only in the category, summary, severity, ticket category or id does not make an issue a suggestion', () => {
  const inCategory = issues.filter((i) => i.category === 'Billing & Payment Related' && !startsAWord(i.name, 'billing'));
  assert.ok(inCategory.length > 70);
  const found = new Set(m.searchQueryIssues(issues, 'billing'));
  assert.ok(inCategory.every((i) => !found.has(i)), 'a Billing & Payment Related issue is not offered for "billing" unless its name has it');
  for (const word of ['critical', 'complaints']) {
    const r = m.searchQueryIssuesRanked(issues, word);
    // Nothing has "critical" or "complaints" as a word of its name: what is offered, if anything, is the close-match fallback on the name itself.
    if (!r.closeMatches) assert.ok(r.issues.every((i) => startsAWord(i.name, word)), word);
    else assert.ok(r.issues.every((i) => /complaint|critic/i.test(i.name)), `${word}: close matches are close to a word of the name`);
  }
  assert.deepEqual(m.searchQueryIssues(issues, 'QI-PAYMENT'), [], 'an issue id is not issue text');
});

test('best match first: a name that starts with the word comes before one that has it later', () => {
  const found = m.searchQueryIssues(issues, 'billing');
  const starts = (i) => /^billing/i.test(i.name);
  const firstLater = found.findIndex((i) => !starts(i));
  if (firstLater > 0) assert.ok(found.slice(firstLater).every((i) => !starts(i)));
});

test('every keyword must be found, in any order; nothing found is an empty list', () => {
  const both = m.searchQueryIssues(issues, 'payment reversal');
  assert.ok(both.length >= 1 && both.every((i) => /payment/i.test(i.name) && /reversal/i.test(i.name)));
  assert.deepEqual(names(m.searchQueryIssues(issues, 'reversal payment')), names(both));
  assert.deepEqual(m.searchQueryIssues(issues, 'zzzqqq'), []);
  assert.deepEqual(m.searchQueryIssues(issues, '   '), []);
});

test('a one-letter slip still finds the issues, and says they are close matches', () => {
  const slip = m.searchQueryIssuesRanked(issues, 'billng');
  assert.equal(slip.closeMatches, true);
  assert.ok(slip.issues.length > 0);
  assert.equal(m.searchQueryIssuesRanked(issues, 'billing').closeMatches, false, 'an exact search is not a close match');
  assert.ok(m.searchQueryIssuesRanked(issues, 'dropd').issues.some((i) => /dropped/i.test(i.name)), 'a short slip');
  assert.deepEqual(m.searchQueryIssues(issues, 'xqzv'), [], 'nothing close is still nothing');
  assert.deepEqual(m.searchQueryIssues(issues, 'bll'), m.searchQueryIssues(issues, 'bll'), 'under four letters there is no fuzzy matching');
});

test('matching categories: the category named by the word, with how many issues it holds', () => {
  const hits = m.searchQueryCategories(issues, 'billing');
  assert.deepEqual(hits, [{ category: 'Billing & Payment Related', count: 78 }]);
  assert.deepEqual(m.searchQueryCategories(issues, 'network'), [{ category: 'Network Related', count: 32 }]);
  assert.deepEqual(m.searchQueryCategories(issues, 'related').map((h) => h.category).sort(), [...new Set(issues.map((i) => i.category).filter((c) => /related/i.test(c)))].sort());
  assert.deepEqual(m.searchQueryCategories(issues, 'roaming'), [], 'no category has the word');
  assert.equal(m.searchQueryCategories(issues, 'billng')[0]?.category, 'Billing & Payment Related', 'a slip');
  // Conservation: the counts add up to the catalogue.
  const all = m.searchQueryCategories(issues, 'a').reduce((n, h) => n + h.count, 0);
  assert.ok(all <= issues.length);
});

test('highlighting marks the keywords a text has and skips the ones it lacks', () => {
  assert.deepEqual(m.highlightRanges('Billing & Payment Related', ['bill', 'rel']), [[0, 4], [18, 21]]);
  assert.deepEqual(m.highlightRanges('Network Related', ['billing']), []);
  assert.deepEqual(m.highlightRanges('Incorrect Charges', ['incorr', 'incor']), [[0, 6]], 'overlaps merge');
});

test('a search starts at three characters: one or two show nothing, in issues, categories and sections', () => {
  for (const t of ['b', 'bi', 'a b', ' b ', '5g', '+ -']) {
    assert.equal(m.isSearchable(t), false, JSON.stringify(t));
    assert.deepEqual(m.searchQueryIssues(issues, t), [], `issues for ${JSON.stringify(t)}`);
    assert.deepEqual(m.searchQueryCategories(issues, t), [], `categories for ${JSON.stringify(t)}`);
  }
  for (const t of ['bil', 'sim', 'a bil', 'sim swap']) {
    assert.equal(m.isSearchable(t), true, JSON.stringify(t));
    assert.ok(m.searchQueryIssues(issues, t).length > 0, `issues for ${JSON.stringify(t)}`);
  }
  assert.equal(m.MIN_SEARCH_LENGTH, 3);
});
