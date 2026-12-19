// Query flow Preview Details against 'Ticket Type Categorization.xlsx' (Auto-Fetch Requirements FR-01..FR-08, Ticket Type Preview Details, the Fixed/5G auto-stamp).
// Expectations are read from the knowledge base copy of the workbook and the mock data, not from the code under test.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m;
let q;
let services;
before(async () => {
  await boot();
  m = await load('/src/workspace/customer360/queryFlow/lineDetailsModel.ts');
  q = await load('/src/workspace/customer360/queryFlow/queryFlowModel.ts');
  services = await load('/src/engines/customerServicesEngine.ts');
});
after(close);

const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const catalogue = json('public/config/query-issues.json');
const details = json('reference/knowledge/trouble-tickets/ticket-details.json');
const rules = details.autoFetchRequirements.sections['4. Query Type + Service Type Field Rules'];
const lines = json('public/mock-data/ticket-line-details.json');
const fmt = { qar: (n) => `QAR ${n}`, date: (v) => String(v) };

test('FR-03: every Query Type + Service Type rule of the workbook resolves to exactly its configured combination', () => {
  assert.equal(rules.length, 13);
  for (const r of rules) {
    const hit = m.resolvePreviewRule(catalogue, r['Query Type'], r['Service Type']);
    assert.ok(hit, `${r['Rule ID']} resolves`);
    assert.equal(hit.ruleId, r['Rule ID']);
    assert.equal(hit.matchKey, r['Backend Match Key']);
    assert.equal(hit.fields.length, Number(r['Field Count']), `${r['Rule ID']} field count`);
  }
});

test('FR-06: a category with no combination for the service type has no rule, and never gets another category\'s fields', () => {
  // The workbook has Digital & eShop for Mobile Complaints only.
  assert.equal(m.resolvePreviewRule(catalogue, 'Digital & eShop Related', 'Fixed/5G Complaints'), undefined);
  assert.equal(m.resolvePreviewRule(catalogue, 'Digital & eShop Related', 'Mobile Requests'), undefined);
  assert.equal(m.resolvePreviewRule(catalogue, 'Not A Category', 'Mobile Complaints'), undefined);
  assert.equal(m.resolvePreviewRule(catalogue, undefined, 'Mobile Complaints'), undefined);
  // Billing has one combination, Mobile/Fixed/5G Complaints, which serves a Mobile or a Fixed/5G complaint but not a request.
  assert.equal(m.resolvePreviewRule(catalogue, 'Billing & Payment Related', 'Mobile Complaints').ruleId, 'MAP-06');
  assert.equal(m.resolvePreviewRule(catalogue, 'Billing & Payment Related', 'Fixed/5G Complaints').ruleId, 'MAP-06');
  assert.equal(m.resolvePreviewRule(catalogue, 'Billing & Payment Related', 'Mobile Requests'), undefined);
  // Conservation over every category and every offered type: a rule is only ever its own category's, and an exact or "Any" or combined one.
  for (const cat of new Set(rules.map((r) => r['Query Type']))) {
    for (const t of q.QUERY_SERVICE_TYPES) {
      const hit = m.resolvePreviewRule(catalogue, cat, t);
      if (!hit) continue;
      assert.equal(hit.category, cat);
      assert.ok(hit.serviceType === t || hit.serviceType === 'Any' || hit.serviceType === 'Mobile/Fixed/5G Complaints', `${cat} | ${t} -> ${hit.serviceType}`);
    }
  }
  assert.match(m.noRuleMessage('Digital & eShop Related', 'Fixed/5G Complaints'), /Digital & eShop Related.*Fixed\/5G Complaints/);
});

test('every Details field of every rule has an answer: a Customer 360 record, an alias of one, or the service\'s own record - none is left "Not on file" for want of a source', () => {
  const src = fs.readFileSync('src/workspace/customer360/queryFlow/previewFieldResolver.ts', 'utf8');
  const resolverBlock = src.slice(src.indexOf('const resolve: Record'), src.indexOf('const canon = '));
  const aliasBlock = src.slice(src.indexOf('const ALIASES'), src.indexOf('const resolvers = new Map'));
  const names = new Set();
  for (const k of resolverBlock.matchAll(/^\s{4}(?:'([^']+)'|([A-Za-z]+)): \(\) =>/gm)) names.add(m.canonField(k[1] ?? k[2]));
  for (const k of aliasBlock.matchAll(/^\s{4}(?:'([^']+)'|([A-Za-z]+)): '/gm)) names.add(m.canonField(k[1] ?? k[2]));
  for (const f of m.LINE_DETAIL_FIELDS) names.add(m.canonField(f));
  const unanswered = [];
  for (const col of catalogue.preview) for (const f of col.fields) if (!names.has(m.canonField(f))) unanswered.push(`${col.ruleId}: ${f}`);
  assert.deepEqual(unanswered, []);
});

test('the service records answer a postpaid, a prepaid and a fixed service differently, and say when a field does not apply', () => {
  const post = lines.find((r) => r.kind === 'mobile' && r.billingType === 'Postpaid' && r.oobCharge);
  const pre = lines.find((r) => r.kind === 'mobile' && r.billingType === 'Prepaid');
  const fixed = lines.find((r) => r.kind === 'fixed');
  const p = m.lineDetailValues(post, fmt);
  assert.match(p['Recent OOB Charge Type & Amount & Date'], new RegExp(`${post.oobCharge.type} - QAR ${post.oobCharge.amountQar}`));
  assert.equal(p['Advance Credit Taken'], 'Not applicable (postpaid)');
  const r = m.lineDetailValues(pre, fmt);
  assert.equal(r['Recent OOB Charge Type & Amount & Date'], 'Not applicable (prepaid)');
  assert.equal(r['VAS Charges (Last 3 Months)'], 'Not applicable (prepaid)');
  assert.match(r['Advance Credit Taken'], /^(No|Yes - QAR \d+)$/);
  const f = m.lineDetailValues(fixed, fmt);
  assert.equal(f['FUP (applicable to 5G/FWA)'], 'Not applicable (fibre service)');
  assert.ok(f['Device Serial Number'] && f['Mesh Count'] !== undefined && f['Installation Remarks']);
  // No record: nothing is invented.
  assert.ok(Object.values(m.lineDetailValues(undefined, fmt)).every((v) => v === undefined));
});

test('ticket-line-details.json: one record per service identifier, covering every mobile and fixed service the app lists', () => {
  const ids = lines.map((r) => r.identifier);
  assert.equal(new Set(ids).size, ids.length, 'identifiers are unique');
  const have = new Set(ids);
  const missing = [];
  for (const c of json('public/mock-data/customers.json')) if (c.lineType && c.phone && !have.has(c.phone)) missing.push(`customer ${c.customerId} ${c.phone}`);
  for (const a of json('public/mock-data/installed-assets.json')) {
    if (!services.LIVE_SERVICE_STATUSES.includes(a.status ?? '')) continue;
    const { tab } = services.classifyProductName(a.productServiceName);
    const id = a.serviceId ?? a.installedAssetId;
    if ((tab === 'mobile' || tab === 'fibre') && id && !have.has(id)) missing.push(`asset ${id} ${a.productServiceName}`);
  }
  for (const s of json('public/mock-data/gigahome-osntv-subscriptions.json')) if (!have.has(s.id)) missing.push(`gigahome ${s.id}`);
  for (const b of json('public/mock-data/iptv-stb-bundles.json')) if (!b.removedByCustomer && !have.has(b.iptvBundleId)) missing.push(`iptv ${b.iptvBundleId}`);
  assert.deepEqual(missing, []);
  // A line's billing type is what its product name says (the engine's reading), and prepaid carries no postpaid-only field.
  const assets = new Map(json('public/mock-data/installed-assets.json').map((a) => [a.serviceId ?? a.installedAssetId, a.productServiceName]));
  for (const r of lines.filter((x) => x.kind === 'mobile')) {
    const name = assets.get(r.identifier);
    if (name) assert.equal(r.billingType, services.classifyProductName(name).category, r.identifier);
    if (r.billingType === 'Prepaid') assert.ok(!r.oobCharge && !r.vasCharges && !r.lockIn, `${r.identifier} prepaid`);
    else assert.ok(!('advanceCreditQar' in r), `${r.identifier} postpaid`);
  }
  // The corpus has no 5G / FWA line, so the 5G-only fields are never given a value.
  for (const r of lines.filter((x) => x.kind === 'fixed')) for (const k of ['fup', 'throttling', 'siteLock']) assert.equal(r[k], 'Not applicable (fibre service)');
});

