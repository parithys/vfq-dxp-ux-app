// Create Ticket: configurable duplicate rules, CPE ownership, external-system data and the interaction's troubleshooting capture.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, close } from './harness.mjs';

let t, i;
before(async () => {
  t = await load('/src/workspace/support/createTicketModel.ts');
  i = await load('/src/workspace/customer360/queryFlow/interactionModel.ts');
});
after(close);

const NOW = Date.parse('2026-12-09T00:00:00Z');
const day = (n) => new Date(NOW - n * 86400000).toISOString();
const cand = { customerId: 'C1', category: 'Mobile Complaints', area: 'Data - Roaming', msisdns: ['+97455513048'] };
const tk = (o) => ({ ticketId: 'T', customerId: 'C1', status: 'Open', category: 'Mobile Complaints', area: 'Data - Roaming', msisdns: ['+97455513048'], ...o });

test('the default rules keep the duplicate check as it was', () => {
  const r = t.findDuplicates(cand, [tk({ ticketId: 'A' }), tk({ ticketId: 'B', status: 'Cancelled' }), tk({ ticketId: 'C', status: 'Closed', closedAt: day(3) }), tk({ ticketId: 'D', status: 'Closed', closedAt: day(30) })], NOW);
  assert.deepEqual(r.open.map((x) => x.ticketId), ['A']);
  assert.deepEqual(r.reopenable.map((x) => x.ticketId), ['C']);
});

test('the match fields, the window and the statuses come from the rules', () => {
  const existing = [tk({ ticketId: 'A', area: 'Billing - Bill' }), tk({ ticketId: 'C', status: 'Closed', closedAt: day(10) })];
  assert.equal(t.findDuplicates(cand, existing, NOW).open.length, 0); // other area is no duplicate by default
  const noArea = t.mergeTicketRules({ duplicateCheck: { matchFields: ['serviceType', 'msisdn'] } });
  assert.deepEqual(t.findDuplicates(cand, existing, NOW, noArea).open.map((x) => x.ticketId), ['A']);
  const wide = t.mergeTicketRules({ duplicateCheck: { reopenWindowDays: 14 } });
  assert.deepEqual(t.findDuplicates(cand, existing, NOW, wide).reopenable.map((x) => x.ticketId), ['C']);
  const ignoreClosed = t.mergeTicketRules({ duplicateCheck: { ignoreStatuses: ['Cancelled', 'Closed'] } });
  assert.equal(t.findDuplicates(cand, existing, NOW, ignoreClosed).reopenable.length, 0);
});

test('the shipped ticket-rules.json is valid and merges over the defaults', () => {
  const cfg = JSON.parse(fs.readFileSync('public/config/ticket-rules.json', 'utf8'));
  const rules = t.mergeTicketRules(cfg);
  assert.deepEqual(rules.externalSystems, ['AM', 'BNG', 'IN']);
  assert.ok(rules.duplicateCheck.reopenWindowDays > 0 && rules.duplicateCheck.matchFields.length > 0);
  assert.deepEqual(t.mergeTicketRules(undefined), t.DEFAULT_TICKET_RULES);
  assert.equal(t.mergeTicketRules({ transferTroubleshooting: false }).duplicateCheck.reopenWindowDays, t.DEFAULT_TICKET_RULES.duplicateCheck.reopenWindowDays);
});

test('CPE belongs to a customer only through its sales order on that customer\'s own account', () => {
  const accounts = [{ accountId: 'A1', customerId: 'C1' }, { accountId: 'A2', customerId: 'C2' }];
  const assets = [{ accountId: 'A1', orderNumber: 'O1' }, { accountId: 'A2', orderNumber: 'O2' }, { accountId: 'A1', orderNumber: null }];
  const cpes = [{ id: 'X1', salesOrderId: 'O1' }, { id: 'X2', salesOrderId: 'O2' }, { id: 'X3', salesOrderId: null }, { id: 'X4' }, { id: 'X5', salesOrderId: 'O9' }];
  assert.deepEqual(t.cpeForCustomer('C1', accounts, assets, cpes).map((c) => c.id), ['X1']);
  assert.deepEqual(t.cpeForCustomer('C2', accounts, assets, cpes).map((c) => c.id), ['X2']);
  assert.deepEqual(t.cpeForCustomer('C3', accounts, assets, cpes), []);
});

test('external-system data: every service has AM plus IN (mobile) or BNG (other), once each, and every record has fields', () => {
  const data = JSON.parse(fs.readFileSync('public/mock-data/external-system-data.json', 'utf8'));
  const by = new Map();
  for (const r of data) {
    assert.ok(Object.keys(r.retrievedFields).length > 0, r.id);
    const set = by.get(r.identifier) ?? [];
    set.push(r.system);
    by.set(r.identifier, set);
  }
  for (const [id, systems] of by) {
    assert.deepEqual([...systems].sort(), id.startsWith('+974') ? ['AM', 'IN'] : ['AM', 'BNG'], id);
  }
  const customers = JSON.parse(fs.readFileSync('public/mock-data/customers.json', 'utf8'));
  for (const c of customers.filter((x) => x.lineType && x.phone)) assert.ok(by.has(c.phone), `${c.customerId} ${c.phone}`);
  const assets = JSON.parse(fs.readFileSync('public/mock-data/installed-assets.json', 'utf8'));
  for (const a of assets.filter((x) => x.serviceId)) assert.ok(by.has(a.serviceId), a.serviceId);
});

