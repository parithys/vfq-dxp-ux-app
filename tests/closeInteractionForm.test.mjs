// The Close Interaction form holds exactly the fields of the business's list, each read-only or editable as the list says.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, close } from './harness.mjs';

after(close);

// The list as given (22 Dec 2026, the later of that day's two).
const READ_ONLY = ['Activity #', 'Transaction Date', 'Last Modified Date', 'Created By'];
const EDITABLE = ['MSISDN #', 'Service MSISDN #', 'Category', 'Area', 'Contact Role', 'Topic', 'Sub-Topic', 'Language', 'Description', 'Comments', 'Activity Type', 'Interaction Type', 'Resolution Status'];
const src = fs.readFileSync('src/workspace/customer360/queryFlow/CloseInteractionDrawer.tsx', 'utf8');
const page = fs.readFileSync('src/modules/trouble-tickets/TroubleshootingWorkspace.tsx', 'utf8');
const model = await load('/src/workspace/customer360/queryFlow/interactionModel.ts');
const { CHANNEL_OF_SOURCE } = await load('/src/engines/presentMsisdn.ts');

test('the four system fields are read-only text, and nothing else is', () => {
  const facts = [...src.matchAll(/^\s+\['([^']+)', facts\./gm)].map((m) => m[1]);
  assert.deepEqual(facts.sort(), [...READ_ONLY].sort());
});

test('every other listed field is an editable control, once, and there is no field outside the list', () => {
  const controls = [...src.matchAll(/<(Select|Textarea|Input)\s+label="([^"]+)"([^\n]*)/g)].map((m) => ({ kind: m[1], label: m[2], rest: m[3] }));
  const editable = controls.filter((c) => !/\breadOnly\b/.test(c.rest)).map((c) => c.label);
  assert.deepEqual(editable.sort(), [...EDITABLE, 'Channel'].sort());
  // The Channel is the one field that is both: read-only when what started the interaction set it.
  assert.deepEqual(controls.filter((c) => /\breadOnly\b/.test(c.rest)).map((c) => c.label), ['Channel']);
  assert.match(src, /\{channelSource \? \(\s*<Input label="Channel"/);
});

test('the Channel set by a Qnomy ticket or a call is one the form offers', () => {
  const { channels } = JSON.parse(fs.readFileSync('public/config/interaction-closure.json', 'utf8'));
  assert.equal(CHANNEL_OF_SOURCE.qnomy.channel, 'Store');
  assert.equal(CHANNEL_OF_SOURCE.call.channel, 'Call Center');
  for (const { channel } of Object.values(CHANNEL_OF_SOURCE)) assert.ok(channels.includes(channel), channel);
});

test('the Activity Types are the field list\'s own', () => {
  const { activityTypes } = JSON.parse(fs.readFileSync('public/config/interaction-closure.json', 'utf8'));
  assert.deepEqual(activityTypes, ['Complaint', 'Enquiry', 'Other', 'Others', 'Request', 'Sales']);
});

test('Resolution Status offers both outcomes', () => {
  assert.match(src, /label="Resolution Status"[^\n]*INTERACTION_RESOLUTIONS\.map/);
  assert.deepEqual([...model.INTERACTION_RESOLUTIONS].sort(), ['Resolved', 'Unresolved']);
});

test('what is entered is saved under the activity record\'s names, and never over its place (area)', () => {
  const details = model.closureDetails({ msisdn: '1', serviceMsisdn: '2', category: 'Service Related', area: 'Roaming', activityType: 'Complaint', interactionType: 'Complaints' });
  assert.deepEqual(details, { msisdn: '1', serviceMsisdn: '2', queryCategory: 'Service Related', queryArea: 'Roaming', type: 'Complaint', interactionType: 'Complaints' });
});

test('the Categories and Interaction Types offered are all of the catalogue\'s, with nothing for an unknown one', () => {
  const issue = (category, ticketCategory) => ({ id: 'x', name: 'x', category, ticketCategory });
  assert.deepEqual(model.closureChoices([issue('B', 'Complaints'), issue('A', '#N/A'), issue('B', 'Complaints')]), { categories: ['A', 'B'], interactionTypes: ['Complaints'] });
});

test('a guide continued without its interaction record writes the whole record when it is closed', () => {
  assert.match(page, /if \(activities && !activity\) await createRecord\('customer-activities', \{ \.\.\.buildGuideInteraction\(/);
});

test('the sections and their fields are in the approved order; Area, not drawn in the design, closes the classification', () => {
  const sections = src.split('<FormSection ').slice(2).map((part) => [part.match(/title="([^"]+)"/)[1], [...new Set([...part.matchAll(/\blabel="([^"]+)"/g)].map((m) => m[1]))]]);
  assert.deepEqual(sections, [
    ['Identifiers', ['MSISDN #', 'Service MSISDN #']],
    ['Interaction Classification', ['Category', 'Channel', 'Topic', 'Sub-Topic', 'Language', 'Contact Role', 'Area']],
    ['Type & Resolution', ['Activity Type', 'Interaction Type', 'Resolution Status']],
    ['Details & Comments', ['Description', 'Comments']],
  ]);
});

test('the mandatory fields are the list\'s own', () => {
  const MANDATORY = ['area', 'channel', 'topic', 'subTopic', 'language', 'description', 'comments', 'activityType', 'interactionType'];
  const required = [...src.match(/const REQUIRED = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(required.sort(), [...MANDATORY].sort());
  assert.match(src, /label="Resolution Status" required/);
  assert.match(src, /<Input label="Channel" required/);
  // Transaction Date is mandatory and read-only, so it never depends on the activity record having one.
  assert.match(page, /transactionDate: text\(activity\?\.transactionDate\) \|\| draft\.startedAt/);
});
