// New Prepaid's Number Selection: the tabs read Free, Star, Reserved, Blocked and it opens on Free. No other journey's tab order or default changes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(f, 'utf8');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));

test('New Prepaid asks the picker for Free, Star, Reserved, Blocked, opening on Free', () => {
  const src = read('src/modules/mobile-prepaid/screens/prepaidSteps.tsx');
  assert.match(src, /tabOrder: \['Free', 'Star', 'Reserved', 'Blocked'\]/);
  assert.match(src, /defaultTab: 'Free'/);
  const labels = read('src/components/domain/msisdnPickerModel.ts');
  for (const l of ["Free: 'Free Numbers'", "Star: 'Star Numbers'", "Reserved: 'Reserved Numbers'", "Blocked: 'Blocked Numbers'"]) assert.ok(labels.includes(l), l);
});

test('only New Prepaid sets a tab order or default tab; the picker keeps its own for every other journey and the portal', () => {
  const users = walk('src').filter((f) => /\.(ts|tsx)$/.test(f) && /\b(tabOrder|defaultTab)\b/.test(read(f))).sort();
  assert.deepEqual(users, [
    'src/components/domain/MsisdnPicker.tsx',
    'src/components/domain/msisdnPickerModel.ts',
    'src/modules/mobile-prepaid/screens/prepaidSteps.tsx',
  ]);
  const picker = read('src/components/domain/MsisdnPicker.tsx');
  // The profile's order and opening tab apply only when it names them; the portal and the other journeys fall through to the existing rules, unchanged.
  assert.match(picker, /useState<NumberTab>\(portalMode \? 'Star' : profile\?\.defaultTab \?\? 'Free'\)/);
  assert.match(picker, /: profile\?\.tabOrder\s*\? profile\.tabOrder\s*: isRetailSales && !numbersLoaded\s*\? \[\]\s*: heldReservations > 0\s*\? TAB_ORDER\s*: PORTAL_TAB_ORDER/);
  assert.match(picker, /portalMode \|\| profile\?\.defaultTab\) return;/);
  const model = read('src/components/domain/msisdnPickerModel.ts');
  assert.match(model, /export const TAB_ORDER: NumberTab\[\] = \['Reserved', 'Star', 'Free', 'Blocked'\];/);
  assert.match(model, /export const PORTAL_TAB_ORDER: NumberTab\[\] = \['Star', 'Free', 'Reserved', 'Blocked'\];/);
});

test('the Order Summary labels a Pre-Paired SIM\'s number as the SIM\'s, not a Free or Star number the agent chose', () => {
  const src = read('src/components/patterns/PrepaidOrderSummary.tsx');
  assert.equal((src.match(/line\.prePaired \? 'Pre-Paired SIM' : charges\.numberListQar > 0 \? 'Star Number' : 'Free Number'/g) ?? []).length, 2, 'the summary row and the CAF read-back');
  assert.match(src, /label: `\$\{prefix\}Mobile Number`/);
});

test('an Unpaired SIM is given no number: New Prepaid does not auto-allocate one, nor choose a held reservation, so the agent picks', () => {
  const src = read('src/modules/mobile-prepaid/screens/prepaidSteps.tsx').replace(/\/\/.*$/gm, '');
  assert.doesNotMatch(src, /autoAllocate/);
  assert.match(src, /selectHeld: false/);
  // The step that opens with nothing chosen needs a number before Continue.
  assert.match(read('src/capabilities/NumberSelection/step.tsx'), /autoPass: opts\.carriedBySim/);
});