test('the interaction keeps its troubleshooting steps, and a repeated retrieval replaces the earlier one', () => {
  let s = { id: 'ACT-1', overrides: {} };
  s = i.addStep(s, 'Query selected', 'Roaming Data');
  s = i.addExternal(s, { system: 'BNG', identifier: 'SVC-1', retrievedAt: 'a', fields: { 'Session State': 'Online' } });
  s = i.addExternal(s, { system: 'BNG', identifier: 'SVC-1', retrievedAt: 'b', fields: { 'Session State': 'Offline' } });
  s = i.addExternal(s, { system: 'AM', identifier: 'SVC-1', retrievedAt: 'c', fields: {} });
  assert.equal(s.external.length, 2);
  assert.equal(s.external.find((c) => c.system === 'BNG').fields['Session State'], 'Offline');
  assert.equal(s.steps.length, 4);
  assert.equal(s.steps.at(-1).detail, 'No data returned');
  assert.deepEqual(i.parseInteraction(JSON.stringify(s)), s); // survives the session storage round trip
  const rec = i.buildInteractionRecord({ id: 'ACT-1', customerId: 'C', channel: 'Store', issue: { id: 'q', name: 'N' }, classification: {}, steps: s.steps, external: s.external });
  assert.equal(rec.troubleshootingSteps.length, 4);
  assert.equal(rec.externalSystemDetails.length, 2);
});

test('escalation is offered until the ticket is Resolved (Solved) or Closed, and not to one already Escalated, Cancelled or awaiting approval', async () => {
  const d = await load('/src/modules/trouble-ticketing-complaints/screens/ticketDetailModel.ts');
  const status = ['Not Solved', 'Assigned', 'Escalate', 'Pending Approval', 'Solved', 'Completed', 'Closed', 'Cancelled'];
  assert.deepEqual(status.filter((s) => d.canEscalate(s)), ['Not Solved', 'Assigned']);
});

test('the escalation drawer takes a listed reason only; the reopen window comes from the configured rules', () => {
  const dr = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketDrawers.tsx', 'utf8');
  assert.doesNotMatch(dr, /Or Type a Reason|escalateCustomReason/);
  assert.match(dr, /label="Escalation Sub-Reason"/);
  const detail = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketDetail.tsx', 'utf8');
  assert.doesNotMatch(detail, /REOPEN_WINDOW_DAYS/);
  assert.match(detail, /duplicateCheck\.reopenWindowDays/);
});

test('a ticket created from a query shows every field Create Ticket captured; one raised another way shows none', async () => {
  const d = await load('/src/modules/trouble-ticketing-complaints/screens/ticketDetailModel.ts');
  const created = { ticketId: 'T1', customerId: 'C', status: 'Not Solved', category: 'Mobile Complaints', area: 'Roaming - Data', subArea: 'Data', queue: 'Q', priority: '3-Medium', createdBy: 'USR-1101',
    ticketType: 'Complaint', source: 'Customer', ttCategory: 'Complaints', severity: 'Critical', queryCategory: 'Service Related', queryIssue: 'Roaming Data', interactionType: 'Complaints', topic: 'Roaming', subTopic: 'Roaming Data',
    interactionId: 'ACT-1', msisdns: ['+97455513048', '+97455520041'], description: 'Line 1\nLine 2' };
  const rows = Object.fromEntries(d.ticketInformationRows(created).map((r) => [r.label, r.value]));
  assert.deepEqual(rows, { 'Ticket Type': 'Complaint', 'Service Type': 'Mobile Complaints', Source: 'Customer', 'TT Category': 'Complaints', Area: 'Roaming', 'Sub Area': 'Data', Severity: 'Critical',
    'Query Category': 'Service Related', 'Query Issue': 'Roaming Data', 'Interaction Type': 'Complaints', Topic: 'Roaming', 'Sub-Topic': 'Roaming Data', 'Linked Activity': 'ACT-1',
    'Service MSISDNs': '+97455513048, +97455520041', 'Created By': 'USR-1101', 'Ticket Description': 'Line 1\nLine 2' });
  const partial = d.ticketInformationRows({ ...created, source: undefined, msisdns: [], description: '  ' });
  assert.equal(partial.find((r) => r.label === 'Source').value, '-');
  assert.equal(partial.find((r) => r.label === 'Service MSISDNs').value, '-');
  assert.equal(partial.find((r) => r.label === 'Ticket Description').value, '-');
  assert.deepEqual(d.ticketInformationRows({ ticketId: 'T2', customerId: 'C', status: 'Not Solved', category: 'x', queue: 'q', priority: 'p' }), []);
});

test('Create Ticket stores the description the agent wrote', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /^\s+description,$/m);
});

