// Audits every guided journey for a page that appears more than once in one flow. Run from the repository root:  node reference/scripts/audit_repeated_pages.mjs
//
// For each journey it builds the real step list, then for a range of order types keeps the steps that are active (skip is false) and reports any key or label that occurs twice. A page the journey
// passes over by itself (autoPass) still counts as in the flow, since it is in the Journey Summary and reachable. Prints JSON: { journeys: [{ journey, scenario, steps, duplicates }] }.
import { boot, load, close } from '../../tests/harness.mjs';

globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};
await boot();
await import('@vfq-it-stack/dxp-ui');

const conn = await load('/src/modules/new-connection/connectionSteps.tsx');
const prepost = await load('/src/modules/pre-to-post-migration/screens/preToPostSteps.tsx');
const changes = await load('/src/modules/mobile-service-changes/serviceChangeSteps.tsx');
const rfs = await load('/src/modules/new-connection/rfsStart.ts');

const base = { wizardId: 'new-connection', flow: 'new', existingCustomerId: undefined, guardedContactChange: () => {}, applyCrossSales: () => {}, navigate: () => {}, createRecord: async () => {}, products: [], customerBenefits: undefined, familyLines: [], familyOrders: [] };
const address = { zone: '55', streetNo: '830', buildingNo: '12' };
const home = (service, status, activation) => rfs.rfsDraftValues({ service, status, address, activation });

const SCENARIOS = {
  'New Connection': {
    build: () => conn.buildConnectionSteps({ ...base, journey: 'connection', device: 'web' }),
    scenarios: {
      'Postpaid': { product: 'postpaid' },
      'Postpaid, accepted offer': { product: 'postpaid', crossSales: { decision: 'accepted', journey: 'new-postpaid' } },
      'Prepaid': { product: 'prepaid' },
      'Prepaid, accepted offer': { product: 'prepaid', crossSales: { decision: 'accepted', journey: 'new-prepaid' } },
      'MNP onto Postpaid': { product: 'mnp', mnpType: 'postpaid' },
      'MNP onto Prepaid': { product: 'mnp', mnpType: 'prepaid' },
      'Fixed Line (Fibre), no Check RFS': { product: 'fixed-line', homeProduct: 'fibre' },
      'Fixed Line (FWA), no Check RFS': { product: 'fixed-line', homeProduct: 'fwa' },
      'No product chosen yet': {},
    },
  },
  'New Home Connection': {
    build: () => conn.buildConnectionSteps({ ...base, journey: 'home', device: 'web' }),
    scenarios: {
      'Fiber, Activate Now': home('fibre', 'RFS_UNLIMITED', 'instant'),
      'Fiber, Activate Later': home('fibre', 'RFS_UNLIMITED', 'field'),
      'FWA Indoor, Activate Now': home('fwa', 'FWA_INDOOR', 'instant'),
      'FWA Indoor, Activate Later': home('fwa', 'FWA_INDOOR', 'field'),
      'FWA Outdoor, Activate Later': home('fwa', 'FWA_OUTDOOR', 'field'),
      'Fiber, offer carried': { ...home('fibre', 'RFS_UNLIMITED', 'field'), offerCarried: true, productPreselected: true, crossSales: { decision: 'accepted', journey: 'new-fixed-line' } },
      'Home, no Check RFS result yet': { product: 'fixed-line' },
    },
  },
  'Prepaid to Postpaid Conversion': { build: () => prepost.preToPostSteps(base), scenarios: { 'default': {} } },
  'Change Postpaid Plan': { build: () => changes.changePostpaidPlanSteps(base), scenarios: { 'default': {} } },
  'Change Prepaid Pack': { build: () => changes.changePrepaidPackSteps(base), scenarios: { 'default': {} } },
  'Add Add-on': { build: () => changes.addAddonSteps(base), scenarios: { 'default': {} } },
};

const rows = [];
for (const [journey, { build, scenarios }] of Object.entries(SCENARIOS)) {
  const all = build();
  for (const [scenario, values] of Object.entries(scenarios)) {
    const active = all.filter((s) => !s.skip?.(values));
    const dup = (get) => {
      const seen = new Map();
      for (const s of active) {
        const k = get(s);
        if (k) seen.set(k, [...(seen.get(k) ?? []), s.key]);
      }
      return [...seen].filter(([, keys]) => keys.length > 1).map(([name, keys]) => ({ name, keys }));
    };
    rows.push({
      journey, scenario,
      steps: active.map((s) => ({ key: s.key, label: s.label })),
      duplicateKeys: dup((s) => s.key),
      duplicateLabels: dup((s) => (typeof s.label === 'string' ? s.label : undefined)),
    });
  }
}
console.log(JSON.stringify({ journeys: rows }));
await close();
process.exit(0);
