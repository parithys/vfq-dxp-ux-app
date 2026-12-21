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