test('the L3 Reference is changed only by a role that may change the ticket, and the save checks it too', async () => {
  const { boot } = await import('./harness.mjs');
  await boot();
  const perm = await load('/src/modules/trouble-ticketing-complaints/screens/ticketPermissions.ts');
  const personas = JSON.parse(fs.readFileSync('public/config/personas.json', 'utf8'));
  const id = (name) => personas.find((p) => p.name === name).id;
  for (const n of ['Authorized Officer', 'MNP', 'Field Engineer', 'View Only', 'Direct Sales']) assert.equal(perm.canChangeTicketAs(id(n)), false, n);
  for (const n of ['Retail Sales', 'Customer Care', 'Retention', 'Dispatcher', 'Supervisor', 'Complaints']) assert.equal(perm.canChangeTicketAs(id(n)), true, n);
  const tab = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketDetailsTab.tsx', 'utf8');
  assert.match(tab, /const saveL3 = \(value: string\) => \{\s*if \(!l3Editable\) return;/);
  assert.match(tab, /disabled=\{!l3Editable\}/);
});

test('ASG-08: the bell announces the tickets assigned to the agent that are still Assigned, newest first', async () => {
  const a = await load('/src/engines/ticketAssignment.ts');
  const t = (id, status, assignedTo, assignedAt) => ({ ticketId: id, status, assignedTo, assignedAt });
  const list = [t('A', 'Assigned', 'Current Agent', '2026-12-01T00:00:00Z'), t('B', 'Assigned', 'Current Agent', '2026-12-05T00:00:00Z'), t('C', 'Solved', 'Current Agent', '2026-12-06T00:00:00Z'),
    t('D', 'Assigned', 'Layla Hassan', '2026-12-06T00:00:00Z'), t('E', 'Not Solved', null, null)];
  assert.deepEqual(a.ticketsAssignedTo(list, a.SIGNED_IN_ASSIGNEE).map((x) => x.ticketId), ['B', 'A']);
  assert.deepEqual(a.ticketsAssignedTo(list, 'Layla Hassan').map((x) => x.ticketId), ['D']);
  const src = fs.readFileSync('src/navigation/useWorkflowInbox.ts', 'utf8');
  assert.match(src, /kind: 'assignment'/);
  assert.match(src, /canPerformFeature\(personaId, 'tickets\.detail-view', 'View'\)/);
});

test('Submit with something missing marks each missing field instead of staying disabled', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  for (const f of ['Source', 'TT Category', 'Area', 'Sub Area', 'Ticket Description', 'Queue']) assert.match(page, new RegExp(`error=\\{flag\\('${f}'\\)\\}`), f);
  assert.doesNotMatch(page, /flag\('Service MSISDN'\)/, 'an MSISDN is optional: nothing is flagged for it');
  assert.match(page, /onClick=\{trySubmit\} disabled=\{duplicates\.open\.length > 0 \|\| blocked/);
  // the missing list is the same one that stops the submit, so a marked field is exactly a missing one
  assert.match(page, /const flag = \(label: string\)[^\n]*missing\.includes\(label\)/);
});

test('ticket details are editable by the current owner only: unassigned or someone else\'s tickets are read-only', async () => {
  const { boot } = await import('./harness.mjs');
  await boot();
  const perm = await load('/src/modules/trouble-ticketing-complaints/screens/ticketPermissions.ts');
  assert.equal(perm.isTicketOwner({ assignedTo: 'Current Agent' }), true);
  for (const o of [{ assignedTo: null }, {}, { assignedTo: '' }, { assignedTo: 'Layla Hassan' }]) assert.equal(perm.isTicketOwner(o), false, JSON.stringify(o));
  const tab = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketDetailsTab.tsx', 'utf8');
  assert.match(tab, /const l3Editable = canChange && isTicketOwner\(ticket\) && \(ticket\.status === 'Not Solved' \|\| ticket\.status === 'Assigned'\)/);
  assert.match(tab, /const saveL3 = \(value: string\) => \{\s*if \(!l3Editable\) return;/);
});

test('Create Ticket sections run Classification, Issue Details, Attachments, unnumbered; the customer\'s services are chosen with Add More MSISDN', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  const order = [...page.matchAll(/<SectionTitle(?: required)?>([^<]+)<\/SectionTitle>/g)].map((m) => m[1]);
  assert.deepEqual(order, ['Classification', 'Issue Details', 'Attachments']);
  assert.doesNotMatch(page, /ticket-section-num|SectionTitle n=/);
  assert.match(page, /Add More MSISDN\s*<\/Button>/);
  assert.match(page, /<SectionTitle required>Attachments<\/SectionTitle>/, 'attachments are mandatory and marked so');
});

test('Create Ticket needs at least one attachment: Submit is held, and the form says Attachments is missing', async () => {
  const m = await import('./harness.mjs').then((h) => h.load('/src/workspace/support/createTicketModel.ts'));
  const base = { description: 'x', selectedLines: 0, availableLines: 0, queueRequired: false, queue: '', classification: { source: 'a', ttCategory: 'b', area: 'c', subArea: 'd' } };
  assert.deepEqual(m.missingFields({ ...base, attachments: 0 }), ['Attachments']);
  assert.deepEqual(m.missingFields({ ...base, attachments: 1 }), []);
  assert.deepEqual(m.missingFields(base), [], 'a caller that does not say how many files are attached is not asking');
});

test('the ticket\'s Agent ID, Linked Activity and Priority sit in the Priority, Severity and Assignment card, not in a strip above the form', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  const card = page.slice(page.indexOf('Priority, Severity and Assignment</h2>'));
  const facts = [...card.matchAll(/<Fact label="([^"]+)"/g)].map((m) => m[1]);
  // How urgent it is and when, then who handles it, then where it came from.
  assert.deepEqual(facts.filter((f) => f !== 'Severity Condition').slice(0, 6), ['Priority', 'Severity', 'SLA Target', 'Queue', 'Agent ID', 'Linked Activity']);
  assert.doesNotMatch(page, /aria-label="Ticket summary"/);
  assert.doesNotMatch(page, /Select at least one service MSISDN/, 'an MSISDN is optional: no message asks for one');
  assert.match(page, /Add More MSISDN/, 'more numbers can still be added');
});

