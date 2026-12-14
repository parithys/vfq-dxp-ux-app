import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// The Journey Summary of Mobile Postpaid and Prepaid: Offers & Plans is never listed; Addons always is (completed, passed over, skipped, or with nothing chosen).
let rules;
before(async () => {
  await boot();
  rules = await load('/src/components/patterns/wizard/summaryRules.ts');
});
after(close);

const S = (key, summary = [{ key: 'f' }], skip) => ({ key, label: key, summary, skip });
const steps = [S('verify'), S('product'), S('plan'), S('planExtras', [{ key: 'addons' }]), S('sim'), S('number'), S('checkout')];
const RULES = { when: (v) => v.product === 'postpaid' || v.product === 'prepaid', excluded: ['plan'], pinned: ['planExtras'] };
const run = ({ currentKey, maxKey = currentKey, values = { product: 'postpaid' }, skipped = [], rule = RULES } = {}) => {
  const active = steps.filter((s) => !skipped.includes(s.key));
  const keyIndex = (k) => active.findIndex((s) => s.key === k);
  return rules.deriveSummaryEntries({ steps, activeSteps: active, currentIndex: keyIndex(currentKey), maxReached: keyIndex(maxKey), values, rules: rule });
};
const keys = (r) => r.completed.map((c) => c.step.key);

test('without rules nothing changes: every passed step that declares a summary is listed, the plan too', () => {
  const r = run({ currentKey: 'number', rule: null });
  assert.deepEqual(keys(r), ['verify', 'product', 'plan', 'planExtras', 'sim']);
  assert.equal(r.current.step.key, 'number');
  assert.equal(r.totalSteps, 7);
});

test('Offers & Plans is never listed - completed, or as the page the agent is on - whether or not a plan was chosen', () => {
  for (const values of [{ product: 'postpaid' }, { product: 'postpaid', productId: 'PLAN-1' }, { product: 'prepaid', productId: 'PACK-1' }]) {
    assert.ok(!keys(run({ currentKey: 'number', values })).includes('plan'), 'not among the completed steps');
    assert.equal(run({ currentKey: 'plan', values }).current, undefined, 'not as the current page either');
  }
  assert.equal(run({ currentKey: 'checkout' }).totalSteps, 6, 'and not in the step count');
});

test('Addons is listed once the agent is past it - completed, passed over (never opened) or with nothing chosen', () => {
  for (const product of ['postpaid', 'prepaid']) {
    const r = run({ currentKey: 'sim', values: { product } });
    assert.ok(keys(r).includes('planExtras'), product);
    assert.equal(r.completed.find((c) => c.step.key === 'planExtras').pinned, true);
  }
  assert.ok(!keys(run({ currentKey: 'plan' })).includes('planExtras'), 'not before the agent has reached its place');
});

test('Addons is listed even when the journey skips it, where it belongs, with no Edit and no step counted for it', () => {
  const r = run({ currentKey: 'sim', skipped: ['plan', 'planExtras'] });
  const row = r.completed.find((c) => c.step.key === 'planExtras');
  assert.ok(row, 'listed though skipped');
  assert.equal(row.skipped, true);
  assert.equal(row.order, 3, 'it keeps its place after the plan\'s');
  assert.equal(r.totalSteps, 5, 'the skipped steps are not in the journey, so not in the count');
  assert.ok(!keys(run({ currentKey: 'verify', skipped: ['planExtras'] })).includes('planExtras'), 'still not before the agent reaches its place');
  assert.ok(keys(run({ currentKey: 'checkout', maxKey: 'checkout', skipped: ['planExtras'] })).includes('planExtras'), 'and kept to the end');
});

test('the rules apply only to Mobile Postpaid and Prepaid; other products keep every step as before', () => {
  for (const product of ['mnp', 'fixed-line', undefined]) {
    const r = run({ currentKey: 'sim', values: { product } });
    assert.ok(keys(r).includes('plan'), `${product}: Offers & Plans still listed`);
  }
  assert.ok(!keys(run({ currentKey: 'sim', values: { product: 'mnp' }, skipped: ['planExtras'] })).includes('planExtras'), 'a skipped step is not listed for them');
});

test('the New Connection wizard applies the rules to postpaid and prepaid only, and other steps are untouched', () => {
  const src = fs.readFileSync('src/modules/new-connection/NewConnectionWizard.tsx', 'utf8');
  assert.match(src, /MOBILE_SUMMARY_RULES = \{ when: \(v: Record<string, unknown>\) => v\.product === 'postpaid' \|\| v\.product === 'prepaid', excluded: \['plan'\], pinned: \['planExtras'\] \}/);
  assert.match(src, /summaryRules=\{MOBILE_SUMMARY_RULES\}/);
  const panel = fs.readFileSync('src/components/patterns/wizard/StepSummaryPanel.tsx', 'utf8');
  assert.match(panel, /onEdit && !isCurrent && !skipped/, 'a skipped step cannot be edited');
  assert.match(panel, /Nothing selected\./, 'a pinned step with nothing chosen says so');
});
