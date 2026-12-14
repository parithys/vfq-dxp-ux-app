// The interaction filled from the selected Query Issue: Interaction Type, Topic, Sub-topic, Area - and who may change them.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m, p;
before(async () => {
  await boot();
  m = await load('/src/workspace/customer360/queryFlow/interactionModel.ts');
  p = await load('/src/engines/agentPrivilegeEngine.ts');
});
after(close);
const issues = JSON.parse(fs.readFileSync(new URL('../public/config/query-issues.json', import.meta.url), 'utf8')).issues;
const na = (v) => v === undefined || /^#?N\/A$/i.test(String(v).trim());

test('the four fields come from the issue\'s own workbook columns, and an N/A is left empty', () => {
  const one = issues.find((i) => i.id === 'QI-PAYMENT-REVERSAL-TRANSFER');
  assert.deepEqual(m.classificationOf(one), { interactionType: one.ticketCategory, topic: 'Payment Issue', subTopic: 'Payment Issue - Reversal/Transfer', area: one.area });
  const blank = m.classificationOf({ id: 'x', name: 'x', summary: 'N/A', subSummary: '#N/A', area: undefined });
  assert.deepEqual([blank.topic, blank.subTopic, blank.area], [undefined, undefined, undefined]);
  // Over the whole catalogue: a field is filled exactly when the workbook has a real value for it.
  for (const i of issues) {
    const c = m.classificationOf(i);
    assert.equal(c.topic !== undefined, !na(i.summary) && !!i.summary, i.id);
    assert.equal(c.subTopic !== undefined, !na(i.subSummary) && !!i.subSummary, i.id);
    assert.equal(c.area !== undefined, !na(i.area) && !!i.area, i.id);
  }
});

test('overrides sit on top of the Knowledge Base values; changing the Topic drops the old Sub-topic; the Interaction Type cannot be changed', () => {
  const base = { interactionType: 'Complaints', topic: 'Payment Issue', subTopic: 'Payment Issue - Reversal/Transfer', area: 'Billing' };
  assert.deepEqual(m.withOverrides(base, {}), base);
  assert.deepEqual(m.withOverrides(base, { area: 'Collections' }), { ...base, area: 'Collections' });
  assert.deepEqual(m.withOverrides(base, { topic: 'Bill Issue' }), { ...base, topic: 'Bill Issue', subTopic: undefined });
  assert.deepEqual(m.withOverrides(base, { topic: 'Bill Issue', subTopic: 'Bill Issue - Late' }), { ...base, topic: 'Bill Issue', subTopic: 'Bill Issue - Late' });
  assert.deepEqual(m.withOverrides(base, { topic: 'Payment Issue' }), base, 'the same Topic keeps its Sub-topic');
  assert.deepEqual(m.OVERRIDABLE_FIELDS, ['topic', 'subTopic', 'area']);
  assert.equal(m.withOverrides(base, { interactionType: 'Requests' }).interactionType, 'Complaints');
});

test('the Sub-topics offered are exactly those of the Topic in force', () => {
  const c = m.classificationChoices(issues, 'Payment Issue');
  const expected = [...new Set(issues.filter((i) => i.summary === 'Payment Issue').map((i) => i.subSummary).filter((v) => !na(v)))].sort((a, b) => a.localeCompare(b));
  assert.deepEqual(c.subTopics, expected);
  assert.ok(c.subTopics.length > 0);
  assert.deepEqual(m.classificationChoices(issues, undefined).subTopics, []);
  assert.ok(c.topics.includes('Payment Issue') && c.areas.length > 3);
});

test('the interaction record carries the Knowledge Base information, and an update changes only that', () => {
  const issue = issues.find((i) => i.id === 'QI-PAYMENT-REVERSAL-TRANSFER');
  const input = { id: 'ACT-1', accountId: 'ACC-1', customerId: 'C1', channel: 'Store', agentId: 'USR-1', issue, serviceType: 'Mobile Complaints', msisdn: '+97455512001', classification: m.classificationOf(issue) };
  const rec = m.buildInteractionRecord(input);
  assert.deepEqual([rec.activityNumber, rec.accountId, rec.customerId, rec.channel, rec.status, rec.queryIssue, rec.topic, rec.subTopic, rec.serviceType, rec.msisdn], ['ACT-1', 'ACC-1', 'C1', 'Store', 'Open', issue.name, 'Payment Issue', 'Payment Issue - Reversal/Transfer', 'Mobile Complaints', '+97455512001']);
  const upd = m.interactionUpdate({ ...input, classification: { ...input.classification, area: 'Collections' } });
  assert.equal(upd.queryArea, 'Collections');
  for (const k of ['activityNumber', 'accountId', 'customerId', 'channel', 'status', 'transactionDate', 'agentId']) assert.ok(!(k in upd), `${k} is not rewritten by an update`);
});

test('the kept interaction reads back, and a malformed one is nothing', () => {
  const state = { id: 'ACT-9', overrides: { topic: 'T', area: 'A' } };
  assert.deepEqual(m.parseInteraction(JSON.stringify(state)), state);
  for (const raw of [null, undefined, '', 'x', '{}', '{"id": 5}', '[]']) assert.equal(m.parseInteraction(raw), undefined, String(raw));
  assert.deepEqual(m.parseInteraction('{"id":"A","overrides":{"topic":5,"nope":"x"}}'), { id: 'A', overrides: {} });
  assert.notEqual(m.interactionKey('C1'), m.interactionKey('C2'));
});

test('only the roles that resolve complaints may override; every other role works with the Knowledge Base\'s values', () => {
  const personas = JSON.parse(fs.readFileSync(new URL('../public/config/personas.json', import.meta.url), 'utf8'));
  const list = Array.isArray(personas) ? personas : personas.personas;
  const holders = list.filter((x) => x.capabilities.includes('ticket-resolve')).map((x) => x.id).sort();
  assert.equal(holders.length, 3);
  for (const x of list) assert.equal(p.canOverrideInteractionFields(x.id), holders.includes(x.id), x.id);
  assert.equal(p.canOverrideInteractionFields(undefined), false);
});
