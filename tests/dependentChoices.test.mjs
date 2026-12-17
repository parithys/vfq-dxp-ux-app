// Query Service Type, MSISDN, Topic, Sub-Topic and Area follow the Query Category through the approved categorisation mapping (query-issues.json).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, close } from './harness.mjs';

let m;
before(async () => {
  m = await load('/src/workspace/customer360/queryFlow/queryFlowModel.ts');
});
after(close);

const issues = JSON.parse(fs.readFileSync('public/config/query-issues.json', 'utf8')).issues;
const all = () => [...m.QUERY_SERVICE_TYPES];
const typesIn = (category) => [...new Set(issues.filter((i) => i.category === category).map((i) => i.serviceType))];

test('the service types offered for a category are exactly those the mapping gives it ("Any" opens every type)', () => {
  for (const c of [...new Set(issues.map((i) => i.category).filter(Boolean))]) {
    const own = typesIn(c);
    const expected = own.includes('Any') ? all() : all().filter((t) => own.includes(t));
    assert.deepEqual(m.serviceTypesForCategory(issues, c), expected, c);
  }
  assert.deepEqual(m.serviceTypesForCategory(issues, 'Billing & Payment Related'), ['Mobile Complaints'], 'a mobile-only category offers no fixed type');
  assert.deepEqual(m.serviceTypesForCategory(issues, 'Network Related'), ['Mobile Complaints', 'Fixed/5G Complaints'], 'the mapping lets Network Related carry fixed, so it stays');
  assert.deepEqual(m.serviceTypesForCategory(issues, undefined), all());
});

test('lines: a fixed type fits fibre lines, a mobile type mobile lines, mixed or Any both', () => {
  assert.equal(m.lineFitsServiceType('mobile', 'Mobile Complaints'), true);
  assert.equal(m.lineFitsServiceType('fibre', 'Mobile Complaints'), false);
  assert.equal(m.lineFitsServiceType('fibre', 'Fixed/5G Request'), true);
  assert.equal(m.lineFitsServiceType('mobile', 'Fixed/5G Complaints'), false);
  for (const t of ['Any', 'Mobile/Fixed/5G Complaints', undefined]) for (const tab of ['mobile', 'fibre']) assert.equal(m.lineFitsServiceType(tab, t), true);
});

test('Topic / Sub-Topic / Area options are only combinations the mapping holds, never an unsupported one', () => {
  for (const category of [...new Set(issues.map((i) => i.category).filter(Boolean))]) {
    for (const serviceType of ['Mobile Complaints', 'Fixed/5G Complaints', 'Mobile Requests', 'Fixed/5G Request']) {
      const scope = { category, serviceType };
      const pool = issues.filter((i) => i.category === category && (i.serviceType === serviceType || i.serviceType === 'Any'));
      const top = m.scopedClassificationChoices(issues, scope);
      for (const t of top.topics) {
        const sub = m.scopedClassificationChoices(issues, scope, t);
        for (const s of sub.subTopics) {
          const areas = m.scopedClassificationChoices(issues, scope, t, s).areas;
          for (const a of areas) assert.ok(pool.some((i) => i.summary === t && i.subSummary === s && i.area === a), `${category}/${serviceType}: ${t} > ${s} > ${a}`);
        }
      }
      assert.equal(top.topics.every((t) => pool.some((i) => i.summary === t)), true);
    }
  }
  const billing = m.scopedClassificationChoices(issues, { category: 'Billing & Payment Related', serviceType: 'Mobile Complaints' });
  const everything = m.scopedClassificationChoices(issues, {});
  assert.ok(billing.topics.length < everything.topics.length, 'a category narrows the Topic list');
});

test('a selection that stops being valid is dropped when another changes; valid ones stay', () => {
  const net = { category: 'Network Related', serviceType: 'Fixed/5G Complaints' };
  const topic = m.scopedClassificationChoices(issues, net).topics[0];
  const sub = m.scopedClassificationChoices(issues, net, topic).subTopics[0];
  const area = m.scopedClassificationChoices(issues, net, topic, sub).areas[0];
  assert.deepEqual(m.pruneOverrides({ topic, subTopic: sub, area }, issues, net), { topic, subTopic: sub, area });
  const other = { category: 'Billing & Payment Related', serviceType: 'Mobile Complaints' };
  const kept = m.pruneOverrides({ topic, subTopic: sub, area }, issues, other);
  assert.ok(!kept.topic || m.scopedClassificationChoices(issues, other).topics.includes(kept.topic));
  assert.deepEqual(m.pruneOverrides({ subTopic: sub, area }, issues, net), area && m.scopedClassificationChoices(issues, net).areas.includes(area) ? { area } : {}, 'a Sub-Topic without its Topic is dropped');
  assert.deepEqual(m.pruneOverrides({ topic: 'Not A Topic', area: 'Not An Area' }, issues, net), {});
});

