import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { boot, load, close } from './harness.mjs';

// No page appears twice in one flow: for every guided journey and a range of order types, the steps that are active (skip is false) have distinct keys and distinct labels.
// reference/scripts/audit_repeated_pages.mjs prints the same audit as JSON.
globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};
let conn, prepost, changes, rfs;
before(async () => {
  await boot();
  await import('@vfq-it-stack/dxp-ui');
  conn = await load('/src/modules/new-connection/connectionSteps.tsx');
  prepost = await load('/src/modules/pre-to-post-migration/screens/preToPostSteps.tsx');
  changes = await load('/src/modules/mobile-service-changes/serviceChangeSteps.tsx');
  rfs = await load('/src/modules/new-connection/rfsStart.ts');
});
after(close);

const base = { wizardId: 'new-connection', flow: 'new', existingCustomerId: undefined, guardedContactChange: () => {}, applyCrossSales: () => {}, navigate: () => {}, createRecord: async () => {}, products: [], customerBenefits: undefined, familyLines: [], familyOrders: [] };
const address = { zone: '55', streetNo: '830', buildingNo: '12' };
const home = (service, status, activation) => rfs.rfsDraftValues({ service, status, address, activation });

const duplicates = (steps, values, pick) => {
  const seen = new Map();
  for (const s of steps.filter((x) => !x.skip?.(values))) {
    const k = pick(s);
    if (k) seen.set(k, [...(seen.get(k) ?? []), s.key]);
  }
  return [...seen].filter(([, keys]) => keys.length > 1);
};

test('no journey shows the same page twice, for any order type', () => {
  const journeys = [
    ['New Connection', conn.buildConnectionSteps({ ...base, journey: 'connection', device: 'web' }), [
      { product: 'postpaid' }, { product: 'postpaid', crossSales: { decision: 'accepted', journey: 'new-postpaid' } },
      { product: 'prepaid' }, { product: 'prepaid', crossSales: { decision: 'accepted', journey: 'new-prepaid' } },
      { product: 'mnp', mnpType: 'postpaid' }, { product: 'mnp', mnpType: 'prepaid' },
      { product: 'fixed-line', homeProduct: 'fibre' }, { product: 'fixed-line', homeProduct: 'fwa' }, {},
    ]],
    ['New Home Connection', conn.buildConnectionSteps({ ...base, journey: 'home', device: 'web' }), [
      home('fibre', 'RFS_UNLIMITED', 'instant'), home('fibre', 'RFS_UNLIMITED', 'field'), home('fwa', 'FWA_INDOOR', 'instant'), home('fwa', 'FWA_INDOOR', 'field'), home('fwa', 'FWA_OUTDOOR', 'field'),
      { ...home('fibre', 'RFS_UNLIMITED', 'field'), offerCarried: true, productPreselected: true, crossSales: { decision: 'accepted', journey: 'new-fixed-line' } }, { product: 'fixed-line' },
    ]],
    ['Prepaid to Postpaid Conversion', prepost.preToPostSteps(base), [{}]],
    ['Change Postpaid Plan', changes.changePostpaidPlanSteps(base), [{}]],
    ['Change Prepaid Pack', changes.changePrepaidPackSteps(base), [{}]],
    ['Add Add-on', changes.addAddonSteps(base), [{}]],
  ];
  for (const [name, steps, scenarios] of journeys) {
    for (const values of scenarios) {
      assert.deepEqual(duplicates(steps, values, (s) => s.key), [], `${name}: a step key twice for ${JSON.stringify(values)}`);
      assert.deepEqual(duplicates(steps, values, (s) => (typeof s.label === 'string' ? s.label : undefined)), [], `${name}: a page label twice for ${JSON.stringify(values)}`);
    }
  }
});