test('seeded ticket timelines are consistent: due = created + the configured SLA target, and every event sits between creation and closing', () => {
  const tickets = JSON.parse(fs.readFileSync('public/mock-data/trouble-tickets.json', 'utf8'));
  const customers = new Map(JSON.parse(fs.readFileSync('public/mock-data/customers.json', 'utf8')).map((c) => [c.customerId, c]));
  const ref = fs.readFileSync('src/data/reference/ticketReferenceData.ts', 'utf8');
  const [, qatari, other] = ref.match(/nationality === 'Qatari' \? (\d+) : (\d+)/).map(Number);
  const iso = /^\d{4}-\d\d-\d\dT\d\d:\d\d/;
  const events = (o, acc = []) => {
    for (const [k, v] of Object.entries(o ?? {})) {
      if (['slaDueAt', 'closedAt', 'createdAt'].includes(k)) continue;
      if (typeof v === 'string' && iso.test(v)) acc.push(Date.parse(v));
      else if (Array.isArray(v)) v.forEach((x) => (x && typeof x === 'object' ? events(x, acc) : typeof x === 'string' && iso.test(x) && acc.push(Date.parse(x))));
      else if (v && typeof v === 'object') events(v, acc);
    }
    return acc;
  };
  for (const t of tickets) {
    const hours = customers.get(t.customerId).nationality === 'Qatari' ? qatari : other;
    const created = Date.parse(t.createdAt);
    assert.equal(t.slaTargetHours, hours, `${t.ticketId} target follows the customer's nationality`);
    // The operations sample's due times follow its stated time remaining (the clock pauses while a ticket waits), so only the others are exactly created + target.
    if (String(t._note ?? '').startsWith('Operations sample')) assert.ok(Date.parse(t.slaDueAt) > created, `${t.ticketId} due after creation`);
    else assert.equal(Date.parse(t.slaDueAt) - created, hours * 3600000, `${t.ticketId} due = created + target`);
    const ev = events(t);
    assert.ok(ev.every((e) => e >= created), `${t.ticketId} nothing happens before it was created`);
    if (t.status === 'Closed') {
      assert.ok(t.closedAt && Date.parse(t.closedAt) > created, `${t.ticketId} closed after creation`);
      assert.ok(ev.every((e) => e <= Date.parse(t.closedAt)), `${t.ticketId} nothing after closing`);
    } else assert.equal(t.closedAt ?? null, null, `${t.ticketId} only a Closed ticket has a closing time`);
    if (t.assignedAt) assert.ok(Date.parse(t.assignedAt) >= created, `${t.ticketId} assigned after creation`);
  }
});

test('issue-specific fields follow the design reference: common group on every ticket, the Roaming Data template for that issue, then the Actual Issue', async () => {
  const cfg = JSON.parse(fs.readFileSync('public/config/ticket-issue-fields.json', 'utf8'));
  const g = t.issueFieldGroups(cfg, 'Roaming Data');
  assert.deepEqual(g.map((x) => x.title), ['Location, Device & Network', 'Roaming Data Template', 'Actual Issue']);
  assert.deepEqual(g[0].fields.map((f) => f.label), ['Address / Landmark', 'Latched Site ID', 'Coordinates', 'Zone / Area', 'Device Information', 'Signal Strength', 'Network Mode', 'Radio Access Type', 'Indoor / Outdoor', 'Problem Start Details']);
  assert.deepEqual(g[1].fields.map((f) => f.label), ['Speed Test Results', 'Upload Speed', 'Download Speed', 'Current Balance', 'Preferred Callback Time']);
  assert.deepEqual(g.flatMap((x) => x.fields).filter((f) => f.required).map((f) => f.label), ['Coordinates', 'Preferred Callback Time', 'Actual Issue']);
  assert.equal(g[1].fields.find((f) => f.label === 'Current Balance').type, 'auto');
  assert.deepEqual(t.issueFieldGroups(cfg, 'Slow Data').map((x) => x.title), ['Location, Device & Network', 'Actual Issue'], 'an issue with no template has the common group and the Actual Issue');
  assert.deepEqual(t.issueFieldGroups(undefined, 'Roaming Data'), []);
  for (const f of g.flatMap((x) => x.fields).filter((f) => f.type === 'select')) assert.ok(f.options?.length || f.optionsFrom, `${f.label} has a list`);
});

test('mandatory issue fields: empty ones are named, the app\'s own field is never the agent\'s to fill, and every field is stored in order', () => {
  const cfg = JSON.parse(fs.readFileSync('public/config/ticket-issue-fields.json', 'utf8'));
  const g = t.issueFieldGroups(cfg, 'Roaming Data');
  assert.deepEqual(t.missingIssueFields(g, {}), ['Coordinates', 'Preferred Callback Time', 'Actual Issue']);
  assert.deepEqual(t.missingIssueFields(g, { coordinates: ' 25.2,51.5 ', preferredCallbackTime: 'Morning', comments: '   ' }), ['Actual Issue']);
  assert.deepEqual(t.missingIssueFields(g, { coordinates: 'x', preferredCallbackTime: 'Evening', comments: 'y', currentBalance: '' }), []);
  const entries = t.issueFieldEntries(g, { coordinates: '25.2,51.5', currentBalance: 'QAR 120', comments: 'ok' });
  assert.equal(entries.length, 16, 'every field of every group is stored');
  assert.deepEqual(entries.find((e) => e.label === 'Coordinates'), { group: 'Location, Device & Network', label: 'Coordinates', value: '25.2,51.5' });
  assert.equal(entries.find((e) => e.label === 'Latched Site ID').value, '');
});

test('the ticket details show the stored issue fields grouped as entered, empty ones as "-"', async () => {
  const d = await load('/src/modules/trouble-ticketing-complaints/screens/ticketDetailModel.ts');
  const groups = d.issueFieldGroupsOf({ issueFields: [{ group: 'A', label: 'x', value: '1' }, { group: 'A', label: 'y', value: '' }, { group: 'B', label: 'z', value: ' ' }] });
  assert.deepEqual(groups, [{ title: 'A', rows: [{ label: 'x', value: '1' }, { label: 'y', value: '-' }] }, { title: 'B', rows: [{ label: 'z', value: '-' }] }]);
  assert.deepEqual(d.issueFieldGroupsOf({}), []);
});