test('the Fixed/5G auto-stamp: only the rules the workbook gives a template (not a formula over the Details list) use it, and it lists every line of the template', () => {
  const own = details.ticketTypeVsDetailsView.rows.filter((r) => r.autoStampIsFormula === false);
  assert.deepEqual(own.map((r) => `${r.queryType} | ${r.serviceType}`).sort(), ['Network Related | Fixed/5G Complaints', 'Service Related | Fixed/5G Complaints']);
  for (const col of catalogue.preview) assert.equal(m.usesFixedStamp(col), own.some((r) => r.queryType === col.category && r.serviceType === col.serviceType), col.ruleId);
  assert.equal(m.usesFixedStamp(undefined), false);
  // The template's lines: the workbook's text has 20 label lines, in this order.
  const text = own[0].ticketDescriptionAutoStamp.split('\n').filter((l) => /:/.test(l));
  assert.equal(text.length, m.FIXED_STAMP_LABELS.length);
  const lead = (s) => s.replace(/^[•\s]+/, '').toLowerCase().slice(0, 4);
  m.FIXED_STAMP_LABELS.forEach((label, i) => assert.equal(lead(label).slice(0, 3), lead(text[i]).slice(0, 3), `line ${i + 1}: ${label} vs ${text[i]}`));
  const out = m.fixedStampLines({ MSISDN: '+97444000001' });
  assert.equal(out.length, 20);
  assert.equal(out[0].value, '+97444000001');
  assert.ok(out.slice(1).every((l) => l.value === 'Not on file'));
});

test('FR-08: a retrieval is audited with the MSISDN, Query Type, Service Type, rule and status', () => {
  assert.equal(m.retrievalStatus(false, 12, 12), 'No match');
  assert.equal(m.retrievalStatus(true, 12, 12), 'Retrieved');
  assert.equal(m.retrievalStatus(true, 12, 9), 'Partial');
  const line = m.retrievalAuditDetail({ msisdn: '+97455512001', category: 'Network Related', serviceType: 'Mobile Complaints', ruleId: 'MAP-01', status: 'Partial', fields: 12, answered: 9 });
  for (const part of ['+97455512001', 'Network Related', 'Mobile Complaints', 'MAP-01', 'Partial', '9/12']) assert.ok(line.includes(part), part);
  const none = m.retrievalAuditDetail({ serviceType: 'Fixed/5G Complaints', category: 'Digital & eShop Related', status: 'No match', fields: 0, answered: 0 });
  assert.match(none, /MSISDN not selected/);
  assert.match(none, /No rule/);
  assert.match(none, /Status No match/);
});

test('the Preview carries the Refresh (FR-07) and no-match (FR-06) controls and reports each retrieval (FR-08)', () => {
  const src = fs.readFileSync('src/workspace/customer360/queryFlow/QueryPreviewModal.tsx', 'utf8');
  assert.match(src, /Refresh/);
  assert.match(src, /onRefresh\(\)/);
  assert.match(src, /noRuleMessage\(/);
  assert.match(src, /onRetrieval\(/);
  assert.match(src, /resolvePreviewRule\(catalogue, issue\.category, serviceType\)/);
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /getCustomer360\(data\.customer\.customerId\)/);
  assert.match(card, /onRetrieval=\{logRetrieval\}/);
});

test('Recent Tickets rows carry only what the ticket\'s record says: subject, queue, priority, dates, SLA state and status', async () => {
  const r = await load('/src/workspace/customer360/queryFlow/recentTicketsModel.ts');
  const tickets = json('public/mock-data/trouble-tickets.json');
  const t = tickets.find((x) => x.ticketId === '1-SR-4471888');
  const row = r.recentTicketRow(t);
  assert.equal(row.subject, t.actualIssue);
  assert.equal(row.queue, t.queue);
  assert.equal(row.priority, t.priority);
  assert.equal(row.assignedTo, undefined, 'an unassigned ticket has no assignee');
  assert.equal(row.createdAt, t.createdAt);
  assert.equal(row.lastUpdatedAt, t.activities[1].createdAt, 'the latest activity after creation');
  assert.ok(['Breached', 'At risk', 'On track'].includes(row.sla), 'its SLA clock is running');
  // No SLA target or a stopped clock: no SLA state. Nothing after creation: no last-updated.
  assert.equal(r.recentTicketRow({ ticketId: 'X', status: 'Open', createdAt: '2026-01-01T00:00:00Z', activities: [{ createdAt: '2026-01-01T00:00:00Z' }] }).sla, undefined);
  assert.equal(r.recentTicketRow({ ticketId: 'X', status: 'Open', createdAt: '2026-01-01T00:00:00Z', activities: [{ createdAt: '2026-01-01T00:00:00Z' }] }).lastUpdatedAt, undefined);
  assert.equal(r.recentTicketRow({ ticketId: 'X', status: 'Closed', slaDueAt: '2020-01-01T00:00:00Z' }).sla, undefined);
  assert.equal(r.recentTicketRow({ ticketId: 'X', status: 'Open', category: 'Billing' }).subject, 'Billing');
  // Every ticket of the corpus maps without inventing a value.
  for (const x of tickets) {
    const y = r.recentTicketRow(x);
    assert.equal(y.ticketId, x.ticketId);
    if (!x.queue) assert.equal(y.queue, undefined);
  }
});

test('every ticket is on a service its customer holds, found by the app\'s own linkage', () => {
  const tickets = json('public/mock-data/trouble-tickets.json');
  const customers = json('public/mock-data/customers.json');
  const accountOwner = new Map(json('public/mock-data/accounts.json').map((a) => [a.accountId, a.customerId]));
  // Independent of the seed: the services a customer holds (the customer's own number, installed assets by account, GigaHome by customer, IPTV by account).
  const held = new Map();
  const hold = (cid, id) => held.set(cid, [...(held.get(cid) ?? []), id]);
  for (const c of customers) if (c.lineType && c.phone) hold(c.customerId, c.phone);
  for (const a of json('public/mock-data/installed-assets.json')) if (accountOwner.has(a.accountId) && services.LIVE_SERVICE_STATUSES.includes(a.status ?? '')) {
    const { tab } = services.classifyProductName(a.productServiceName);
    if (tab === 'mobile' || tab === 'fibre') hold(accountOwner.get(a.accountId), a.serviceId ?? a.installedAssetId);
  }
  for (const s of json('public/mock-data/gigahome-osntv-subscriptions.json')) hold(s.customerId, s.id);
  for (const t of tickets) for (const n of t.msisdns ?? []) assert.ok((held.get(t.customerId) ?? []).includes(n), `${t.ticketId} names ${n}, which ${t.customerId} holds`);
});

test('a Preview retrieval\'s audit line is shown as labelled rows on the ticket; any other step detail is left as written', async () => {
  const m2 = await load('/src/modules/trouble-ticketing-complaints/screens/troubleshootingStepModel.ts');
  const line = m.retrievalAuditDetail({ msisdn: '+97455513050', category: 'Network Related', serviceType: 'Mobile Complaints', ruleId: 'MAP-01', status: 'Partial', fields: 12, answered: 11 });
  assert.deepEqual(m2.parseAuditDetail(line), [
    { label: 'MSISDN', value: '+97455513050' },
    { label: 'Query Type', value: 'Network Related' },
    { label: 'Service Type', value: 'Mobile Complaints' },
    { label: 'Rule', value: 'MAP-01' },
    { label: 'Status', value: 'Partial (11/12 fields)' },
  ]);
  const none = m2.parseAuditDetail(m.retrievalAuditDetail({ serviceType: 'Fixed/5G Complaints', category: 'Digital & eShop Related', status: 'No match', fields: 0, answered: 0 }));
  assert.deepEqual(none.filter((r) => ['MSISDN', 'Rule', 'Status'].includes(r.label)), [{ label: 'MSISDN', value: 'not selected' }, { label: 'Rule', value: 'None' }, { label: 'Status', value: 'No match' }]);
  for (const other of ['Slow Data Performance - Network Related', 'AM retrieved for +97455513050', '3 fields', undefined, 'A | B | C', 'MSISDN +974 | Query Type X']) assert.equal(m2.parseAuditDetail(other), undefined, String(other));
});

test('a ticket\'s Other Tickets are those of its own number(s) only - never another number of the same customer', async () => {
  const hm = await load('/src/modules/trouble-ticketing-complaints/screens/ticketHistoryModel.ts');
  const nm = await load('/src/modules/trouble-ticketing-complaints/networkDetailsModel.ts');
  // The data has one ticket per number, so two customers' worth of synthetic tickets add the cases: two tickets on one number, one on another.
  const syn = (id, cid, n) => ({ ticketId: id, customerId: cid, msisdns: [n], status: 'Closed', createdAt: '2026-12-01T10:00:00+03:00' });
  const tickets = [...json('public/mock-data/trouble-tickets.json'), syn('SYN-1', 'CUST-SYN', '+97430000001'), syn('SYN-2', 'CUST-SYN', '+97430000001'), syn('SYN-3', 'CUST-SYN', '+97430000002')];
  const phone = new Map(json('public/mock-data/customers.json').map((c) => [c.customerId, c.phone]));
  const digits = (n) => String(n).replace(/\D/g, '');
  let listed = 0;
  for (const t of tickets) {
    const { numbers, others } = hm.otherTicketsOfNumbers(t, tickets, phone.get(t.customerId));
    assert.deepEqual(numbers, nm.ticketServiceIdentifiers(t, phone.get(t.customerId)).slice(0, 1), 'only the ticket\'s primary number');
    for (const o of others) {
      listed++;
      assert.equal(o.customerId, t.customerId);
      assert.notEqual(o.ticketId, t.ticketId);
      const theirs = nm.ticketServiceIdentifiers(o, phone.get(o.customerId)).map(digits);
      assert.ok(numbers.map(digits).some((n) => theirs.includes(n)), `${o.ticketId} shares a number with ${t.ticketId}`);
    }
    // Conservation: every same-customer ticket on one of the numbers is listed, none left out.
    const expected = tickets.filter((o) => o.customerId === t.customerId && o.ticketId !== t.ticketId && nm.ticketServiceIdentifiers(o, phone.get(o.customerId)).some((id) => numbers.map(digits).includes(digits(id))));
    assert.deepEqual(others.map((o) => o.ticketId).sort(), expected.map((o) => o.ticketId).sort(), t.ticketId);
  }
  assert.ok(listed > 0, 'the data has at least one ticket with another on the same number');
  // A same-customer ticket on a different number is not listed.
  const a = tickets.find((x) => x.msisdns?.length && tickets.some((y) => y.customerId === x.customerId && y.ticketId !== x.ticketId && y.msisdns?.length && y.msisdns[0] !== x.msisdns[0]));
  assert.ok(a, 'the data has a customer with tickets on two numbers');
  const b = tickets.find((y) => y.customerId === a.customerId && y.ticketId !== a.ticketId && y.msisdns?.length && y.msisdns[0] !== a.msisdns[0]);
  assert.ok(!hm.otherTicketsOfNumbers(a, tickets, phone.get(a.customerId)).others.some((o) => o.ticketId === b.ticketId));
});

test('SMS templates: every merge field of every template, in both languages, is one the model knows and fills', async () => {
  const sm = await load('/src/modules/trouble-ticketing-complaints/screens/smsTemplateModel.ts');
  const templates = json('public/mock-data/sms-templates.json');
  const values = { ticketId: 'TT-40001', customerName: 'Ahmed', number: '+97455512001', installationAt: '2026-12-12T10:30' };
  const fieldPattern = /\{[A-Za-z_]+\}|\[Service Request\.[^\]]+\]/g;
  for (const t of templates) {
    for (const body of [t.bodyEn, t.bodyAr]) {
      if (!body) continue;
      const parts = sm.renderTemplate(body, values);
      // Written independently: the fields found by a plain scan are exactly the fields the model marks, and none is left unfilled once every value is given.
      assert.deepEqual(parts.filter((p) => p.field).length, (body.match(fieldPattern) ?? []).length, t.templateId);
      assert.ok(parts.filter((p) => p.field).every((p) => p.filled), `${t.templateId} every field filled`);
      assert.doesNotMatch(sm.plainText(parts), fieldPattern, `${t.templateId} no field left as written`);
      // The English and Arabic bodies of a template ask the agent for the same things.
    }
    if (t.bodyEn && t.bodyAr) assert.deepEqual(sm.templateInputs(t.bodyEn).map((i) => i.id).sort(), sm.templateInputs(t.bodyAr).map((i) => i.id).sort(), `${t.templateId} English and Arabic need the same entries`);
  }
  // The data holds an Arabic body wherever it holds an English one.
  assert.deepEqual(templates.filter((t) => t.bodyEn && !t.bodyAr).map((t) => t.templateId), []);
});

