import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// Every role sees and may do only what its grants allow. The expectations are computed from public/config/personas.json, independently of the engines they check.
let nav, priv, persona, drafts, routeFeatures, catalogue;
before(async () => {
  await boot();
  nav = await load('/src/engines/navigationEngine.ts');
  priv = await load('/src/engines/agentPrivilegeEngine.ts');
  persona = await load('/src/engines/personaEngine.ts');
  drafts = await load('/src/modules/order-management/draftVisibility.ts');
  routeFeatures = await load('/src/navigation/routeFeatures.ts');
  catalogue = await load('/src/navigation/journeyCatalogue.ts');
});
after(close);

const raw = JSON.parse(fs.readFileSync('public/config/personas.json', 'utf8'));
const roles = Array.isArray(raw) ? raw : raw.roles;
const LEVELS = ['View', 'Create', 'Edit', 'Approve', 'Full'];
const level = (r, key) => r.features.find((f) => f.key === key)?.level ?? null;
const holds = (r, key) => level(r, key) !== null;
const atLeast = (r, key, min) => level(r, key) !== null && LEVELS.indexOf(level(r, key)) >= LEVELS.indexOf(min);

test('there are 26 roles to check', () => assert.equal(roles.length, 26));

test('the sidebar lists Sales, Support, Orders and Leads only for a role holding the workspace grant', () => {
  const want = { sales: 'workspace.sales-launcher', support: 'workspace.support-launcher', orders: 'workspace.orders-launcher', leads: 'leads.list-views' };
  for (const r of roles) {
    const keys = nav.resolveNavFor(r.id).map((i) => i.key);
    for (const [key, feature] of Object.entries(want)) {
      if (!holds(r, feature)) assert.ok(!keys.includes(key), `${r.name} has no ${feature} but its sidebar lists ${key}`);
    }
  }
  // and a role that holds one keeps it where its approach lists it
  const retail = roles.find((r) => r.name === 'Retail Sales');
  assert.ok(nav.resolveNavFor(retail.id).some((i) => i.key === 'sales'));
});

test('the Order Approval Queue is in the rail of exactly the roles that may decide orders (Approve on the queue), whatever their approach', () => {
  for (const r of roles) {
    const item = nav.resolveNavFor(r.id).find((i) => i.key === 'order-approvals');
    assert.equal(Boolean(item), atLeast(r, 'orders.approval-queue', 'Approve'), r.name);
    if (item) assert.equal(item.to, '/order-approvals');
  }
  assert.deepEqual(roles.filter((r) => atLeast(r, 'orders.approval-queue', 'Approve')).map((r) => r.name).sort(), ['Back Office Fulfilment', 'Credit Control', 'Manager/Approver', 'Supervisor']);
});

test('Customer 360 record edits need the capability AND an Edit grant on Customer 360', () => {
  for (const r of roles) {
    const want = r.capabilities.includes('edit-customer-records') && atLeast(r, 'workspace.customer360-view', 'Edit');
    assert.equal(priv.canEditCustomerRecords(r.id), want, r.name);
  }
});

test('settling bills needs the Statement of Account at Edit; raising a ticket needs the Tickets dashboard at Create', () => {
  for (const r of roles) {
    assert.equal(priv.canSettleBills(r.id), atLeast(r, 'billing.statement-of-account', 'Edit'), `${r.name} bills`);
    assert.equal(priv.canRaiseTickets(r.id), atLeast(r, 'tickets.dashboard', 'Create'), `${r.name} tickets`);
  }
});

test('the walk-in queue (Qnomy ticket, Next Customer, Customers Served) is for the roles whose context card is the queue, never an oversight role', () => {
  for (const r of roles) assert.equal(priv.canSeeQnomyTicketNumber(r.id), r.contextCard === 'Queue Number + Ticket Number', r.name);
  for (const name of ['Supervisor', 'Manager/Approver']) assert.equal(priv.canSeeQnomyTicketNumber(roles.find((r) => r.name === name).id), false);
});