test('Create Ticket ends with Cancel Ticket (asks first, then drops the draft), Save and Exit (keeps it) and Submit Ticket', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  const order = [page.indexOf('>Cancel Ticket</Button>'), page.indexOf('>Save and Exit</Button>'), page.indexOf("'Submit Ticket'")];
  assert.ok(order[0] > 0 && order[0] < order[1] && order[1] < order[2], 'Cancel Ticket, Save and Exit, Submit Ticket in that order');
  assert.match(page, /onClick=\{\(\) => setCancelOpen\(true\)\}>Cancel Ticket<\/Button>/, 'the first button asks before discarding');
  // The cancellation is a side drawer: a Reason for Cancellation (mandatory) and Additional Details (optional); Cancel Ticket is held until a reason is chosen.
  const modal = page.slice(page.indexOf('<Drawer\n        open={cancelOpen}'), page.indexOf('</Drawer>'));
  assert.ok(modal.length > 0, 'a Drawer, not a Modal');
  assert.doesNotMatch(page, /<Modal/);
  assert.match(modal, /title="Cancel Ticket Draft"/);
  assert.match(modal, /not yet submitted/);
  assert.match(modal, /Cancelling discards the details entered so far\. Activity \{ctx\.interactionId\} stays recorded on the customer\./);
  assert.match(modal, />Keep Draft<\/Button>/);
  assert.match(modal, /<Select label="Reason for Cancellation" required/);
  assert.match(modal, /<Textarea label="Additional Details"/);
  assert.doesNotMatch(modal.slice(modal.indexOf('<Textarea')), /required/, 'the additional details are optional');
  assert.match(modal, /onClick=\{\(\) => void cancelTicket\(\)\} disabled=\{!cancelReason\}>Cancel Ticket<\/Button>/, 'no reason, no cancellation');
  const cancel = page.slice(page.indexOf('const cancelTicket'), page.indexOf('const saveAndExit'));
  assert.match(cancel, /if \(!cancelReason\) return;/, 'cancelling needs a reason');
  assert.match(cancel, /draftCancelReason: cancelReason/);
  assert.match(cancel, /draftCancelDetails: cancelDetails\.trim\(\)/);
  assert.match(cancel, /sessionStorage\.removeItem\(key\)/);
  assert.doesNotMatch(page.slice(page.indexOf('const saveAndExit'), page.indexOf('const trySubmit')), /removeItem/, 'Save and Exit keeps the draft');
  assert.match(page, /const ticketId = draftTicketId;/, 'the number shown on the draft is the one the ticket gets');
});

test('Add More opens the Select MSISDNs drawer: search, selected count, primary on ticket, bulk entry with Add Numbers in the drawer footer; the first selected is the primary line', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /onClick=\{\(\) => setMsisdnsOpen\(true\)\}>\s*Add More/);
  assert.match(page, /const selected = refs\.map\(\(r\) => lines\.find\(\(l\) => l\.ref === r\)\)/, 'the ticket\'s MSISDNs follow the order chosen, primary first');
  const d = fs.readFileSync('src/workspace/support/SelectMsisdnsDrawer.tsx', 'utf8');
  for (const text of ['Select MSISDNs for This Ticket', 'Search by MSISDN or Plan', 'Primary on Ticket', 'Add MSISDNs in Bulk']) assert.ok(d.includes(text), text);
  assert.match(d, /\{chosen\} of \{lines\.length\} selected/);
  assert.doesNotMatch(d, /Make Primary|bulkNote|keeps its own tracking|Clear All|onClear: \(\) => void/);
  assert.match(d, /footer=\{\s*<div className="actions-end">\s*<Button variant="secondary" onClick=\{cancel\}>Cancel<\/Button>\s*<Button onClick=\{\(\) => \{ if \(bulk\.trim\(\)\) onAddBulk\(\); onClose\(\); \}\}>\{bulk\.trim\(\) \? 'Add Numbers' : 'Done'\}<\/Button>/, 'the footer button is always enabled: Add Numbers when numbers were typed, Done otherwise, and it closes the drawer');
});

