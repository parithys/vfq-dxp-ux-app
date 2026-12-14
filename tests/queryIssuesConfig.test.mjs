// public/config/query-issues.json must agree with the Trouble Ticket knowledge base (reference/knowledge/trouble-tickets), which is a verified copy
// of Ticket Type Categorization_DRAFT.xlsx. Expectations are read from the knowledge base, never from the config or the code under test.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const kb = json('reference/knowledge/trouble-tickets/ticket-categorization.json');
const details = json('reference/knowledge/trouble-tickets/ticket-details.json');
const config = json('public/config/query-issues.json');

test('every workbook issue is in the config, in order, with the workbook\'s values (blank = absent, N/A kept)', () => {
  assert.equal(config.issues.length, kb.issues.length);
  const map = { name: 'queryIssue', category: 'queryCategory', serviceType: 'queryServiceType', severity: 'primarySeverity1', severity2: 'severity2',
    severityComment: 'severity2Comments', summary: 'summary', subSummary: 'subSummary', ticketCategory: 'ttCategory', area: 'area', subArea: 'subArea',
    source: 'source', routingLogic: 'routingLogic', queue: 'queue' };
  kb.issues.forEach((row, i) => {
    const c = config.issues[i];
    assert.equal(c.sourceRow, row.sourceRow);
    for (const [k, col] of Object.entries(map)) assert.equal(c[k], row[col] ?? undefined, `row ${row.sourceRow} ${k}`);
    if (row.actualIssue) assert.equal(c.ticketActualIssue, row.actualIssue, `row ${row.sourceRow} actual issue`);
    assert.deepEqual(c.workbookComments, row.cellComments, `row ${row.sourceRow} comments`);
  });
  assert.equal(new Set(config.issues.map((i) => i.id)).size, config.issues.length, 'ids are unique');
});

test('an Actual Issue not taken from the workbook column is flagged and is an exact value of the Actual Issue list', () => {
  const list = new Set(kb.actualIssueLov.values.map((v) => v.value));
  kb.issues.forEach((row, i) => {
    const c = config.issues[i];
    if (row.actualIssue || !c.ticketActualIssue) return;
    assert.equal(c.actualIssueBasis, 'name-equals-list-value');
    assert.ok(list.has(c.ticketActualIssue) && c.ticketActualIssue === row.queryIssue);
  });
});

test('the preview has one column per Details-view row, its fields in order, and the matching Auto-Fetch rule', () => {
  const rules = details.autoFetchRequirements.sections['4. Query Type + Service Type Field Rules'];
  assert.equal(config.preview.length, details.ticketTypeVsDetailsView.rows.length);
  details.ticketTypeVsDetailsView.rows.forEach((row, i) => {
    const col = config.preview[i];
    assert.equal(col.category, row.queryType);
    assert.equal(col.serviceType, row.serviceType);
    assert.deepEqual(col.fields, row.detailsFields.map((f) => f.field.trim()));
    const rule = rules.find((r) => r['Query Type'] === row.queryType && r['Service Type'] === row.serviceType);
    assert.equal(col.ruleId, rule['Rule ID']);
    assert.equal(col.fields.length, rule['Field Count'], `${rule['Rule ID']} field count`);
  });
});

test('the app spells every Query Service Type the way the workbook does', () => {
  const src = readFileSync(new URL('../src/workspace/customer360/queryFlow/queryFlowModel.ts', import.meta.url), 'utf8');
  const types = new Set([...kb.issues.map((i) => i.queryServiceType), ...details.ticketTypeVsDetailsView.rows.map((r) => r.serviceType)]);
  for (const t of types) assert.ok(src.includes(`'${t}'`), `${t} is not offered by queryFlowModel`);
  assert.ok(!src.includes('Fixed/5G Requests'), 'the plural spelling is not in the workbook');
});