test('SMS template entries: the appointment fills both {Date} and {Time}; a missing entry is reported; segments count 160 then 153', async () => {
  const sm = await load('/src/modules/trouble-ticketing-complaints/screens/smsTemplateModel.ts');
  const body = '{Customer_Name}, installation on {Date} at {Time}. Ticket: {Ticket_ID}.';
  assert.deepEqual(sm.templateInputs(body).map((i) => i.id), ['installationAt', 'ticketId']);
  assert.equal(sm.plainText(sm.renderTemplate(body, { customerName: 'Ahmed', ticketId: 'TT-1', installationAt: '2026-12-12T10:30' })), 'Ahmed, installation on 12/12/2026 at 10:30. Ticket: TT-1.');
  // A value that is not given leaves its field as written, marked unfilled.
  const open = sm.renderTemplate(body, { ticketId: 'TT-1' });
  assert.deepEqual(open.filter((p) => p.field && !p.filled).map((p) => p.text), ['{Customer_Name}', '{Date}', '{Time}']);
  assert.deepEqual(sm.missingInputs(body, { ticketId: 'TT-1' }).map((i) => i.id), ['installationAt']);
  assert.deepEqual(sm.missingInputs(body, { ticketId: 'TT-1', installationAt: '2026-12-12T10:30' }), []);
  assert.equal(sm.templateInputs('[Service Request.SR Number] and [Service Request.Serial Number]').map((i) => i.id).join(), 'ticketId,number');
  assert.equal(sm.templateInputs('No fields here.').length, 0);
  assert.deepEqual([0, 1, 160, 161, 306, 307].map((n) => sm.smsSegments(n)), [0, 1, 1, 2, 2, 3]);
  // An Arabic message goes as Unicode: 70 characters in one SMS, then segments of 67.
  assert.equal(sm.isUnicodeText('Dear Customer 123'), false);
  assert.equal(sm.isUnicodeText('عزيزي العميل'), true);
  assert.deepEqual([0, 1, 70, 71, 134, 135].map((n) => sm.smsSegments(n, true)), [0, 1, 1, 2, 2, 3]);
});

test('every Query Category of the workbook has its own icon and colour in the search results; an unknown one gets the neutral tag', async () => {
  const ia = await load('/src/workspace/customer360/queryFlow/issueAppearance.ts');
  const categories = [...new Set(catalogue.issues.map((i) => i.category))];
  assert.equal(categories.length, 8);
  for (const c of categories) {
    const look = ia.issueAppearanceOf(c);
    assert.ok(look.icon && look.tone !== 'grey' || c === 'Account & Order Related', `${c} has a look`);
    assert.ok(ia.ISSUE_APPEARANCE[c], `${c} is in the table`);
  }
  assert.equal(new Set(categories.map((c) => ia.ISSUE_APPEARANCE[c].icon)).size, categories.length, 'each category has its own icon');
  assert.equal(ia.issueAppearanceOf('Not A Category').tone, 'grey');
  assert.equal(ia.issueAppearanceOf(undefined).tone, 'grey');
});

test('a Query Service Type is offered only when the customer has a line it can be raised on', async () => {
  const qm = await load('/src/workspace/customer360/queryFlow/queryFlowModel.ts');
  const types = ['Mobile Complaints', 'Fixed/5G Complaints', 'Any'];
  assert.deepEqual(qm.serviceTypesWithLines(types, [{ tab: 'mobile' }]), ['Mobile Complaints', 'Any'], 'mobile-only customer: no Fixed/5G');
  assert.deepEqual(qm.serviceTypesWithLines(types, [{ tab: 'fibre' }]), ['Fixed/5G Complaints', 'Any']);
  assert.deepEqual(qm.serviceTypesWithLines(types, [{ tab: 'mobile' }, { tab: 'fibre' }]), types);
  assert.deepEqual(qm.serviceTypesWithLines(types, []), [], 'no lines: nothing is offered');
  // Every type offered has at least one line, over a spread of customers' line mixes.
  for (const mix of [[], [{ tab: 'mobile' }], [{ tab: 'fibre' }], [{ tab: 'mobile' }, { tab: 'fibre' }]]) {
    for (const t of qm.serviceTypesWithLines([...qm.QUERY_SERVICE_TYPES], mix)) assert.ok(mix.some((l) => qm.lineFitsServiceType(l.tab, t)), t);
  }
});

