// Evaluates every flow variation of a journey from the journey's OWN step rules and prints JSON for build_flow_variations_sheet.py.
//
//   node .claude/skills/journey-flow-variation/scripts/evaluate_flow_variations.mjs <adapter.mjs> > flow.json     (run from the repository root)
//
// Nothing about a page is typed in an adapter: a page's status comes from the step definition's `skip` and `autoPass` predicates, evaluated over the draft values the adapter builds for each
// variation. The adapter (one small file per journey; see ../examples) supplies the steps, the variation dimensions and how a variation becomes draft values. Contract:
//
//   export default async function adapter({ load, store }) {
//     return {
//       journey: 'Home Postpaid Activation',          // title, used in the legend
//       steps: [...],                                  // the journey's real WizardStep[] (call the module's own builder)
//       pages: [{ key: 'plan', label: 'Offers & Plans' }, ...],   // rows between the lead rows and the tail rows, in journey order. `always: true` = shown whenever reached (no rule to evaluate)
//       variations: [{
//         group: 'RFS_UNLIMITED',                      // header colour group (one colour per distinct value)
//         groupLabel: 'Fiber Unlimited',               // legend text for the group
//         header: ['Fiber Unlimited', 'Activate Now', 'Plan from Recommended Offers'],   // header lines, plain words (no codes)
//         values: { ... },                             // the draft values the variation produces
//         leadRows: [{ text: 'Contact Verification', kind: 'page' }, { text: 'Recommended Offers', kind: 'choice' }, ...],  // rows before the pages; 'choice' = yellow
//         pageLabels: { plan: 'Offers & Plans: Offers tab' },                              // optional per-variation label for a displayed page
//         tailRows: [{ text: 'Order Submitted', kind: 'page' }],
//       }],
//       legend: ['plain sentences shown under the table'],     // assumptions, how to read, conditions a column does not meet
//       assumptions: { ... }                                    // optional, echoed into the JSON
//     };
//   }
//
// A step that does not exist in `steps` for a page key is reported (not guessed): the page is marked 'Unknown' so the gap is visible in the sheet.
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const adapterPath = process.argv[2];
if (!adapterPath) {
  console.error('usage: node evaluate_flow_variations.mjs <adapter.mjs>');
  process.exit(2);
}

const harness = await import(pathToFileURL(path.resolve('tests/harness.mjs')).href);
const { boot, load, close } = harness;
globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};
await boot();
await import('@vfq-it-stack/dxp-ui');
let store;
try {
  store = (await import(pathToFileURL(path.resolve('tests/storeTesting.mjs')).href)).storeApi ? await (await import(pathToFileURL(path.resolve('tests/storeTesting.mjs')).href)).storeApi() : undefined;
} catch {
  store = undefined;
}

const adapter = (await import(pathToFileURL(path.resolve(adapterPath)).href)).default;
const spec = await adapter({ load, store });

const DISPLAYED = 'Displayed', SKIPPED = 'Skipped', AUTO = 'Auto-proceeds', UNKNOWN = 'Unknown';
// Several steps can share a key (a flat list where each product has its own `plan` step, active only for that product): the page is the one that is active for these values. Skipped only when
// every step with the key is skipped.
const statusOf = (page, values) => {
  if (page.always) return DISPLAYED;
  const candidates = spec.steps.filter((s) => s.key === page.key);
  if (!candidates.length) return UNKNOWN;
  const active = candidates.find((s) => !s.skip?.(values));
  if (!active) return SKIPPED;
  const auto = typeof active.autoPass === 'function' ? active.autoPass(values) : active.autoPass;
  return auto ? AUTO : DISPLAYED;
};

// A variation may bring its own page list (`pages`): journeys whose products order their pages differently list each product's pages in its own order. Otherwise the shared `pages` list is used.
const variations = spec.variations.map((v) => ({
  group: v.group,
  groupLabel: v.groupLabel,
  header: v.header,
  leadRows: v.leadRows ?? [],
  tailRows: v.tailRows ?? [],
  pages: (v.pages ?? spec.pages ?? []).map((p) => ({ key: p.key, label: v.pageLabels?.[p.key] ?? p.label, baseLabel: p.label, status: statusOf(p, v.values) })),
  notes: v.notes ?? [],
}));

const unknown = [...new Set(variations.flatMap((v) => v.pages.filter((p) => p.status === UNKNOWN).map((p) => p.key)))];
if (unknown.length) console.error(`warning: no step found for page key(s): ${unknown.join(', ')}`);

console.log(JSON.stringify({ journey: spec.journey, statuses: { displayed: DISPLAYED, skipped: SKIPPED, auto: AUTO, unknown: UNKNOWN }, legend: spec.legend ?? [], assumptions: spec.assumptions ?? {}, variations }));
await close();
process.exit(0);