test('My Orders holds the signed-in agent\'s own submitted orders that are not awaiting approval (never Drafts - those are on the Draft Orders page); Pending Approval holds those that are', () => {
  const orders = [
    { orderId: 'A', status: 'Draft', createdBy: 'USR-1' },
    { orderId: 'B', status: 'Complete', createdBy: 'USR-1' },
    { orderId: 'C', status: 'Submitted for Approval', createdBy: 'USR-1' },
    { orderId: 'D', status: 'Submitted for Approval', createdBy: 'USR-2' },
    { orderId: 'E', status: 'Draft', createdBy: 'USR-2' },
  ];
  for (const r of roles) {
    const mine = orders.filter((o) => o.createdBy === 'USR-1' && o.status !== 'Submitted for Approval' && o.status !== 'Draft').map((o) => o.orderId).sort();
    assert.deepEqual(drafts.myOrdersFor(orders, r.id, 'USR-1').map((o) => o.orderId).sort(), mine, `${r.name} my orders`);
    assert.deepEqual(drafts.pendingApprovalOf(orders, r.id, 'USR-1').map((o) => o.orderId), ['C'], `${r.name} pending approval`);
    assert.deepEqual(drafts.myOrdersFor(orders, r.id, undefined), [], `${r.name}: nobody signed in owns nothing`);
    assert.deepEqual(drafts.pendingApprovalOf(orders, r.id, undefined), []);
  }
});

test('a dashboard shortcut leads only where the role holds the route\'s grant', () => {
  const routes = { '/start-connection': 'postpaid.new-postpaid-wizard', '/sales': 'workspace.sales-launcher', '/support': 'workspace.support-launcher', '/orders': 'workspace.orders-launcher', '/leads': 'leads.list-views', '/tasks?filter=open': 'workspace.task-list' };
  for (const r of roles) for (const [path, feature] of Object.entries(routes)) assert.equal(routeFeatures.pathAllowedFor(r.id, path), holds(r, feature), `${r.name} ${path}`);
  assert.equal(routeFeatures.pathAllowedFor(roles[0].id, '/mobile'), true, 'a path with no grant stays open');
});

test('a dashboard link into a product line (or one of its categories) is offered exactly to a role holding a journey grant there', () => {
  for (const r of roles) {
    for (const lineKey of ['mobile', 'fibre-home']) {
      const line = catalogue.PRODUCT_LINE_BY_KEY.get(lineKey);
      // independent of the engine: a category is reachable when one of its gated journeys' feature keys is granted; the line when any category is
      const categoryReached = (c) => c.journeys.some((j) => j.featureKey && holds(r, j.featureKey));
      const anyReached = line.categories.some(categoryReached);
      assert.equal(routeFeatures.pathAllowedFor(r.id, `/${lineKey}`), anyReached, `${r.name} /${lineKey}`);
      for (const c of line.categories) {
        if (c.journeys.every((j) => !j.featureKey)) continue; // a roadmap-only category carries no grant
        assert.equal(routeFeatures.pathAllowedFor(r.id, `/${lineKey}/${c.key}`), categoryReached(c), `${r.name} /${lineKey}/${c.key}`);
      }
    }
  }
});

test('every workspace route is behind its grant (no unguarded workspace route)', () => {
  const routes = fs.readFileSync('src/next/routes.tsx', 'utf8');
  const guarded = ['CustomerSearchRoute', 'LeadsRoute', 'CustomerRoute', 'BillingAccountRoute', 'SalesRoute', 'SupportRoute', 'ApprovalQueueRoute', 'ApprovalReviewRoute', 'OrdersRoute', 'TasksRoute', 'TaskDetailRoute', 'TicketHistoryRoute'];
  for (const name of guarded) assert.match(routes, new RegExp(`export const ${name} = \\(\\) => \\(<RequireFeature featureKey="[\\w.-]+">`), name);
});
