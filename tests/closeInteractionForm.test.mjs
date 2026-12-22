// The Close Interaction form holds exactly the fields of the business's list: no more, none missing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';


// The list as given (22 Dec 2026).
const LIST = ['Activity #', 'MSISDN #', 'Service MSISDN #', 'Category', 'Topic', 'Sub-Topic', 'Area', 'Language', 'Channel', 'Transaction Date', 'Status', 'Contact Role', 'Ticket #', 'Created By', 'Last Modified Date', 'Description', 'Comments'];
const src = fs.readFileSync('src/workspace/customer360/queryFlow/CloseInteractionDrawer.tsx', 'utf8');

test('the form shows the 17 listed fields and nothing else', () => {
  const facts = [...src.matchAll(/^\s+\['([^']+)', facts\./gm)].map((m) => m[1]);
  const fields = [...src.matchAll(/\blabel="([^"]+)"/g)].map((m) => m[1]).filter((l) => !/^Interaction (details|facts)$/.test(l));
  assert.deepEqual([...facts, ...fields].sort(), [...LIST].sort());
});

test('closing never writes the two types the form no longer asks for: the interaction keeps the ones it has', () => {
  const page = fs.readFileSync('src/modules/trouble-tickets/TroubleshootingWorkspace.tsx', 'utf8');
  const initial = page.slice(page.indexOf('const closeInitial'), page.indexOf('const closeIssues'));
  assert.doesNotMatch(initial, /activityType|interactionType/);
  assert.match(page, /ticketNumber: text\(activity\?\.ticketId\)/);
});