test('an attachment of a ticket can be removed, except on a Closed or Cancelled ticket, and the removal is audited', () => {
  const actions = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/ticketDetailActions.ts', 'utf8');
  const fn = actions.slice(actions.indexOf('const removeAttachment'), actions.indexOf('const guarded'));
  assert.match(fn, /if \(terminal\) return;/);
  assert.match(fn, /attachments\.filter\(\(_, i\) => i !== index\)/);
  assert.match(fn, /audit\('Attachment removed', gone\.name\)/);
  assert.match(actions, /removeAttachment: guarded\(removeAttachment\)/);
  const tab = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketAttachmentsTab.tsx', 'utf8');
  // The tab is the Attachments (Section) capability; the ticket still records and removes the file (above), one at a time, any type, and nothing on a Closed or Cancelled ticket.
  assert.match(tab, /<AttachmentsSection[\s\S]*?readOnly=\{terminal\}/, 'no upload and no delete on a Closed or Cancelled ticket (ATT-03)');
  assert.match(tab, /onRemove=\{\(d\) => remove\(documents\.findIndex\(\(x\) => x\.id === d\.id\)\)\}/, 'the ticket removes it, by position');
  assert.match(tab, /onFiles=\{\(files\) => files\.forEach\(attach\)\}/);
  assert.match(tab, /multiple=\{false\}/, 'one file at a time: each is recorded and audited before the next');
  assert.match(tab, /id: a\.fileId \?\? /, 'an attachment held in this session opens from its name (its content is under fileId)');
});

