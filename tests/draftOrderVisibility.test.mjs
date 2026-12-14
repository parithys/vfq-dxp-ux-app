import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// Drafts are connection journeys saved part-way: only a role that may create connections sees them in its Orders lists.
let vis;
before(async () => {
  await boot();
  vis = await load('/src/modules/order-management/draftVisibility.ts');
});
after(close);

const orders = [{ orderId: 'A', status: 'Draft' }, { orderId: 'B', status: 'Submitted for Approval' }, { orderId: 'C', status: 'Draft' }];
const personas = JSON.parse(fs.readFileSync('public/config/personas.json', 'utf8'));
const roles = Array.isArray(personas) ? personas : personas.roles;
const grants = (r) => r.features.some((f) => f.key === 'postpaid.new-postpaid-wizard');

test('Drafts are hidden exactly from the roles that cannot create connections (Manager/Approver is one)', () => {
  assert.equal(grants(roles.find((r) => r.name === 'Manager/Approver')), false);
  for (const r of roles) {
    const shown = vis.withoutHiddenDrafts(orders, r.id);
    assert.equal(shown.length, grants(r) ? 3 : 1, `${r.name} (${r.id})`);
    assert.equal(shown.length + (grants(r) ? 0 : 2), 3, 'conservation: shown + hidden = original');
  }
});