test('the card applies them: service types, MSISDN list, derived type and Topic / Sub-Topic / Area follow the category and chosen type', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /role="radiogroup" aria-label="Query Service Type">[\s\S]*?\{offeredTypes\.map\(\(t\) => \{/, 'the Query Service Type cards offer only the valid types the customer has a line for');
  assert.match(card, /if \(selected\) \{ setManualType\(''\); setTypeNone\(true\); \} else \{ setManualType\(t\); setTypeNone\(false\); \}/, 'choosing a card sets the type, choosing the chosen one clears it');
  assert.match(card, /if \(msisdnRefs\.some\(\(r\) => !lineOptions\.some\(\(l\) => l\.ref === r\)\)\) setMsisdnRefs\(msisdnRefs\.filter\(\(r\) => lineOptions\.some\(\(l\) => l\.ref === r\)\)\)/, 'a selected number that stops fitting is dropped, the others kept');
  assert.match(card, /if \(manualType && !offeredTypes\.includes\(manualType\)\) setManualType\(''\)/);
  assert.match(card, /const derivedType = !typeNone \? validDerived : undefined;/);
  assert.match(card, /pruneOverrides\(interaction\?\.overrides \?\? \{\}, catalogue\.issues, scope\)/);
  assert.match(card, /topics=\{scopedClassificationChoices\(catalogue\.issues, scope\)\.topics\}/, 'the closure form offers only the Topics of the category and type');
  assert.match(card, /subTopicsOf=\{\(t\) => scopedClassificationChoices\(catalogue\.issues, scope, t\)\.subTopics\}/, 'and the Sub-Topics of the chosen Topic');
});

test('MSISDNs are optional and may be several: the card is a checkbox group, "none" is a choice that sticks, and the ticket carries every selected number', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /role="radiogroup" aria-label="Selected MSISDN"/, 'one number belongs to the interaction: a single choice');
  assert.match(card, /role="radio" aria-checked=\{selected\} onClick=\{\(\) => toggleLine\(l\.ref\)\}/);
  assert.match(card, /const next = effectiveRefs\.includes\(ref\) \? \[\] : \[ref\];/, 'choosing another number replaces the choice');
  assert.match(card, /setMsisdnNone\(next\.length === 0\)/, 'unticking the last number is a choice: a lone line is not then selected again');
  assert.match(card, /const effectiveRefs = msisdnNone \? \[\] : msisdnRefs\.length > 0 \? msisdnRefs : lineOptions\.length === 1/);
  assert.match(card, /lineRefs: ticketRefs/, 'every selected number goes to the Create Ticket page');
  assert.match(card, /const ticketRefs = effectiveRefs\.length > 0 \? effectiveRefs : msisdnNone \? \[\] : presentLine \? \[presentLine\.ref\] : lineOptions\.length === 1/, 'the interaction\'s own number is preselected unless the agent chose none');
  assert.match(card, /\{serviceType && \(\s*<QueryPreviewModal/, 'the Preview and its Create Ticket need a service type, not a number');
});

test('a chosen issue shows as a trail: Identified Issue > the issue > its area', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /<nav aria-label="Identified issue"/);
  assert.match(card, /Identified Issue<\/span>/);
  assert.ok(card.indexOf('aria-label={`Show all ${categoryCount} issues in') < card.indexOf('aria-current="location">{issue.name}'), 'Identified Issue > category > the issue');
  assert.match(card, /<span className="font-semibold text-fg" aria-current="location">\{issue\.name\}<\/span>/, 'the issue is the current item');
  assert.match(card, /aria-label=\{`Show all \$\{categoryCount\} issues in \$\{issueAreaOf\(issue, ''\)\}`\}/, 'the category is a control, with its issue count');
  assert.match(card, /\{issueAreaOf\(issue, ''\)\} \(\{categoryCount\}\)/, 'the count shows beside the category');
  assert.match(card, /const results = listing \? \(catalogue\?\.issues \?\? \[\]\)\.filter\(\(i\) => issueAreaOf\(i, ''\) === categoryView\) : search\.issues;/, 'its issues fill the results');
  assert.match(card, /setCategoryView\(''\);\s*if \(issue\) setIssue\(null\);/, 'a new search leaves the category');
});

test('the "How can we help today?" band is always shown; a chosen issue opens its details below it, and a new search brings the results back', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  const band = card.indexOf('<div className="hero-band">');
  const branch = card.indexOf('{!issue ? (');
  assert.ok(band > 0 && band < branch, 'the band comes before, and outside, the issue / no-issue branch');
  assert.match(card, /const searchFor = \(v: string\) => \{\s*setQuery\(v\);\s*setCategoryView\(''\);\s*if \(issue\) setIssue\(null\);/);
  assert.match(card, /<SearchBox value=\{query\} onChange=\{\(v\) => searchFor\(v\)\}/);
});

test('the Query Service Type is optional: deselecting it stays unchosen and lists every active number; choosing one lists only its numbers', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /const chosenType = typeNone \? '' : manualType \|\| /, 'nothing is picked for an agent who deselected');
  assert.match(card, /\.filter\(\(l\) => \(chosenType \? lineFitsServiceType\(l\.tab, chosenType\) : true\)\)/, 'no type: every active number');
});

test('the Preview opens as soon as a number is selected, with or without a Query Service Type, and follows each selection', () => {
  const card = fs.readFileSync('src/workspace/customer360/queryFlow/QueryFlowCard.tsx', 'utf8');
  assert.match(card, /const serviceType = explicitType \?\? \(service && issue \? validDerived \?\? validTypes\.find\(\(t\) => lineFitsServiceType\(service\.tab, t\)\) : undefined\);/, 'a selected number supplies the type');
  assert.match(card, /const selected = explicitType === t;/, 'the type cards show only a type the agent chose');
  assert.match(card, /key=\{`\$\{issue\.id\}\|\$\{serviceType\}\|\$\{effectiveRef\}`\}/, 'the Preview is rebuilt when the number or type changes');
});