test('the MSISDN drawer has a Select All for the services listed, partly ticked when only some are selected', () => {
  const d = fs.readFileSync('src/workspace/support/SelectMsisdnsDrawer.tsx', 'utf8');
  assert.match(d, /aria-label="Select all MSISDNs for this ticket"/);
  assert.doesNotMatch(d, /subtitle="[^"]+"|can cover several services/, 'no subtitle line under the title');
  assert.match(d, /<li className="row-rule">\s*<div className="row gap-3 px-4 py-3">\s*<Checkbox\s+id="tt-drawer-select-all"/, 'Select All sits in a row built like the service rows, so it lines up with their checkboxes');
  assert.match(d, /Select All<\/label>\s*<Badge variant="success">\{chosen\} of \{lines\.length\} selected<\/Badge>/, 'the count shares its row, at the right');
  assert.match(d, /shownSelected === shown\.length \? true : shownSelected > 0 \? 'indeterminate' : false/);
  assert.match(d, /onSelectMany\(shown\.map\(\(l\) => l\.ref\), c === true\)/);
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /onSelectMany=\{\(many, on\) => \{\s*setRefs\(\(r\) => \(on \? \[\.\.\.r, \.\.\.many\.filter\(\(x\) => !r\.includes\(x\)\)\] : r\.filter\(\(x\) => !many\.includes\(x\)\)\)\);/);
});

test('contextual visibility: a rule shows or hides a section by the query\'s service type, category, issue or the TT Category; no rule means always shown', () => {
  const v = t.isVisibleFor;
  assert.equal(v(undefined, { serviceType: 'Mobile Complaints' }), true);
  assert.equal(v({ hideFor: { serviceTypes: ['Mobile Complaints'] } }, { serviceType: 'Mobile Complaints' }), false);
  assert.equal(v({ hideFor: { serviceTypes: ['Mobile Complaints'] } }, { serviceType: 'Fixed/5G Complaints' }), true);
  assert.equal(v({ showFor: { categories: ['Network Related'] } }, { category: 'Network Related' }), true);
  assert.equal(v({ showFor: { categories: ['Network Related'] } }, { category: 'Billing & Payment Related' }), false);
  assert.equal(v({ showFor: { issues: ['Roaming Data'], serviceTypes: ['Mobile Complaints'] } }, { issue: 'Roaming Data', serviceType: 'Mobile Requests' }), false, 'every named dimension must match');
  assert.equal(v({ hideFor: { ttCategories: ['Complaints'] } }, { ttCategory: 'Complaints' }), false);
  assert.equal(v({ hideFor: {}, showFor: {} }, {}), true, 'empty lists name nothing');
});

test('CPE Details is hidden for mobile queries and shown for fixed / 5G and mixed ones; the rule is configured, and unknown stays visible', () => {
  const rules = t.mergeTicketRules(JSON.parse(fs.readFileSync('public/config/ticket-rules.json', 'utf8')));
  const show = (serviceType) => t.isVisibleFor(rules.visibility.cpeDetails, { serviceType });
  assert.equal(show('Mobile Complaints'), false);
  assert.equal(show('Mobile Requests'), false);
  for (const s of ['Fixed/5G Complaints', 'Fixed/5G Request', 'Mobile/Fixed/5G Complaints', 'Any']) assert.equal(show(s), true, s);
  assert.deepEqual(t.mergeTicketRules({}).visibility, t.DEFAULT_TICKET_RULES.visibility);
});

test('issue-specific groups and fields follow the query: a hidden field is neither shown, required nor stored', () => {
  const cfg = JSON.parse(fs.readFileSync('public/config/ticket-issue-fields.json', 'utf8'));
  const shaped = structuredClone(cfg);
  shaped.common.fields.find((f) => f.label === 'Coordinates').showFor = { categories: ['Network Related'] };
  shaped.templates['Roaming Data'].hideFor = { serviceTypes: ['Fixed/5G Complaints'] };
  const roaming = t.issueFieldGroups(shaped, 'Roaming Data', { serviceType: 'Mobile Complaints', category: 'Service Related', issue: 'Roaming Data' });
  assert.ok(!roaming[0].fields.some((f) => f.label === 'Coordinates'), 'Coordinates is for Network Related only');
  assert.deepEqual(t.missingIssueFields(roaming, {}), ['Preferred Callback Time', 'Actual Issue']);
  assert.ok(!t.issueFieldEntries(roaming, {}).some((e) => e.label === 'Coordinates'));
  const fixed = t.issueFieldGroups(shaped, 'Roaming Data', { serviceType: 'Fixed/5G Complaints', category: 'Network Related', issue: 'Roaming Data' });
  assert.deepEqual(fixed.map((g) => g.title), ['Location, Device & Network', 'Actual Issue'], 'the template group is hidden for fixed / 5G');
  assert.ok(fixed[0].fields.some((f) => f.label === 'Coordinates'));
  assert.deepEqual(t.issueFieldGroups(cfg, 'Roaming Data', { serviceType: 'Mobile Complaints', category: 'Service Related', issue: 'Roaming Data' }).map((g) => g.title), t.issueFieldGroups(cfg, 'Roaming Data').map((g) => g.title), 'for the reference issue every group shows');
});

test('the page applies the rules to CPE Details and to the issue fields; it has no Back button and no context line, and its actions float at the bottom', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /const showCpe = info\('cpeDetails'\) && isVisibleFor\(rules\.visibility\.cpeDetails, about\)/);
  assert.match(page, /issueFieldGroups\(fieldsConfig, issue\.name, about\)/);
  assert.match(page, /\{showCpe && <Fact label="CPE Details"/);
  assert.doesNotMatch(page, /Troubleshooting context carried|titleAction=/);
  assert.match(page, /<div className="actions-end floating-actions">/);
  assert.match(page, /const about = \{ serviceType, category: issue\.category, issue: issue\.name, ttCategory \}/);
});

test('the Location, Device & Network group follows the query: shown for Network Related and for Roaming Data, left out for other categories; the Actual Issue always; a list of entries matches when any one does', () => {
  const cfg = JSON.parse(fs.readFileSync('public/config/ticket-issue-fields.json', 'utf8'));
  const titles = (category, issue) => t.issueFieldGroups(cfg, issue, { category, issue, serviceType: 'Mobile Complaints' }).map((g) => g.title);
  assert.deepEqual(titles('Network Related', 'Dropped Calls'), ['Location, Device & Network', 'Actual Issue']);
  assert.deepEqual(titles('Service Related', 'Roaming Data'), ['Location, Device & Network', 'Roaming Data Template', 'Actual Issue']);
  for (const c of ['Billing & Payment Related', 'Account & Order Related', 'Human Error', 'Requests', 'Retention', 'Digital & eShop Related']) assert.deepEqual(titles(c, 'Some Issue'), ['Actual Issue'], c);
  assert.equal(t.isVisibleFor({ showFor: [{ categories: ['A'] }, { issues: ['X'] }] }, { category: 'B', issue: 'X' }), true);
  assert.equal(t.isVisibleFor({ showFor: [{ categories: ['A'] }, { issues: ['X'] }] }, { category: 'B', issue: 'Y' }), false);
  assert.deepEqual(t.missingIssueFields(t.issueFieldGroups(cfg, 'Some Issue', { category: 'Retention', issue: 'Some Issue' }), {}), ['Actual Issue'], 'a hidden Coordinates is not required');
});

