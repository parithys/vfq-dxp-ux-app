// Smart Search ("How can we help today?") can be paused or left and resumed exactly where it was (CRE-01.10).
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, close } from './harness.mjs';

after(close);

const flow = await load('/src/workspace/customer360/queryFlow/queryFlowModel.ts');
const kept = await load('/src/modules/trouble-tickets/useKeptState.ts');
const snapshot = await load('/src/modules/trouble-tickets/customerSnapshotModel.ts');
const base = { query: 'Calls', issueId: 'TT-335', msisdnRefs: [], msisdnNone: false, manualType: '', category: '', serviceType: '' };
const view = { typed: 'Calls while abr', typeView: 'Roaming', shown: 100, hitsShown: 30, pausedAt: '2026-12-22T08:00:00.000Z' };
const memoryStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k), keys: () => [...m.keys()] };
};

test('a search comes back with everything it had: query, chosen issue, unsearched text, list, how much was shown, and that it was paused', () => {
  assert.deepEqual(flow.parseSnapshot(JSON.stringify({ ...base, view })), { ...base, view });
});

test('text typed but not searched, or a Ticket Type list alone, is something to keep', () => {
  const none = { ...base, query: '', issueId: '' };
  const blank = { typed: '', typeView: '', shown: 50, hitsShown: 15, pausedAt: '' };
  assert.equal(flow.isEmptySnapshot({ ...none, view: blank }), true);
  assert.equal(flow.isEmptySnapshot({ ...none, view: { ...blank, typed: 'roam' } }), false);
  assert.equal(flow.isEmptySnapshot({ ...none, view: { ...blank, typeView: 'Roaming' } }), false);
});

test('a snapshot saved before pausing existed, or a damaged view, still resumes the search', () => {
  assert.deepEqual(flow.parseSnapshot(JSON.stringify(base)), base);
  assert.deepEqual(flow.parseSnapshot(JSON.stringify({ ...base, view: { typed: 5, shown: -1, hitsShown: 'x' } })), { ...base, view: { typed: '', typeView: '', shown: 0, hitsShown: 0, pausedAt: '' } });
});

test('guide state is kept per key, separately, and cleared on sign-out with the other vfq- keys', () => {
  const s = memoryStorage();
  kept.keep('ACT-1:text', 'half an ans', s);
  kept.keep('ACT-2:text', 'other', s);
  assert.equal(kept.readKept('ACT-1:text', '', s), 'half an ans');
  assert.equal(kept.readKept('ACT-2:text', '', s), 'other');
  assert.equal(kept.readKept('ACT-3:text', 'initial', s), 'initial');
  assert.ok(s.keys().every((k) => k.startsWith('vfq-')));
  kept.keep('ACT-1:text', undefined, s);
  assert.equal(kept.readKept('ACT-1:text', 'initial', s), 'initial');
});

test('unreadable or blocked storage falls back to the initial value', () => {
  const broken = { getItem: () => '{not json', setItem: () => { throw new Error('full'); }, removeItem() {} };
  assert.equal(kept.readKept('k', 'initial', broken), 'initial');
  assert.doesNotThrow(() => kept.keep('k', 'v', broken));
});

test('coming back from the ticket screen keeps the search that led to the guide', () => {
  const page = fs.readFileSync('src/modules/trouble-tickets/TroubleTicketWorkflowPage.tsx', 'utf8');
  assert.match(page, /\.\.\.parseSnapshot\(sessionStorage\.getItem\(key\)\), issueId: guideId/);
});

test('a guide gets the Interaction Type of its query issue, and none when the issues disagree or none match', () => {
  const issue = (summary, subSummary, ticketCategory) => ({ id: 'x', name: 'x', summary, subSummary, ticketCategory });
  const issues = [issue('Roaming', 'Roaming Calls', 'Complaints'), issue('Bill', 'Copy', 'Complaints'), issue('Bill', 'Copy', 'Mobile Requests'), issue('Net', 'Down', '#N/A')];
  assert.equal(snapshot.interactionTypeOfGuide(issues, { summary: 'Roaming', subSummary: 'Roaming Calls' }), 'Complaints');
  assert.equal(snapshot.interactionTypeOfGuide(issues, { summary: 'Bill', subSummary: 'Copy' }), undefined);
  assert.equal(snapshot.interactionTypeOfGuide(issues, { summary: 'Net', subSummary: 'Down' }), undefined);
  assert.equal(snapshot.interactionTypeOfGuide(issues, { summary: '', subSummary: '' }), undefined);
});