test('the Tickets dashboard has three page-level tabs, My Tickets, My Queues and All Tickets, and My Tickets holds its parts as filter tabs', () => {
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  const labels = [...src.slice(src.indexOf('const SCOPES'), src.indexOf('];', src.indexOf('const SCOPES'))).matchAll(/label: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(labels, ['All', 'Created by Me', 'Assigned to Me', 'Rejected', 'Escalated']);
  assert.match(src, /\{ key: 'mine', label: `My Tickets \(\$\{scopeCounts\.all\}\)` \},\s*\{ key: 'queues', label: `My Queues \(\$\{scopeCounts\.queues\}\)` \},\s*\{ key: 'every', label: 'All Tickets' \}/, 'My Tickets, My Queues, then All Tickets (no count on All Tickets: the total is not shown before a search)');
  assert.match(src, /\{MINE_SCOPES\.includes\(tab as Scope\) \? \(\s*<TabStrip\s*variant="filter"/, 'the parts are filter tabs, shown only under My Tickets');
  assert.equal((src.match(/<TabStrip/g) ?? []).length, 2, 'the page tabs and the My Tickets parts');
  assert.match(src, /<div className="row-between mb-4">[\s\S]*?<ViewSwitch\s*label="Table View"/, 'the table view switch is a icon-and-name switch at the right of the filter-tabs row');
  const sw = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/ViewSwitch.tsx', 'utf8');
  assert.match(sw, /role="radiogroup"/);
  assert.match(sw, /role="radio"/);
  assert.match(sw, /aria-checked=\{chosen\}/);
  assert.match(sw, /<Icon path=\{item\.icon\}/, 'each option is an icon and its name');
  assert.doesNotMatch(src, /label="Show My Tickets"[\s\S]{0,300}'every'/);
  assert.match(src, /useState<PageTab>\(saved\.tab as PageTab\)/, 'the page opens on the remembered tab');
  const dm0 = fs.readFileSync('src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts', 'utf8');
  assert.match(dm0, /EMPTY_VIEW: TicketView = \{ tab: 'all'/, 'with nothing remembered it opens on My Tickets, All');
  assert.match(src, /<div className="tabs-row">[\s\S]*?<TabStrip[\s\S]*?\/>\s*<div className="tabs-row-action">\s*<TicketExportMenu[^\n]*\/>\s*<\/div>\s*<\/div>/, 'Export sits at the right of the tabs row; the date filter moved to the At a Glance heading row');
});

test('My Tickets is what the agent created or is assigned, each ticket once; a ticket they raised stays marked when it sits with someone else', () => {
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  const fn = src.slice(src.indexOf('function inScope'), src.indexOf('export function TicketsDashboard'));
  assert.match(fn, /: owned \|\| created;/, 'created or assigned, nothing else');
  assert.doesNotMatch(fn.slice(fn.indexOf(': owned || created;') - 120), /escalated \|\||rejected \|\|/);
  // A filter over rows lists a ticket once even when it is both created by and assigned to the agent.
  assert.match(src, /tickets\.filter\(\(t\) =>/);
});

test('All Tickets is an on-demand search: nothing is listed or exported until a search or filter is applied, and the date range is inclusive', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  assert.equal(dm.hasCriteria({}), false);
  assert.equal(dm.hasCriteria({ search: '   ' }), false, 'spaces are not a search');
  for (const c of [{ search: 'TT-40001' }, { from: '2026-12-01' }, { to: '2026-12-31' }, { status: 'Closed' }, { priority: '2-High' }, { category: 'Billing' }, { sla: 'Red' }, { assignee: 'x' }, { indicator: 'atRisk' }]) assert.equal(dm.hasCriteria(c), true, JSON.stringify(c));
  // Date range: both ends inclusive, either end open, a ticket with no usable date never matches a range.
  const at = '2026-12-09T08:35:00+03:00';
  assert.equal(dm.createdWithin(at), true);
  assert.equal(dm.createdWithin(at, '2026-12-09', '2026-12-09'), true);
  assert.equal(dm.createdWithin(at, '2026-12-10'), false);
  assert.equal(dm.createdWithin(at, undefined, '2026-12-08'), false);
  assert.equal(dm.createdWithin(undefined, '2026-12-01'), false);
  // Over every ticket: a range keeps exactly those whose date is inside it (written independently with Date strings).
  const tickets = json('public/mock-data/trouble-tickets.json');
  const kept = tickets.filter((t) => dm.createdWithin(t.createdAt, '2026-12-05', '2026-12-09'));
  assert.deepEqual(kept.map((t) => t.ticketId).sort(), tickets.filter((t) => t.createdAt.slice(0, 10) >= '2026-12-05' && t.createdAt.slice(0, 10) <= '2026-12-09').map((t) => t.ticketId).sort());
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /const filtered = tab === 'every' && !searched \? \[\] : retrieved;/, 'the table, the count, the selection and the export all read this one list');
  assert.match(src, /Apply filters or search by Ticket ID to view tickets\./);
  assert.match(src, /No tickets found matching your search criteria\./);
  assert.match(src, /<TicketExportMenu disabled=\{filtered\.length === 0\}/);
});

test('the All Tickets search finds a ticket by any number it names, however the number is typed; the Status dropdown offers every status', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  const nm = await load('/src/modules/trouble-ticketing-complaints/networkDetailsModel.ts');
  const nums = ['+97455512001', 'SVC-30011'];
  for (const typed of ['+97455512001', '97455512001', '55512001', '+974 5551 2001', '555120', 'svc-30011', 'SVC-3001']) assert.equal(dm.matchesTicketNumber(nums, typed), true, typed);
  for (const typed of ['', '  ', '55', '5551', '99999', 'SVC-99999', '+97455512002']) assert.equal(dm.matchesTicketNumber(nums, typed), false, JSON.stringify(typed));
  // Over every ticket: searching its own primary number finds it, and finds only tickets that name that number (written independently with digits).
  const tickets = json('public/mock-data/trouble-tickets.json');
  const phone = new Map(json('public/mock-data/customers.json').map((c) => [c.customerId, c.phone]));
  const numbersOf = (t) => nm.ticketServiceIdentifiers(t, phone.get(t.customerId));
  for (const t of tickets) {
    const mine = numbersOf(t)[0];
    if (!mine || !/\d{3}/.test(mine)) continue;
    const hits = tickets.filter((x) => dm.matchesTicketNumber(numbersOf(x), mine));
    assert.ok(hits.some((x) => x.ticketId === t.ticketId), `${t.ticketId} finds itself`);
    for (const h of hits) assert.ok(numbersOf(h).some((n) => n.replace(/\D/g, '').includes(mine.replace(/\D/g, '')) || n.toLowerCase().includes(mine.toLowerCase())), `${h.ticketId} names ${mine}`);
  }
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /aria-label="Filter by status" \{\.\.\.filterProps\(statusFilter, setStatusFilter, 'All Statuses', TICKET_STATUSES\.map/);
  assert.match(src, /matchesTicketNumber\(t\.numbers \?\? \[\], q\)/);
});

test('All Tickets gaps: three-character search, more filters, option lists and the remembered view', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  assert.equal(dm.hasCriteria({ search: 'TT' }), false, 'two characters are not a search');
  assert.equal(dm.hasCriteria({ search: 'TT-' }), true);
  assert.equal(dm.hasCriteria({ more: { queue: '' } }), false);
  for (const k of ['queue', 'assignee', 'ticketType', 'source', 'ttCategory', 'area', 'subArea', 'severity', 'createdBy']) assert.equal(dm.hasCriteria({ more: { [k]: 'x' } }), true, k);
  // Options: distinct, sorted, blanks left out, a multi-line workbook value shown on one line while the stored value is what is matched.
  const o = dm.optionsOf([{ a: 'B' }, { a: 'A' }, { a: 'B' }, { a: '' }, { a: null }, { a: 'x\ny' }], (t) => t.a);
  assert.deepEqual(o, [{ value: 'A', label: 'A' }, { value: 'B', label: 'B' }, { value: 'x\ny', label: 'x / y' }]);
  // Every filter has options in the data: over the seeded tickets, each field a More Filter reads holds at least one value (the operations sample carries no severity).
  const tickets = json('public/mock-data/trouble-tickets.json');
  for (const k of ['queue', 'ticketType', 'source', 'ttCategory', 'area', 'subArea', 'createdBy', 'assignedTo']) assert.ok(dm.optionsOf(tickets, (t) => t[k]).length > 0, k);
  // The remembered view: valid values come back, anything else is the empty view.
  const tabs = ['every', 'all', 'queues'];
  assert.deepEqual(dm.parseTicketView(JSON.stringify({ tab: 'queues', search: 'x', status: 'Closed', more: { queue: 'FL Agents', area: '' } }), tabs), { ...dm.EMPTY_VIEW, tab: 'queues', search: 'x', status: 'Closed', more: { queue: 'FL Agents' } });
  assert.equal(dm.parseTicketView('not json', tabs), dm.EMPTY_VIEW);
  assert.equal(dm.parseTicketView(JSON.stringify({ tab: 'nope' }), tabs).tab, 'all');
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /sessionStorage\.setItem\(TICKET_VIEW_KEY/);
  assert.match(src, /aria-label="More filters"/);
  assert.match(src, /\.\.\.KNOWN_CATEGORIES\.map/, 'the Category list starts with the workbook\'s service types');
});

test('the search matches customer ID, account and QID from their start only, so a ticket number does not find a customer whose QID contains it', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  const ids = ['CUST-3072', 'ACC-5608', '28710014400014'];
  for (const typed of ['CUST-30', 'cust-3072', 'ACC-56', '28710', '28710014400014']) assert.equal(dm.matchesIdentifier(ids, typed), true, typed);
  for (const typed of ['', '40001', '14400', '3072', '5608']) assert.equal(dm.matchesIdentifier(ids, typed), false, typed);
  // Over every customer: a ticket-number search (the digits of a ticket id) never matches by QID, account or customer id.
  const customers = json('public/mock-data/customers.json');
  const accounts = json('public/mock-data/accounts.json');
  for (const t of json('public/mock-data/trouble-tickets.json')) {
    const typed = t.ticketId.replace('TT-', '');
    if (typed.length < 5) continue;
    const c = customers.find((x) => x.customerId === t.customerId);
    const mine = [c?.customerId, c?.qid, ...accounts.filter((a) => a.customerId === t.customerId).map((a) => a.accountId)];
    assert.equal(dm.matchesIdentifier(mine, typed), false, `${typed} does not find ${t.customerId} by its identifiers`);
  }
});

test('the Tickets dashboard filters and searches on demand: the controls edit a draft, and the list reads only what was applied', () => {
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  const matching = src.slice(src.indexOf('const matching = useMemo'), src.indexOf('const paging = usePagination'));
  // The list, its SLA filter, the on-demand check and the saved view read `applied` only: none of the draft controls' state.
  const code = matching.replace(/\/\/[^\n]*/g, '').replace(/applied\.[a-zA-Z.]+/g, '').replace(/\bsearch:/g, '');
  for (const draftState of ['search', 'statusFilter', 'priorityFilter', 'typeFilter', 'slaFilter', 'dateFrom', 'dateTo']) assert.doesNotMatch(code, new RegExp(`\\b${draftState}\\b`), `${draftState} does not drive the list`);
  assert.doesNotMatch(code.replace(/\bmore:/g, ''), /\bmore\b/, 'nor does the draft of the More Filters');
  assert.match(src, /const applyNow = \(\) => setApplied\(draft\)/, 'Apply reads the draft');
  assert.match(src, /<div className="tabs-row">[\s\S]*?<TabStrip[\s\S]*?\/>\s*<div className="tabs-row-action">\s*<TicketExportMenu[^\n]*\/>\s*<\/div>\s*<\/div>/, 'Export sits at the right of the tabs row; the date filter moved to the At a Glance heading row');
  assert.match(src, /if \(e\.key === 'Enter'\) applyNow\(\)/, 'Enter in the search box applies');
  assert.doesNotMatch(src, /<Button onClick=\{applyNow\}>Search<\/Button>/, 'one apply button, beside Export');
  assert.match(src, /Filters changed\. Select Search to update the results\./);
  // Reset All Filters starts the page over: search, every filter, the chosen At a Glance figure, the ticked tickets and the bulk queue are cleared, and the date goes back to today (the Day view).
  const resetAt = src.indexOf('const resetFilters = () => {');
  assert.ok(resetAt > 0, 'the page has a Reset All Filters handler');
  const reset = src.slice(resetAt, src.indexOf('\n  };', resetAt));
  for (const call of ["setSearch('')", "setStatusFilter('')", "setPriorityFilter('')", "setTypeFilter('')", "setSlaFilter('')", 'setMoreState({})', 'setMoreOpen(false)', "setGlanceKey('')", 'setSelectedIds(new Set())', "setBulkQueue('')"]) assert.ok(reset.includes(call), `Reset All Filters runs ${call}`);
  assert.match(reset, /setPeriod\(\{ \.\.\.EMPTY_PERIOD, view: 'daily', day: todayIso \}\)/, 'the date goes back to today, in the Day view');
  assert.match(reset, /setApplied\(\{ search: '', status: '', priority: '', category: '', sla: '', from: todayIso, to: todayIso, more: \{\} \}\)/, 'and the list reads it at once');
  assert.match(src, /<span className="glance-head-actions">\s*<DatePeriodMenu[^\n]*\/>\s*\{tab !== 'drafts' && <Button variant="secondary" disabled=\{!canReset\} onClick=\{resetFilters\}>Reset All Filters<\/Button>\}/, 'Reset All Filters sits beside the Day / Week / Month / Year / Custom tabs');
});

test('the More Filters panel has no closed or updated date fields', () => {
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.doesNotMatch(src, /Closed From|Closed To|Updated From|Updated To|closedFrom|updatedFrom|updatedAtOf/);
});

test('the team that escalated a ticket is recorded at escalation, else it is the ticket\'s queue', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  assert.equal(dm.escalatedByTeam({ queue: 'FL Agents', escalations: [{ team: 'Complaints Team' }] }), 'Complaints Team', 'the team recorded at escalation, not the queue now');
  assert.equal(dm.escalatedByTeam({ queue: 'FL Agents', escalations: [{}] }), 'FL Agents', 'an older record without a team: the queue');
  assert.equal(dm.escalatedByTeam({ queue: 'FL Agents', escalations: [{ team: 'A' }, { team: 'B' }] }), 'B', 'the latest escalation');
  assert.equal(dm.escalatedByTeam({ queue: 'FL Agents' }), undefined, 'never escalated: none');
  const tickets = json('public/mock-data/trouble-tickets.json');
  for (const t of tickets.filter((x) => x.escalations?.length)) assert.ok(dm.escalatedByTeam(t), t.ticketId);
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/ticketDetailActions.ts', 'utf8'), /escalatedBy: CURRENT_AGENT, team: ticket\.queue/);
  assert.match(fs.readFileSync('src/modules/trouble-ticketing-complaints/slaEscalationSweep.ts', 'utf8'), /escalatedBy: SYSTEM_ACTOR, team: ticket\.queue/);
});

test('the customer in the ticket header is a link to that customer\'s 360 page', () => {
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketHeaderCard.tsx', 'utf8');
  assert.match(src, /<Fact label="Customer"><Link to=\{`\/customer\/\$\{ticket\.customerId\}`\} className="link focus-ring"/);
});

test('My Queues lists the tickets in the agent\'s queues (assigned to a person or not); Assigned to Me lists those assigned to the agent; Created by Me those they raised', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  const cfg = json('public/config/ticket-queue-membership.json');
  assert.deepEqual(dm.queuesOfAgent(cfg, 'USR-1101'), ['Complaints Team', 'FL Agents']);
  assert.deepEqual(dm.queuesOfAgent(cfg, 'USR-9999'), [], 'an agent not listed belongs to no queue');
  assert.deepEqual(dm.queuesOfAgent(undefined, 'USR-1101'), []);
  assert.equal(dm.inAgentQueues({ queue: 'FL Agents' }, ['Complaints Team']), false);
  assert.equal(dm.inAgentQueues({ queue: 'FL Agents' }, ['FL Agents']), true);
  assert.equal(dm.inAgentQueues({}, ['FL Agents']), false);
  // Every queue a ticket can be in is a real queue, and the demo agent's queues are real ones.
  const ref = fs.readFileSync('src/data/reference/ticketReferenceData.ts', 'utf8');
  for (const q of cfg.byUserId['USR-1101']) assert.ok(ref.includes(`'${q}'`), q);
  // Over every ticket: My Queues keeps exactly those in the agent's queues - an unassigned ticket and one assigned to someone else included - and moving a ticket's queue moves it out.
  const tickets = json('public/mock-data/trouble-tickets.json');
  const mine = tickets.filter((t) => dm.inAgentQueues(t, ['FL Agents']));
  assert.deepEqual(mine.map((t) => t.ticketId).sort(), tickets.filter((t) => t.queue === 'FL Agents').map((t) => t.ticketId).sort());
  assert.ok(mine.some((t) => !t.assignedTo) && mine.some((t) => t.assignedTo && t.assignedTo !== 'Current Agent'), 'it includes unassigned tickets and tickets held by others');
  assert.equal(dm.inAgentQueues({ ...mine[0], queue: 'Complaints Team' }, ['FL Agents']), false);
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /scope === 'queues' \? inAgentQueues\(t, myQueues\) : scope === 'assigned' \? owned/);
});