test('Ticket Type: a configured rule wins, else the service type says Complaint or Request, else the agent chooses Query / Complaint / Request', () => {
  const rules = t.mergeTicketRules(JSON.parse(fs.readFileSync('public/config/ticket-rules.json', 'utf8')));
  assert.deepEqual(t.TICKET_TYPES, ['Query', 'Complaint', 'Request']);
  assert.equal(t.ticketTypeOf('Mobile Complaints', undefined, []), 'Complaint');
  assert.equal(t.ticketTypeOf('Fixed/5G Request'), 'Request');
  assert.equal(t.ticketTypeOf('Any'), undefined, '"Any" says none, so it is the agent\'s to choose');
  const q = [{ type: 'Query', when: { issues: ['Bill Explanation'] } }];
  assert.equal(t.ticketTypeOf('Mobile Complaints', { serviceType: 'Mobile Complaints', issue: 'Bill Explanation' }, q), 'Query');
  assert.equal(t.ticketTypeOf('Mobile Complaints', { serviceType: 'Mobile Complaints', issue: 'Other' }, q), 'Complaint');
  assert.deepEqual(rules.ticketTypeRules, [], 'no catalogue issue is information-only, so none is configured');
  assert.match(rules.ticketTypeGuide.Query.whenToUse, /information or clarification/);
  assert.match(rules.ticketTypeGuide.Request.examples, /SIM replacement/);
});

test('Create Ticket shows the troubleshooting preview and a Ticket Type chooser when the type is not derived', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /<h2 className="ticket-section-title">Troubleshooting<\/h2>/);
  assert.match(page, /\{!derivedType && \(\s*<Select\s+label="Ticket Type"/);
});

test('the ticket actions add Send SMS (opens the Communication tab) and Return / Reject for approvers on a ticket Pending Approval', () => {
  const card = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketActionsCard.tsx', 'utf8');
  assert.match(card, /if \(pendingApproval && canDecide\) \{\s*add\('return', \d+, true, \(p\) => btn\('Return', openApproval, p\)\);\s*add\('reject', \d+, false, \(p\) => btn\('Reject', openApproval, p\)\);/);
  assert.match(card, /if \(!terminal\) add\('sms', \d+, true, \(p\) => btn\('Send SMS', openSms, p\)\);/);
  const detail = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketDetail.tsx', 'utf8');
  assert.match(detail, /openSms=\{\(\) => setActiveTab\('communication'\)\}/);
  assert.match(detail, /canDecide=\{canPerformFeature\(activePersonaId, 'tickets\.approval-detail', 'Approve'\) && TICKET_APPROVAL_ELIGIBLE_JOB_TITLES\.includes\(jobTitle \?\? ''\)\}/);
});

test('the number chosen in the Preview is the ticket\'s service MSISDN even when a saved draft holds no selection', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /useState<string\[\]>\(draft\?\.refs\?\.length \? draft\.refs : ctx\?\.lineRefs\?\.length \? ctx\.lineRefs : ctx\?\.lineRef \? \[ctx\.lineRef\] : \[\]\)/, 'every number the agent selected in the Preview, none included');
});

test('the Select MSISDNs drawer lists the primary line first; Service Details lists each number on its own line; Copied on submit is gone', () => {
  const drawer = fs.readFileSync('src/workspace/support/SelectMsisdnsDrawer.tsx', 'utf8');
  assert.match(drawer, /\.sort\(\(a, b\) => Number\(b\.ref === primary\) - Number\(a\.ref === primary\)\)/);
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /<Fact label="Service Details" lines=\{selected\.map\(\(l\) => toLocalMsisdn\(l\.identifier\)\)\} \/>/);
  assert.match(page, /lines\.map\(\(l\) => <span key=\{l\} className="block">\{l\}<\/span>\)/, 'one below the other');
  assert.doesNotMatch(page, /Copied on submit/);
});

