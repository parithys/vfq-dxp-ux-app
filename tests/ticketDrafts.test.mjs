// Save and Exit keeps a ticket as a draft (ticket-drafts); the Draft Tickets tab lists it; Continue brings the Create Ticket page back as it was left.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m, cm;
before(async () => {
  await boot();
  m = await load('/src/workspace/support/ticketDraftModel.ts');
  cm = await load('/src/workspace/support/createTicketModel.ts');
});
after(close);

const read = (f) => fs.readFileSync(f, 'utf8');
const ctx = { customer: { customerId: 'CUST-1', name: 'Sara Al-Kuwari' }, issue: { id: 'QI-X', name: 'Dropped Calls' }, serviceType: 'Mobile Complaints', lines: [], description: 'd', interactionId: 'ACT-1', classification: {} };

test('the draft number is the ticket number the draft keeps, made unique against every ticket and other draft', () => {
  assert.equal(m.uniqueDraftNumber('TT-472868', new Set()), 'TT-472868');
  assert.equal(m.uniqueDraftNumber('TT-472868', new Set(['TT-472868'])), 'TT-472869', 'the next free number of the same form');
  assert.equal(m.uniqueDraftNumber('TT-472868', new Set(['TT-472868', 'TT-472869', 'TT-472870'])), 'TT-472871');
  assert.equal(m.uniqueDraftNumber('TT-000099', new Set(['TT-000099'])), 'TT-000100', 'the width is kept');
  assert.equal(m.uniqueDraftNumber('DRAFT', new Set(['DRAFT'])), 'DRAFT-1', 'a number with no digits gets one');
});

test('a draft record carries what is needed to reopen the page exactly: the context, every form value, the numbers, who saved it and when', () => {
  const form = { description: 'Slow data', refs: ['+97455513003', '+97455520010'], queue: 'FL Agents', attachments: [{ name: 'a.pdf', size: 10 }], issueValues: { a: 'b' }, ticketId: 'ignored' };
  const rec = m.buildTicketDraftRecord({ draftId: 'TT-472868', context: ctx, form, msisdns: ['+97455513003', '+97455520010'], savedAt: '2026-12-14T10:00:00.000Z', savedBy: 'USR-1101' });
  assert.deepEqual({ ...rec, context: undefined, form: undefined }, { draftId: 'TT-472868', customerId: 'CUST-1', customerName: 'Sara Al-Kuwari', issueId: 'QI-X', issueName: 'Dropped Calls', serviceType: 'Mobile Complaints', msisdns: ['+97455513003', '+97455520010'], savedAt: '2026-12-14T10:00:00.000Z', savedBy: 'USR-1101', context: undefined, form: undefined });
  assert.deepEqual(rec.context, ctx);
  assert.deepEqual({ ...rec.form, ticketId: undefined, savedAt: undefined }, { ...form, ticketId: undefined, savedAt: undefined }, 'every value entered is kept');
  assert.equal(rec.form.ticketId, 'TT-472868', 'the form carries the draft number');
  // Reopening writes the form where the page reads it, and the page reads that key.
  assert.equal(m.storageKeyOfDraft(rec), cm.draftKey('CUST-1', 'QI-X'));
});

test('an agent sees the drafts they saved, the latest first; a draft with no owner is everyone\'s', () => {
  const d = (id, at, by) => ({ draftId: id, savedAt: at, savedBy: by });
  const list = [d('A', '2026-12-14T08:00:00Z', 'USR-1101'), d('B', '2026-12-14T09:00:00Z', 'USR-1101'), d('C', '2026-12-14T10:00:00Z', 'USR-2'), d('D', '2026-12-14T07:00:00Z', undefined)];
  assert.deepEqual(m.draftsOfAgent(list, 'USR-1101').map((x) => x.draftId), ['B', 'A', 'D']);
  assert.deepEqual(m.draftsOfAgent(list, 'USR-2').map((x) => x.draftId), ['C', 'D']);
  assert.equal(m.draftsOfAgent([], 'USR-1101').length, 0);
});