test('the Export button shows how many tickets are ticked, "Export (n)", and exports just those; with none ticked it exports the listed tickets', () => {
  const menu = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketExportMenu.tsx', 'utf8');
  assert.match(menu, /\{selectedCount > 0 \? `Export \(\$\{selectedCount\}\)` : 'Export'\}/);
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /const exportTickets = selectedIds\.size > 0 \? filtered\.filter\(\(t\) => selectedIds\.has\(t\.ticketId\)\) : filtered;/);
  assert.match(src, /selectedCount=\{selectedIds\.size > 0 \? exportTickets\.length : 0\}/);
  // CSV and PDF both read exportRows, which reads exportTickets: one selection, two formats.
  assert.match(src.slice(src.indexOf('const exportRows')), /^const exportRows = \(\) =>\s*exportTickets\.map/);
  assert.match(src, /const exportPdf = \(\) => \{\s*const rows = exportRows\(\);/);
  assert.match(src, /const exportCsv = \(\) => downloadCsv\([^\n]*exportRows\(\)\)/);
});

test('the Tickets dashboard table has the operations columns on every tab, in this order (the age is part of the SLA cell)', () => {
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  const table = src.slice(src.indexOf('const fullColumns'), src.indexOf('] as TicketColumns', src.indexOf('const fullColumns')));
  const headers = [...table.matchAll(/header: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(headers, ['Ticket Number', 'Customer Name', 'Complaint Reason', 'Customer Segment', 'Ticket Status', 'SLA', 'Pending With', 'Last Action', 'Follow-up / Callback', 'Reopen Count', 'Days Since Activation', 'TNPS Rating']);
  assert.doesNotMatch(table, /\.filter\(\(c\) =>|\.concat\(|tab === 'rejected'|tab === 'escalated'/, 'one column set: no tab hides, adds or replaces a column');
  assert.match(table, /header: 'Customer Name', linkTo: \(r: Ticket\) => \(r\.customerId \? `\/customer\/\$\{r\.customerId\}`/);
});

test('the table cells: age, TNPS, last action, follow-up, activation and segment read as the operations view shows them', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  const t0 = Date.parse('2026-12-13T12:00:00Z');
  assert.equal(dm.ticketAge('2026-12-13T10:22:00Z', t0), '01:38');
  assert.equal(dm.ticketAge('2026-12-13T11:52:00Z', t0), '00:08');
  assert.equal(dm.ticketAge('2026-12-09T05:30:00Z', t0), '4d 6h');
  assert.equal(dm.ticketAge(undefined, t0), '');
  assert.equal(dm.ticketAge('2027-01-01T00:00:00Z', t0), '', 'a future creation time is not an age');
  assert.deepEqual([9, 10, 8, 7, 4, 0, null, undefined].map(dm.tnpsLabel), ['9 · Promoter', '10 · Promoter', '8 · Passive', '7 · Passive', '4 · Detractor', '0 · Detractor', 'Not received', 'Not received']);
  assert.deepEqual(dm.lastAction({ activities: [{ description: 'Ticket created.', createdAt: '2026-12-09T08:35:00+03:00' }, { description: 'Line test run', createdAt: '2026-12-10T14:52:00+03:00' }] }), { time: '14:52', text: 'Line test run' }, 'the latest activity: its time, then its text');
  assert.equal(dm.lastAction({}), undefined);
  assert.deepEqual([9, 7, 6, 0, null].map(dm.tnpsClass), ['Promoter', 'Passive', 'Detractor', 'Detractor', undefined]);
  assert.equal(dm.nextCallback({ activities: [{ callback: { at: '2026-12-15T10:00:00Z', status: 'Scheduled' } }, { callback: { at: '2026-12-14T10:00:00Z', status: 'Done' } }, { callback: { at: '2026-12-14T09:00:00Z', status: 'Scheduled' } }] }), '2026-12-14T09:00:00Z', 'the soonest callback still scheduled');
  assert.equal(dm.nextCallback({ activities: [{ callback: { at: 'x', status: 'Done' } }] }), undefined);
  assert.deepEqual([4, 7, 8, 28, undefined].map(dm.activationLabel), ['NEW · Day 4', 'NEW · Day 7', 'Day 8', 'Day 28', '']);
  assert.equal(dm.segmentLabel('Consumer', 'Qatari'), 'CBU · Qatari');
  assert.equal(dm.segmentLabel('Enterprise (EBU)', 'Qatari', 'Large'), 'EBU · Large');
  assert.equal(dm.segmentLabel('Consumer', undefined), 'CBU');
  assert.equal(dm.segmentLabel(undefined, undefined), '');
  // The seeded fields on every ticket: a TNPS of 0-10 or none, a pending-with unless closed, a vendor only where the ticket waits on Field or OSN, an activation age.
  const tickets = json('public/mock-data/trouble-tickets.json');
  const closed = new Set(['Solved', 'Completed', 'Closed', 'Cancelled']);
  for (const t of tickets) {
    assert.ok(t.tnps === null || (Number.isInteger(t.tnps) && t.tnps >= 0 && t.tnps <= 10), `${t.ticketId} tnps`);
    assert.equal(closed.has(t.status), t.pendingWith === '', `${t.ticketId} pending with matches its status`);
    // A vendor is where the ticket waits on Field or OSN; a closed ticket may keep the vendor that did its field visit.
    if (!closed.has(t.status)) assert.equal(!!t.fieldVendor, ['Field', 'OSN'].includes(t.pendingWith), `${t.ticketId} vendor only where waiting on Field or OSN`);
    assert.ok(Number.isInteger(t.activationDays) && t.activationDays >= 1, `${t.ticketId} activation`);
  }
});

test('the SLA cell: the SLA given, the ticket\'s age, and the time left or how far past the deadline it is, in one format, with a tone for urgency', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  assert.deepEqual([0, 59000, 35 * 60000, 5 * 3600000 + 12 * 60000, 5 * 3600000, 24 * 3600000, 52 * 3600000, 100 * 3600000 + 30 * 60000, -5].map(dm.durationLabel), ['0m', '0m', '35m', '5h 12m', '5h', '1d', '2d 4h', '4d 4h', '0m']);
  const now = Date.parse('2026-12-13T12:00:00Z');
  const open = (extra) => ({ status: 'Not Solved', createdAt: '2026-12-13T08:00:00Z', slaTargetHours: 24, slaDueAt: '2026-12-14T08:00:00Z', ...extra });
  const fresh = dm.slaCell(open(), now);
  assert.deepEqual([fresh.duration, fresh.age, fresh.remaining, fresh.tone], ['1d', '4h', { label: 'Left', value: '20h' }, 'on-track']);
  // Breached: the exceeded duration replaces the time left.
  const late = dm.slaCell(open({ createdAt: '2026-12-09T08:35:00Z', slaDueAt: '2026-12-10T08:35:00Z' }), now);
  assert.deepEqual([late.age, late.remaining, late.tone], ['4d 3h', { label: 'Exceeded', value: '3d 3h' }, 'breached']);
  // Closed or Cancelled: no clock; the age stops at the closing time.
  const done = dm.slaCell(open({ status: 'Closed', closedAt: '2026-12-13T10:00:00Z' }), now);
  assert.deepEqual([done.age, done.remaining, done.tone], ['2h', undefined, 'none']);
  // The SLA given falls back to the span from creation to deadline; no deadline: no clock.
  assert.equal(dm.slaCell(open({ slaTargetHours: undefined }), now).duration, '1d');
  assert.equal(dm.slaCell({ status: 'Not Solved', createdAt: '2026-12-13T08:00:00Z' }, now).remaining, undefined);
  // Over every ticket: exceeded exactly when the deadline has passed, left otherwise, and a stopped clock shows neither.
  const tickets = json('public/mock-data/trouble-tickets.json');
  // The seeded tickets are made relative to the moment the seed ran, so they are read at the present.
  const present = Date.now();
  for (const t of tickets) {
    const c = dm.slaCell(t, present);
    const stopped = t.status === 'Closed' || t.status === 'Cancelled';
    if (stopped || !t.slaDueAt) assert.equal(c.remaining, undefined, t.ticketId);
    else assert.equal(c.remaining.label, Date.parse(t.slaDueAt) < present ? 'Exceeded' : 'Left', t.ticketId);
    assert.ok(c.duration !== '' && c.age !== '', `${t.ticketId} has an SLA and an age`);
  }
  const src = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(src, /const c = slaCell\(r, Date\.now\(\)\);/);
});

test('the Date filter: a View (Daily, Monthly, Yearly, Custom Date Range) and its entry make the created-date range, and a remembered range reads back as the same view', async () => {
  const dm = await load('/src/modules/trouble-ticketing-complaints/ticketDashboardModel.ts');
  const P = (o) => ({ ...dm.EMPTY_PERIOD, ...o });
  assert.deepEqual(dm.DATE_VIEWS.map((v) => v.label), ['Day', 'Week', 'Month', 'Year', 'Custom']);
  // A week is Sunday to Saturday around any day in it (2026-12-16 is a Wednesday).
  assert.deepEqual(dm.periodRange(P({ view: 'weekly', weekDay: '2026-12-16' })), { from: '2026-12-13', to: '2026-12-19' });
  assert.deepEqual(dm.periodRange(P({ view: 'weekly', weekDay: '2026-12-13' })), { from: '2026-12-13', to: '2026-12-19' }, 'a Sunday starts its week');
  assert.deepEqual(dm.periodRange(P({ view: 'weekly', weekDay: '2026-12-19' })), { from: '2026-12-13', to: '2026-12-19' }, 'a Saturday ends it');
  assert.deepEqual(dm.periodRange(P({ view: 'weekly' })), { from: '', to: '' });
  assert.deepEqual(dm.periodRange(P({ view: 'daily', day: '2026-12-16' })), { from: '2026-12-16', to: '2026-12-16' });
  assert.deepEqual(dm.periodRange(P({ view: 'monthly', month: '2026-12' })), { from: '2026-12-01', to: '2026-12-31' });
  assert.deepEqual(dm.periodRange(P({ view: 'monthly', month: '2028-02' })), { from: '2028-02-01', to: '2028-02-29' }, 'a leap February');
  assert.deepEqual(dm.periodRange(P({ view: 'monthly', month: '2026-04' })), { from: '2026-04-01', to: '2026-04-30' });
  assert.deepEqual(dm.periodRange(P({ view: 'yearly', year: '2026' })), { from: '2026-01-01', to: '2026-12-31' });
  assert.deepEqual(dm.periodRange(P({ view: 'custom', from: '2026-09-01', to: '2026-09-30' })), { from: '2026-09-01', to: '2026-09-30' });
  assert.deepEqual(dm.periodRange(P({ view: 'custom', from: '2026-09-01' })), { from: '2026-09-01', to: '' }, 'an open end stays open');
  // Nothing entered, or a value that is not a date: no range. The other views' entries are kept but not used.
  for (const bad of [P({ view: 'daily' }), P({ view: 'daily', day: '2026-13-45' }), P({ view: 'daily', day: '2026-02-30' }), P({ view: 'monthly', month: '2026-13' }), P({ view: 'yearly', year: '26' }), P({ view: 'custom' })]) {
    assert.deepEqual(dm.periodRange(bad), { from: '', to: '' }, JSON.stringify(bad));
  }
  assert.deepEqual(dm.periodRange(P({ view: 'monthly', day: '2026-12-16', year: '2025' })), { from: '', to: '' }, 'a Monthly view ignores the day and year entries');
  // A remembered range reads back as the view it came from.
  for (const e of [P({ view: 'daily', day: '2026-12-16' }), P({ view: 'weekly', weekDay: '2026-12-13' }), P({ view: 'monthly', month: '2026-02' }), P({ view: 'yearly', year: '2026' }), P({ view: 'custom', from: '2026-09-01', to: '2026-09-09' })]) {
    const r = dm.periodRange(e);
    const back = dm.periodOfRange(r.from, r.to);
    assert.equal(back.view, e.view);
    assert.deepEqual(dm.periodRange(back), r, 'the same range');
  }
  assert.equal(dm.periodOfRange('', ''), dm.EMPTY_PERIOD);
});

test('Schedule Follow-up: held on the ticket, a future date and 24-hour time with an optional note, each change logged with the value it replaced', async () => {
  const h = await import('./harness.mjs');
  const m = await h.load('/src/modules/trouble-ticketing-complaints/followUpModel.ts');
  const cb = await h.load('/src/modules/trouble-ticketing-complaints/ticketCallbackModel.ts');
  assert.equal(m.followUpAt('2026-12-14', '09:30'), '2026-12-14T09:30');
  for (const [d, t] of [['', '09:30'], ['2026-12-14', ''], ['2026-13-40', '09:30'], ['2026-12-14', '24:00'], ['2026-12-14', '9:30'], ['14/12/2026', '09:30']]) assert.equal(m.followUpAt(d, t), '', `${d} ${t}`);
  // Only a future moment can be saved.
  const now = Date.parse('2026-12-15T10:00:00');
  assert.equal(m.followUpProblem('', now), 'Choose a date and a time.');
  assert.equal(m.followUpProblem('2026-12-15T09:45', now), 'Choose a date and time in the future.');
  assert.equal(m.followUpProblem('2026-12-15T10:00', now), 'Choose a date and time in the future.', 'now is not the future');
  assert.equal(m.followUpProblem('2026-12-15T10:15', now), undefined);
  // Changeable only while the ticket is being worked.
  const changeable = { 'Not Solved': true, Assigned: true, Escalate: true, 'Pending Approval': false, Solved: false, Completed: false, Closed: false, Cancelled: false };
  for (const [status, want] of Object.entries(changeable)) assert.equal(m.canChangeFollowUp(status), want, status);
  // What the ticket holds is checked, not trusted.
  assert.equal(m.readFollowUp({}), null);
  assert.equal(m.readFollowUp({ followUp: null }), null);
  assert.equal(m.readFollowUp({ followUp: { type: 'Visit', at: '2026-12-16T09:00:00Z', scheduledBy: 'A', scheduledAt: 'x' } }), null);
  assert.equal(m.readFollowUp({ followUp: { type: 'Callback', at: 'soon', scheduledBy: 'A', scheduledAt: 'x' } }), null);
  // Schedule, reschedule, cancel: the record, the activity line and the audit entry (previous and new value).
  const at = new Date('2026-12-15T10:00:00');
  const first = m.scheduleFollowUp(null, { type: 'Callback', at: '2026-12-16T09:30', note: '  Confirm the line is stable  ' }, 'Agent A', at);
  assert.equal(first.followUp.type, 'Callback');
  assert.equal(first.followUp.at, new Date('2026-12-16T09:30').toISOString());
  assert.equal(first.followUp.note, 'Confirm the line is stable');
  assert.equal(first.followUp.scheduledBy, 'Agent A');
  assert.match(first.activity, /^Follow-up scheduled: Callback on .+ - Confirm the line is stable\.$/);
  assert.equal(first.audit.previous, '—');
  const second = m.scheduleFollowUp(first.followUp, { type: 'Follow-up', at: '2026-12-17T14:00', note: '' }, 'Agent B', at);
  assert.equal(second.followUp.note, undefined, 'an empty note is no note');
  assert.match(second.activity, /^Follow-up rescheduled from .+ to .+ \(Follow-up\)\.$/);
  assert.equal(second.audit.previous, first.audit.next);
  const gone = m.cancelFollowUp(second.followUp, 'Customer confirmed it is fixed');
  assert.equal(gone.followUp, null);
  assert.equal(gone.audit.previous, second.audit.next);
  assert.equal(gone.audit.next, 'Cancelled');
  assert.match(gone.activity, /^Follow-up cancelled \(was Follow-up on .+\) - Customer confirmed it is fixed\.$/);
  // My Callback / Follow-Up lists it as pending while the ticket can still change, and not after.
  const T = (status) => ({ ticketId: 'T-1', customerId: 'C', category: 'Mobile Complaints', status, followUp: first.followUp, activities: [] });
  assert.deepEqual(cb.followUpRows([T('Assigned')]).map((r) => [r.view, r.at]), [['pending', first.followUp.at]]);
  assert.deepEqual(cb.followUpRows([T('Closed')]), []);
  // The page shows it and offers the drawer from Actions; the drawer is the page's, shared by Actions and the card.
  const dir = 'src/modules/trouble-ticketing-complaints/screens/';
  const card = fs.readFileSync(`${dir}TicketActionsCard.tsx`, 'utf8');
  const page = fs.readFileSync(`${dir}TicketDetail.tsx`, 'utf8');
  assert.match(card, /canChangeFollowUp\(ticket\.status\) && !readFollowUp\(ticket\)\) add\('follow-up', \d+, false, \(p\) => btn\('Schedule Follow-up'/, 'scheduling is offered on the ticket until one is held; its own card reschedules it');
  assert.match(page, /<FollowUpDrawer ticket=\{ticket\} open onClose=\{\(\) => setFollowUpOpen\(false\)\} onSave=\{scheduleFollowUp\} \/>/);
  assert.match(page, /<TicketFollowUpCard ticket=\{ticket\} onReschedule=\{\(\) => setFollowUpOpen\(true\)\} onCancel=\{cancelFollowUp\} \/>/);
  assert.doesNotMatch(fs.readFileSync('src/modules/trouble-ticketing-complaints/followUpModel.ts', 'utf8'), /localStorage|getItem/, 'not a browser-only reminder any more');
});

test('notification configuration: channels, events, recipients and language come from notification-config.json, and the customer recipients follow the BRSD list', async () => {
  const m = await import('./harness.mjs').then((h) => h.load('/src/modules/trouble-ticketing-complaints/notificationConfigModel.ts'));
  const config = JSON.parse(fs.readFileSync('public/config/notification-config.json', 'utf8'));
  assert.deepEqual(m.validateNotificationConfig(config), [], 'the shipped configuration is sound');
  assert.deepEqual(config.channels.map((c) => c.key), ['SMS', 'Email', 'In-System Notification']);
  assert.deepEqual(config.internalAudiences, ['Agent', 'Agent Manager', 'Queue Owner', 'Queue Distribution List']);
  assert.deepEqual(config.customerRecipients.map((r) => r.label), ['Primary Contact of the Account', 'Notification Contact of the Account', 'End User of the Service', 'Notification Contact of the Service', 'Secondary Contact(s) of the Account', 'Service MSISDN', 'Calling MSISDN']);
  // Language: the customer's preferred one, English when there is none or it is not supported.
  assert.equal(m.resolveLanguage('Arabic', config), 'Arabic');
  assert.equal(m.resolveLanguage('English', config), 'English');
  for (const none of [undefined, null, '', 'French']) assert.equal(m.resolveLanguage(none, config), 'English', String(none));
  // A disabled channel drops out of an event; an event nobody configured has no rule; a creation channel the rule does not cover has none.
  const off = { ...config, channels: config.channels.map((c) => (c.key === 'Email' ? { ...c, enabled: false } : c)) };
  assert.deepEqual(m.notificationFor(off, 'ticket-escalated').channels, ['In-System Notification']);
  assert.equal(m.notificationFor(config, 'no-such-event'), undefined);
  assert.equal(m.notificationFor({ ...config, events: [{ ...config.events[0], creationChannels: ['Retail'] }] }, 'manual-sms', 'Call Centre'), undefined);
  // Recipients: each configured role whose number the records hold, once; a role with no data holds no number.
  const src = { owner: { customerId: 'C1', phone: '+97455500001' }, secondaries: [{ customerId: 'C2', name: 'Sam', phone: '+97455500002' }], serviceMsisdns: ['+97455500001', '+97455500003'] };
  assert.deepEqual(m.customerRecipientsFor(config, 'manual-sms', src).map((r) => [r.roleKey, r.phone]), [['primary-contact', '+97455500001'], ['secondary-contacts', '+97455500002'], ['service-msisdn', '+97455500003']]);
  assert.deepEqual(m.customerRecipientsFor(config, 'ticket-escalated', src), [], 'an event with no customer recipients sends nothing to the customer');
  // A configuration with a mistake says so.
  const broken = { ...config, events: [{ ...config.events[0], channels: ['Fax'], audiences: ['Supervisor'], customerRecipients: ['nobody'] }] };
  assert.equal(m.validateNotificationConfig(broken).length, 4, 'a fake channel, a fake audience, a fake recipient, and customer recipients without the Customer audience');
  // The screens use it.
  const tab = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketCommunicationTab.tsx', 'utf8');
  assert.match(tab, /customerRecipientsFor\(config, 'manual-sms'/);
  assert.match(tab, /resolveLanguage\(owner\?\.preferredLanguage, config\)/);
  const actions = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/ticketDetailActions.ts', 'utf8');
  assert.match(actions, /'ticket-escalated'/);
  assert.match(actions, /'ticket-closed'/);
});

test('every time a ticket screen asks for is a 24-hour dropdown of the whole day in 15-minute steps, from one shared list', async () => {
  const cb = await load('/src/modules/trouble-ticketing-complaints/ticketCallbackModel.ts');
  // The list, rebuilt independently: every quarter hour of a 24-hour day.
  const expected = [];
  for (let h = 0; h < 24; h++) for (let mm = 0; mm < 60; mm += 15) expected.push(`${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`);
  assert.equal(expected.length, 96);
  assert.deepEqual(cb.timeOptions().map((o) => o.value), expected);
  assert.ok(cb.timeOptions().every((o) => o.label === o.value));
  // A time held from before (off the 15-minute steps) stays listed, in order, so it still shows; a malformed one is not added.
  const kept = cb.timeOptions('14:37').map((o) => o.value);
  assert.equal(kept.length, 97);
  assert.deepEqual(kept.slice(kept.indexOf('14:30'), kept.indexOf('14:30') + 3), ['14:30', '14:37', '14:45']);
  assert.equal(cb.timeOptions('14:30').length, 96, 'on a step: not listed twice');
  for (const bad of ['24:00', '9:30', 'x', '']) assert.equal(cb.timeOptions(bad).length, 96, `${bad || 'empty'} is not added`);
  // The four fields use it, through the app's searchable Select; no free-typed HH:MM is left.
  const dir = 'src/modules/trouble-ticketing-complaints/screens/';
  const tab = fs.readFileSync(`${dir}TicketActivitiesTab.tsx`, 'utf8');
  const page = fs.readFileSync(`${dir}FollowUpsPage.tsx`, 'utf8');
  const drawer = fs.readFileSync(`${dir}FollowUpDrawer.tsx`, 'utf8');
  assert.match(tab, /<Select aria-label="Activity time \(24-hour\)" required value=\{actTime\} onChange=\{\(e\) => setActTime\(e\.target\.value\)\} options=\{timeOptions\(\)\} \/>/);
  for (const src of [tab, page]) assert.match(src, /<Select label="Callback Time \(24-Hour\)" required tintedPanel value=\{time\} onChange=\{\(e\) => setTime\(e\.target\.value\)\} options=\{timeOptions\(\)\} \/>/);
  assert.match(drawer, /<Select label="Time \(24-Hour\)" required tintedPanel value=\{time\} onChange=\{\(e\) => setTime\(e\.target\.value\)\} options=\{timeOptions\(kept \? start\.time : undefined\)\} \/>/);
  for (const src of [tab, page, drawer]) assert.doesNotMatch(src, /HH:MM\)"|watermark="HH:MM"|placeholder="14:30"/, 'no typed time field');
});

test('Recent Tickets: the Actual Issue the agent wrote shows under the subject, cut to 200 characters; none when there is none', async () => {
  const rm = await load('/src/workspace/customer360/queryFlow/recentTicketsModel.ts');
  const t = (fields) => ({ ticketId: 'T-1', status: 'Assigned', actualIssue: 'Slow Data', issueFields: fields });
  assert.equal(rm.recentTicketRow(t([{ group: 'Actual Issue', label: 'Actual Issue', value: '  Drops   every evening.  ' }])).actualIssueDetails, 'Drops every evening.', 'trimmed and spaces collapsed');
  const long = 'x'.repeat(250);
  const cut = rm.recentTicketRow(t([{ group: 'Actual Issue', label: 'Actual Issue', value: long }])).actualIssueDetails;
  assert.equal(cut.length, 200);
  assert.ok(cut.endsWith('…'));
  assert.equal(rm.recentTicketRow(t([{ group: 'Actual Issue', label: 'Actual Issue', value: 'y'.repeat(200) }])).actualIssueDetails.length, 200, 'exactly 200 is kept whole');
  assert.equal(rm.recentTicketRow(t([{ group: 'Location, Device & Network', label: 'Address / Landmark', value: 'Lusail' }])).actualIssueDetails, undefined, 'another field is not the Actual Issue');
  assert.equal(rm.recentTicketRow(t([{ group: 'Actual Issue', label: 'Actual Issue', value: '  ' }])).actualIssueDetails, undefined, 'blank is none');
  assert.equal(rm.recentTicketRow({ ticketId: 'T-2', status: 'Closed' }).actualIssueDetails, undefined);
});
