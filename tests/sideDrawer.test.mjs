import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { boot, load, close } from './harness.mjs';

// The side drawer is ONE capability (capabilities/SideDrawer): every drawer in the app gets the same title treatment - a large title, a muted line under it, the close button on the right - and a footer fixed at the bottom.
globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};
let mod;
before(async () => {
  await boot();
  await import('@vfq-it-stack/dxp-ui');
  mod = await load('/src/components/primitives/SideDrawer.tsx');
});
after(close);

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : /\.(ts|tsx)$/.test(e.name) ? [path.join(dir, e.name)] : []));

test('a title written "Action - Subject" is shown as the action with the subject as the muted line; an explicit subtitle wins', () => {
  assert.deepEqual(mod.drawerHeadingOf('Modify Plan - ORD-90090'), { heading: 'Modify Plan', sub: 'ORD-90090' });
  assert.deepEqual(mod.drawerHeadingOf('Additional Discount'), { heading: 'Additional Discount' });
  assert.deepEqual(mod.drawerHeadingOf('Additional Discount', 'Star Number amount to pay'), { heading: 'Additional Discount', sub: 'Star Number amount to pay' });
  assert.deepEqual(mod.drawerHeadingOf('Add Task - ORD-1', ''), { heading: 'Add Task - ORD-1' }, 'an empty subtitle means none, and the title is kept whole');
  assert.deepEqual(mod.drawerHeadingOf('Close - '), { heading: 'Close' }, 'nothing after the separator: no muted line');
});

test('the standard header is the one the Additional Discount drawer has: a drawer-header, a title-xl heading, a muted line, a close button', () => {
  const src = fs.readFileSync('src/components/primitives/SideDrawer.tsx', 'utf8');
  assert.match(src, /<div className="drawer-header">/);
  assert.match(src, /<h2 className="title title-xl">\{heading\}<\/h2>/);
  assert.match(src, /<p className="caption-muted">\{sub\}<\/p>/);
  assert.match(src, /<CloseButton onClick=\{onClose\} \/>/);
  assert.match(src, /header \?\? \(/, 'a drawer that supplies its own header keeps it');
});

test('no screen imports the library Drawer directly: they all go through the SideDrawer capability, so one change restyles every drawer', () => {
  const offenders = [];
  for (const f of walk('src')) {
    if (f.endsWith('components/primitives/SideDrawer.tsx') || f.endsWith('UiComponentsLibrarySection.tsx')) continue; // the wrapper itself, and the library catalogue page
    const s = fs.readFileSync(f, 'utf8');
    for (const m of s.matchAll(/import \{([^}]*)\} from '@vfq-it-stack\/dxp-ui'/g)) if (/(^|,)\s*Drawer\s*(,|$)/.test(m[1])) offenders.push(f);
  }
  assert.deepEqual(offenders, []);
  assert.match(fs.readFileSync('src/capabilities/SideDrawer/index.ts', 'utf8'), /SideDrawer as Drawer/);
});