test('Save and Exit writes the draft, submit and cancel remove it, and Continue restores it', () => {
  const page = read('src/workspace/support/CreateTicketPage.tsx');
  const save = page.slice(page.indexOf('const saveAndExit'), page.indexOf('const trySubmit'));
  assert.match(save, /uniqueDraftNumber\(draftTicketId, taken\)/, 'a unique number');
  assert.match(save, /existing\.map\(\(t\) => t\.ticketId\)/, 'unique against the tickets');
  assert.match(save, /createRecord\('ticket-drafts'/);
  assert.match(save, /updateRecord\('ticket-drafts', 'draftId'/, 'saving again updates the same draft');
  assert.match(save, /description, actualIssue, refs, queue, source, ttCategory, area, subArea, attachments, issueValues/, 'every value of the form');
  assert.match(save, /buildTicketDraftRecord\(\{ draftId, context: ctx/, 'the query\'s context');
  assert.doesNotMatch(save, /createRecord\('trouble-tickets'/, 'nothing is submitted');
  assert.match(page, /onClick=\{\(\) => void saveAndExit\(\)\}>Save and Exit<\/Button>/);
  assert.match(page, /await removeRecord\('ticket-drafts', 'draftId', draftTicketId\)/);
  const submit = page.slice(page.indexOf('const submit = async'), page.indexOf('const submit = async') + 6000);
  assert.match(submit, /await dropSavedDraft\(\);/, 'a submitted ticket leaves the list');
  assert.match(page.slice(page.indexOf('const cancelTicket'), page.indexOf('const saveAndExit')), /await dropSavedDraft\(\);/, 'a cancelled draft leaves the list');
  const list = read('src/modules/trouble-ticketing-complaints/screens/TicketDrafts.tsx');
  const detail = read('src/modules/trouble-ticketing-complaints/screens/DraftTicketDetail.tsx');
  assert.match(detail, /sessionStorage\.setItem\(storageKeyOfDraft\(draft\), JSON\.stringify\(draft\.form\)\)/, 'Continue Editing puts the saved values where the page reads them');
  assert.match(detail, /navigate\(CREATE_TICKET_PATH, \{ state: draft\.context \}\)/);
  assert.doesNotMatch(list, /Clear selection|setDiscarding|key: 'actions'/, 'no per-row buttons and no Clear selection: a draft is opened from its number');
  assert.doesNotMatch(list, /Tickets you saved with Save and Exit/, 'no caption above the table');
  assert.match(list, /<Link className="link-truncate font-semibold" to=\{`\$\{DETAIL_PATH\}\?id=\$\{encodeURIComponent\(d\.draftId\)\}`\}>\{d\.draftId\}<\/Link>/, 'the draft number opens the Ticket Details page');
});

test('Draft Tickets is a tab of the Tickets dashboard, with its own list in place of the ticket filters and table', () => {
  const dash = read('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx');
  assert.match(dash, /\{ key: 'drafts', label: `Draft Tickets \(\$\{myDrafts\.length\}\)` \}/);
  assert.match(dash, /\{tab === 'drafts' \? \(\s*<TicketDrafts drafts=\{myDrafts\} \/>/);
  assert.match(dash, /const TAB_KEYS = \['every', 'all', 'queues', 'drafts'/, 'the tab is remembered like the others');
  assert.ok(fs.existsSync('public/mock-data/ticket-drafts.json'));
  assert.deepEqual(JSON.parse(read('public/mock-data/ticket-drafts.json')), [], 'no drafts to start with');
  assert.match(read('src/engines/mockDataEngine.ts'), /'ticket-drafts'/);
});

test('the Ticket Details page shows a draft with everything saved, Continue Editing and a confirmed Discard Draft that returns to the Draft Tickets list', () => {
  const detail = read('src/modules/trouble-ticketing-complaints/screens/TicketDetail.tsx');
  assert.match(detail, /return draft \? <DraftTicketDetail draft=\{draft\} \/> : <TicketDetailBody \/>;/, 'a draft number opens the draft, any other the ticket');
  const d = read('src/modules/trouble-ticketing-complaints/screens/DraftTicketDetail.tsx');
  for (const must of ['Customer', 'Query', 'Service Type', 'Ticket Type', 'Actual Issue', 'Source', 'TT Category', 'Area', 'Sub Area', 'Queue', 'Service MSISDNs', 'Ticket Description', 'Attachments', 'form.issueValues'])
    assert.ok(d.includes(must), must);
  assert.match(d, /onClick=\{\(\) => setConfirming\(true\)\}>Discard Draft<\/Button>/, 'Discard Draft opens the confirmation first');
  assert.match(d, /<Modal\s+open=\{confirming\}/);
  const discard = d.slice(d.indexOf('const discard = async'), d.indexOf('return (\n    <div className="p-8'));
  assert.match(discard, /removeRecord\('ticket-drafts', 'draftId', draft\.draftId\)/);
  assert.match(discard, /goToDraftList\(navigate\)/, 'redirected to the Draft Tickets list');
  assert.match(d, /JSON\.stringify\(\{ tab: 'drafts' \}\)/, 'the dashboard opens on the Draft Tickets tab');
  assert.match(d, /Continue Editing/);
});

test('Draft Tickets bulk selection follows the tickets table: a box per row, Select All in the header, Discard Selected (n), a confirmation, then the drafts go', () => {
  const list = read('src/modules/trouble-ticketing-complaints/screens/TicketDrafts.tsx');
  assert.match(list, /key: 'select',[\s\S]*?aria-label="Select all draft tickets"[\s\S]*?checked=\{allOn \? true : chosen\.length > 0 \? 'indeterminate' : false\}/, 'Select All, partly ticked when some are');
  assert.ok(list.indexOf("key: 'select'") < list.indexOf("key: 'draftId'"), 'the box is the first column');
  assert.match(list, /aria-label=\{`Select draft \$\{d\.draftId\}`\}/);
  assert.match(list, /Discard Selected \(\{chosen\.length\}\)<\/Button>/);
  assert.match(list, /\{chosen\.length > 0 && \(/, 'the bar shows only with a selection');
  assert.match(list, /onClick=\{\(\) => setBulkOpen\(true\)\}/, 'the button asks first');
  assert.match(list, /Promise\.all\(targets\.map\(\(d\) => ops\.removeRecord\('ticket-drafts', 'draftId', d\.draftId\)\)\)/);
  assert.match(list, /const chosen = drafts\.filter\(\(d\) => selected\.has\(d\.draftId\)\)/, 'a draft that is gone cannot stay selected');
});
