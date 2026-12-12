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
  assert.match(card, /onClick=\{\(\) => setManualType\(t\)\}/, 'choosing a card sets the manual type');
  assert.match(card, /if \(msisdnRef && !lineOptions\.some\(\(l\) => l\.ref === msisdnRef\)\) setMsisdnRef\(''\)/);
  assert.match(card, /if \(manualType && !offeredTypes\.includes\(manualType\)\) setManualType\(''\)/);
  assert.match(card, /const derivedType = rawDerived && validTypes\.includes\(rawDerived\)/);
  assert.match(card, /pruneOverrides\(interaction\?\.overrides \?\? \{\}, catalogue\.issues, scope\)/);
  assert.match(card, /topics=\{scopedClassificationChoices\(catalogue\.issues, scope\)\.topics\}/, 'the closure form offers only the Topics of the category and type');
  assert.match(card, /subTopicsOf=\{\(t\) => scopedClassificationChoices\(catalogue\.issues, scope, t\)\.subTopics\}/, 'and the Sub-Topics of the chosen Topic');
});
