import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { load, close } from './harness.mjs';

const m = await load('/src/workspace/customer360/queryFlow/interactionModel.ts');
const issue = { id: 'q1', name: 'Roaming Data', category: 'Service Related' };
const input = { id: 'ACT-1', accountId: 'A', customerId: 'C', channel: 'Store', agentId: 'u', issue, serviceType: 'Mobile Complaints', msisdn: '1', classification: {} };

test('an interaction starts Open; a query refresh never overwrites the status or the agent\'s comments', () => {
  assert.equal(m.buildInteractionRecord(input).status, 'Open');
  const upd = m.interactionUpdate(input);
  assert.ok(!('status' in upd) && !('comments' in upd));
});

test('closing records Resolved/Unresolved, and the agent\'s comments only when written', () => {
  assert.deepEqual(m.INTERACTION_RESOLUTIONS, ['Unresolved', 'Resolved']);
  const a = m.interactionClosure('Resolved', '  Customer confirmed  ');
  assert.equal(a.status, 'Resolved');
  assert.equal(a.comments, 'Customer confirmed');
  assert.ok(a.closedAt);
  const b = m.interactionClosure('Unresolved', '   ');
  assert.equal(b.status, 'Unresolved');
  assert.ok(!('comments' in b));
});

after(close);

test('closing records every entered detail and only the ones filled', () => {
  const c = m.interactionClosure('Unresolved', ' note ', { activityType: 'Customer Interaction', channel: 'Store', topic: 'T', subTopic: '', interactionType: 'Complaints', description: ' d ' });
  assert.equal(c.status, 'Unresolved');
  assert.equal(c.comments, 'note');
  assert.equal(c.description, 'd');
  assert.equal(c.activityType, 'Customer Interaction');
  assert.ok(!('subTopic' in c), 'an empty value is not written');
});

test('Close Interaction opens the closure form in a side drawer (no pre-filled block) with the mandatory details only (no outcome or auto-closure line)', async () => {
  const fs = (await import('node:fs'));
  const f = fs.readFileSync('src/workspace/customer360/queryFlow/CloseInteractionDrawer.tsx', 'utf8');
  for (const t of ['<Drawer', 'label="Activity Type"', 'label="Channel"', 'label="Topic"', 'label="Sub-Topic"', 'label="Interaction Type"', 'label="Resolution Status"', 'label="Description"', 'label="Comments"']) assert.ok(f.includes(t), t);
  for (const t of ['Pre-Filled from Account Overview', '<Modal', 'prefill', 'Outcome:', 'Auto-closure', 'autoClosureDays']) assert.ok(!f.includes(t), `no ${t}`);
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /setCloseForm\(\{ resolution: resolution \?\? 'Resolved', comments \}\)/);
  assert.doesNotMatch(card, /prefill=/);
  assert.match(card, /<EmptyState compact title="No Matches Found"/);
});