test('the Query flow cards are compact, and a Query Service Type never breaks onto two lines', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /option-card-row option-card-row-compact option-card-scroll/);
  assert.match(card, /option-card option-card-center option-card-inline px-5 py-2\.5 \$\{selected/, 'the same height as the Query Service Type cards, the tag beside the number');
  assert.match(card, /option-card-row option-card-row-compact">\s*\{offeredTypes\.map/, 'the Query Service Type cards use the same row, so the same spacing');
  assert.match(card, /option-card option-card-center option-card-inline px-5 py-2\.5 \$\{selected \? CARD_SELECTED : CARD_IDLE\}`\}>\s*\{selected && <SelectedTick \/>\}\s*<span className="body-text font-semibold">\{t\}/);
});

test('Create Ticket: the query\'s details are a collapsed disclosure, and the multiline issue field is the Actual Issue', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /<details className="ticket-disclosure">\s*<summary>Interaction &amp; Network Details<\/summary>\s*<dl className="ticket-strip">/, 'closed until opened (no open attribute)');
  assert.doesNotMatch(page, /<details className="ticket-disclosure" open/);
  const cfg = JSON.parse(fs.readFileSync('public/config/ticket-issue-fields.json', 'utf8'));
  assert.equal(cfg.comments.label, 'Actual Issue');
  assert.equal(cfg.comments.key, 'comments', 'the stored key is unchanged');
});

test('Create Ticket layout: callback slots as cards, Actual Issue and Severity in one row, a rule above the issue-specific fields, room above the details disclosure', () => {
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /f\.type === 'select' && f\.display === 'cards'/);
  assert.match(page, /role="radio" aria-checked=\{on\}/);
  const cfg = JSON.parse(fs.readFileSync('public/config/ticket-issue-fields.json', 'utf8'));
  const cb = Object.values(cfg.templates ?? cfg).flatMap((t) => t.fields ?? []).find((f) => f.key === 'preferredCallbackTime');
  assert.equal(cb.display, 'cards');
  assert.deepEqual(cb.options, ['Morning', 'Afternoon', 'Evening']);
  assert.match(page, /<div className="fields fields-2">\s*<Select\s*label="Actual Issue"[\s\S]*?<Select\s*label="Severity"[\s\S]*?\/>\s*<\/div>/);
  assert.match(page, /<div className="stack gap-3 divider-top mt-4 pt-6">\s*<div className="split-top gap-4">\s*<h3[^>]*>\{issue\.name\} &middot; issue-specific fields/);
});

test('the MSISDN drawer has a Cancel that puts the selection back as it was when the drawer opened', () => {
  const d = fs.readFileSync('src/workspace/support/SelectMsisdnsDrawer.tsx', 'utf8');
  assert.match(d, /if \(open\) opening\.current = refs;/, 'the selection is noted as the drawer opens');
  assert.match(d, /const cancel = \(\) => \{\s*onRestore\(opening\.current\);\s*onBulk\(''\);\s*onClose\(\);/);
  assert.match(d, /onClose=\{cancel\}/, 'closing it with the X or Escape is a cancel too');
  const page = fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8');
  assert.match(page, /onRestore=\{\(r\) => \{ setRefs\(r\); stamp\(\); \}\}/);
});

test('numbers are shown without the +974 prefix wherever one is chosen, and stored in full', () => {
  for (const f of ['src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'src/workspace/support/SelectMsisdnsDrawer.tsx', 'src/modules/trouble-ticketing-complaints/screens/SelectRecipientsDrawer.tsx', 'src/components/patterns/LineSelectionStep.tsx']) {
    const src = fs.readFileSync(f, 'utf8');
    assert.match(src, /toLocalMsisdn\(l(ine)?\.identifier\)/, f);
    assert.doesNotMatch(src, />\{l(ine)?\.identifier\}</, `${f} shows the raw number nowhere`);
  }
  // Searching still finds a number by either form.
  assert.match(fs.readFileSync('src/workspace/support/SelectMsisdnsDrawer.tsx', 'utf8'), /\$\{l\.identifier\} \$\{toLocalMsisdn\(l\.identifier\)\} \$\{l\.label\}/);
});

test('network details as snapshots: the first fetch of a service is the baseline, later ones are comparisons, and the BNG state is compared before / after', async () => {
  const m = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/networkDetailsModel.ts'));
  const cap = (system, retrievedAt, fields) => ({ system, identifier: 'GHSVC-1', retrievedAt, mode: 'Manual', fields });
  const caps = [
    cap('AM', '2026-12-14T08:00:00Z', { 'Provisioning State': 'Provisioned' }), cap('BNG', '2026-12-14T08:00:00Z', { 'session-state': 'DOWN', 'LOS alarms (7d)': '14' }),
    cap('AM', '2026-12-14T09:00:00Z', { 'Provisioning State': 'Provisioned' }), cap('BNG', '2026-12-14T09:00:00Z', { 'session-state': 'UP', 'LOS alarms (7d)': '14', 'rx-optical': '-19.8 dBm' }),
  ];
  const snaps = m.snapshotsOf(caps);
  assert.deepEqual(snaps.map((s) => [s.retrievedAt, s.baseline, s.captures.length]), [['2026-12-14T08:00:00Z', true, 2], ['2026-12-14T09:00:00Z', false, 2]]);
  assert.equal(m.snapshotsOf(caps.slice(2), 1)[0].baseline, false, 'a fetch after an earlier one is never the baseline');
  const pair = m.bngBeforeAfter(snaps);
  assert.deepEqual(pair.rows.map((r) => [r.field, r.before, r.after, r.changed]), [['session-state', 'DOWN', 'UP', true], ['LOS alarms (7d)', '14', '14', false], ['rx-optical', '-', '-19.8 dBm', true]]);
  assert.equal(m.bngBeforeAfter(snaps.slice(0, 1)), null, 'one snapshot has nothing to compare');
  assert.equal(m.bngBeforeAfter(m.snapshotsOf(caps.filter((c) => c.system === 'AM'))), null, 'without BNG data there is no BNG comparison');
  // The BNG records carry the session-state fields of the design.
  const data = JSON.parse(fs.readFileSync('public/mock-data/external-system-data.json', 'utf8'));
  for (const r of data.filter((x) => x.system === 'BNG')) assert.deepEqual(Object.keys(r.retrievedFields), ['session-state', 'last-up', 'LOS alarms (7d)', 'rx-optical', 'ont-uptime'], r.id);
});

test('the ticket actions lead with the most important one, as the primary button; the rest follow as secondary buttons', () => {
  const card = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketActionsCard.tsx', 'utf8');
  // The lead is the first action that may lead, moved to the front; only it is drawn primary.
  assert.match(card, /const lead = ordered\.find\(\(a\) => a\.lead\);/);
  assert.match(card, /const shown = lead \? \[lead, \.\.\.ordered\.filter\(\(a\) => a !== lead\)\] : ordered;/);
  assert.match(card, /shown\.map\(\(a\) => a\.render\(a === lead\)\)/);
  assert.match(card, /variant=\{primary \? 'default' : 'secondary'\}/);
  // What moves the ticket on outranks the side actions, and a side action never leads.
  const rank = (key) => Number(new RegExp(`add\\('${key}', (\\d+),`).exec(card)?.[1]);
  for (const key of ['assign', 'investigate', 'return-to-work', 'validate', 'close', 'return', 'resolve']) assert.ok(rank(key) < rank('reassign'), `${key} outranks reassign`);
  assert.match(card, /add\('reopen', withinReopenWindow \? 4 : 20, withinReopenWindow,/, 'a reopen leads only while it is allowed');
  assert.ok(rank('sms') > rank('resolve'));
  for (const key of ['reassign', 'escalate', 'follow-up', 'cancel']) assert.match(card, new RegExp(`add\\('${key}', \\d+, false,`), `${key} never leads`);
});
