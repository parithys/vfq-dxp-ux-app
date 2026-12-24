// The Send SMS drawer offers only the templates for the ticket's issue: a template that names a TT Category, Area or Sub-Area must equal the ticket's; a level it leaves blank restricts nothing.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m;
before(async () => {
  await boot();
  m = await load('/src/modules/trouble-ticketing-complaints/screens/TicketCommunicationTab.tsx');
});
after(close);

const templates = JSON.parse(fs.readFileSync('public/mock-data/sms-templates.json', 'utf8'));
const rows = Array.isArray(templates) ? templates : templates.records ?? templates.items;
const offered = (issue) => rows.filter((t) => m.templateFitsIssue(t, issue)).map((t) => t.keyword).sort();
const generic = rows.filter((t) => !t.ttCategory && !t.ttArea && !t.ttSubArea).map((t) => t.keyword);

test('with no issue every template is offered', () => {
  assert.equal(offered(undefined).length, rows.length);
  assert.equal(offered({}).length, rows.length);
});

test('a Plan Downgrade issue offers its own template and the generic ones, and excludes every other issue\'s', () => {
  const got = offered({ ttCategory: 'Requests', area: 'Account Management', subArea: 'Plan Downgrade' });
  assert.deepEqual(got, [...generic, 'Plan Downgrade'].sort());
  for (const other of ['Disconnection', 'Retention', 'Refund Request', 'Migration to Prepay', '5G Outdoor TT', 'BC Change Request', 'Automatic TON SMS']) assert.ok(!got.includes(other), other);
});

test('an issue with no template of its own gets only the generic ones; spelling and punctuation do not matter', () => {
  assert.deepEqual(offered({ ttCategory: 'Complaint', area: 'Data', subArea: 'Mobile Internet' }), [...generic].sort());
  assert.ok(offered({ ttCategory: 'requests', area: 'account-management', subArea: 'RETENTION' }).includes('Retention'));
});

test('offered + excluded = all, and a category alone keeps its area templates', () => {
  const issue = { ttCategory: 'Requests' };
  assert.equal(offered(issue).length + rows.filter((t) => !m.templateFitsIssue(t, issue)).length, rows.length);
  assert.ok(offered(issue).includes('Disconnection') && !offered(issue).includes('5G Outdoor TT'));
});
