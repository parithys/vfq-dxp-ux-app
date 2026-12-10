import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// ONE Customer 360 for every persona: the Retail Sales layout (profile header + left tab rail) is the single source of truth. What differs per persona is only its CONTENT: a tab appears where the persona can
// see its topic, and each field at the persona's own access level. So no persona may lose a section it could see: every topic a persona can see is shown by a rail tab (or, for the four topics only the
// older-layout personas had, by their own extra rail tab).
let vis;
before(async () => {
  await boot();
  vis = await load('/src/engines/customer360VisibilityEngine.ts');
});
after(close);

const src = fs.readFileSync('src/workspace/customer360/Customer360Layout.tsx', 'utf8');
const personas = (() => {
  const p = JSON.parse(fs.readFileSync('public/config/personas.json', 'utf8'));
  return Array.isArray(p) ? p : p.personas;
})();
const TOPICS = ['Account Information', 'Assets', 'Contact Information', 'Billing & Payments', 'Account Address', 'Alerts & Risks', 'Contact/Assets Information', 'Blacklist View', 'Account/Contact Lead', 'Activation/Modification Sidebar', 'Penalty View', 'Audit Trail', 'EBU'];
const EXTRA = ['Blacklist View', 'Activation/Modification Sidebar', 'Penalty View', 'EBU'];

test('every persona gets the Retail layout (a rail), except one that opts into the telesales layout', () => {
  assert.match(src, /const headerOnly = !telesales;/);
  assert.ok(!personas.some((p) => p.customer360Layout === 'telesales'), 'no persona uses the telesales layout');
});

test('no persona loses a section: every topic it can see is shown by a Retail tab, or by an extra tab the older-layout personas keep', () => {
  const retailTopics = new Set([...src.matchAll(/retailTab\('([^']+)', '([^']+)', \[([^\]]*)\]/g)].flatMap((m) => [...m[3].matchAll(/'([^']+)'/g)].map((t) => t[1])));
  assert.ok(retailTopics.size >= 8, 'the Retail tabs map their topics');
  const lost = [];
  for (const p of personas) {
    const legacy = p.customer360Layout !== 'header-only';
    for (const t of TOPICS.filter((x) => vis.isTopicVisible(p.id, x))) {
      if (retailTopics.has(t)) continue;
      if (legacy && EXTRA.includes(t)) continue; // shown by the persona's own extra tab
      if (!legacy) continue; // a Retail-layout persona never showed these topics: unchanged
      lost.push(`${p.id}: ${t}`);
    }
  }
  assert.deepEqual(lost, []);
});

test('the personas that already had the Retail layout are not given the extra topic tabs, and keep their header field access; the others show the header unmasked, as before', () => {
  assert.match(src, /\.\.\.\(fieldAccessInHeader \? \[\] : standardTabs\.filter\(\(t\) => t\.key in EXTRA_TOPIC_ICONS\)/);
  assert.match(src, /<FieldAccessProvider personaId=\{fieldAccessInHeader \? activePersonaId : undefined\} page="header">/);
});
