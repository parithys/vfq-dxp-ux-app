import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// The static export (Android app): the pages with an id or a name in their address are listed from the demo data and the catalogues, and nothing changes outside the export.
let params, catalogue;
before(async () => {
  await boot();
  process.env.APK_EXPORT = '1';
  params = await load('/app/exportParams.ts');
  catalogue = await load('/src/navigation/journeyCatalogue.ts');
});
after(async () => {
  delete process.env.APK_EXPORT;
  await close();
});

test('the journey categories read from the catalogue\'s source are the real ones, for every product line', () => {
  const source = fs.readFileSync('src/navigation/journeyCatalogue.ts', 'utf8');
  for (const line of catalogue.PRODUCT_LINES) assert.deepEqual(params.categoryKeysOf(source, line.key), line.categories.map((c) => c.key), line.key);
  assert.deepEqual(params.categoryParams('mobile').map((p) => p.category), catalogue.PRODUCT_LINE_BY_KEY.get('mobile').categories.map((c) => c.key));
});

test('every dynamic page lists its values in the export, from the demo data and catalogues', () => {
  assert.ok(params.customerParams().length > 100 && params.customerParams().some((p) => p.customerId === 'CUST-1001'));
  assert.ok(params.billingProfileParams().length > 0);
  assert.ok(params.taskParams().length > 0);
  assert.ok(params.moduleParams().length > 0);
  assert.ok(params.screenParams().length > 100);
  const own = ['mobile', 'support', 'customer', 'tasks'];
  for (const m of params.moduleParams()) assert.ok(!own.includes(m.moduleSlug), `${m.moduleSlug} has a page of its own`);
  assert.ok(!params.screenParams().some((p) => p.moduleSlug === 'trouble-ticketing-complaints' && p.screenSlug === 'follow-ups'), 'a screen with its own page is not listed for the catch-all');
});

test('outside the export nothing is listed, and the pages and configuration are wired for it', () => {
  // The switch is read once, when the build starts; every list is behind it.
  const src = fs.readFileSync('app/exportParams.ts', 'utf8');
  assert.match(src, /EXPORTING = process\.env\.APK_EXPORT === '1'/);
  assert.equal((src.match(/EXPORTING \?/g) ?? []).length, 5, 'customers, billing profiles, tasks, modules, screens');
  assert.match(src, /if \(!EXPORTING\) return \[\];/, 'categories');
  for (const f of ['customer/[customerId]', 'customer/[customerId]/family-package/add-ons', 'start-connection/existing/[customerId]', 'fibre-home/start-connection/existing/[customerId]', 'billing-account/[billingProfileId]', 'tasks/[taskId]', 'mobile/[category]', 'fibre-home/[category]', '[moduleSlug]', '[moduleSlug]/[screenSlug]'])
    assert.match(fs.readFileSync(`app/${f}/page.tsx`, 'utf8'), /export const generateStaticParams/, f);
  const cfg = fs.readFileSync('next.config.mjs', 'utf8');
  assert.match(cfg, /output: 'export', trailingSlash: true/);
  assert.match(JSON.parse(fs.readFileSync('package.json', 'utf8')).scripts['build:apk'], /APK_EXPORT=1 next build/);
});
