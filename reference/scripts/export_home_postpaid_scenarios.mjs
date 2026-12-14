// Runs the app's real eligibility engines for Home Postpaid (FIXED_FWA) over every customer and NAS-only person
// and writes JSON for build_home_postpaid_inventory.py. Read-only: never writes mock data.
import { boot, load, close } from '../../tests/harness.mjs';
import fs from 'node:fs';
const out = process.argv[2];
await boot();
const eng = await load('/src/engines/eligibilityEngine.ts');
const conn = await load('/src/engines/connectionEligibility.ts');
const ops = await load('/src/services/entityOps.ts');
const bal = await load('/src/engines/billingBalance.ts');
const svc = await load('/src/engines/customerServicesEngine.ts');
const L = (k) => ops.listEntities(k);
const [customers, docs, nas, bills, payments, deals, accounts, assets, orders] = await Promise.all(
  ['customers', 'identity-documents', 'nas-records', 'bills', 'payments', 'commitment-penalties', 'accounts', 'installed-assets', 'orders'].map(L));
const now = new Date();
const HOME_HELD = new Set(['Submitted for Approval', 'Missing Information', 'Draft']);
const people = [
  ...customers.map((c) => ({ kind: 'Existing customer', ...c, idNumber: c.qid, idDocType: c.idType })),
  ...nas.map((n) => ({ kind: 'New customer (NAS only)', customerId: undefined, nasId: n.nasRecordId, name: n.name, nationality: n.nationality, dob: n.dob, idType: n.documentType, idNumber: n.documentNumber, blacklisted: false, accountType: '-' , segment: '-', _nasExpiry: n.expiryDate })),
];
const rows = [];
for (const p of people) {
  const doc = p.customerId ? docs.find((d) => d.customerId === p.customerId && d.documentNumber === p.idNumber) ?? docs.find((d) => d.customerId === p.customerId) : { documentType: p.idType, documentNumber: p.idNumber, expiryDate: p._nasExpiry };
  const cb = bills.filter((b) => b.customerId === p.customerId);
  const outstanding = p.customerId ? bal.outstandingBalance(cb, payments.filter((x) => x.customerId === p.customerId)) : 0;
  const accs = accounts.filter((a) => a.customerId === p.customerId);
  const own = new Set(accs.map((a) => a.accountId));
  const homeAssets = assets.filter((a) => own.has(a.accountId) && conn.connectionTypeOfService?.(a.productServiceName) === 'FIXED_FWA');
  const dec = await conn.evaluateConnection({ customerId: p.customerId, nationality: p.nationality, idType: doc?.documentType ?? p.idType, dob: p.dob, requestedType: 'FIXED_FWA' });
  const checks = eng.evaluateEligibilityChecks({
    customer: { customerId: p.customerId ?? 'new', idType: doc?.documentType ?? p.idType, nationality: p.nationality, dob: p.dob, blacklisted: !!p.blacklisted, blacklistReasons: p.blacklistReasons },
    doc, deals: deals.filter((d) => d.customerId === p.customerId), outstandingQar: outstanding, outstandingAccounts: [],
    lineCapReached: dec ? dec.outcome !== 'ALLOW' : false, lineDecision: dec ?? undefined, activeLinesDetail: '', journeyType: 'postpaid', connectionType: 'FIXED_FWA', scope: 'product',
  }, now);
  const pendingHome = orders.filter((o) => o.customerId === p.customerId && HOME_HELD.has(o.status) && conn.connectionTypeOfOrder(o.orderType) === 'FIXED_FWA');
  rows.push({
    kind: p.kind, customerId: p.customerId ?? '', nasId: p.nasId ?? '', name: p.name, idType: doc?.documentType ?? p.idType, idNumber: p.idNumber, idExpiry: doc?.expiryDate ?? '', visa: doc?.visa ?? null,
    dob: p.dob, nationality: p.nationality, accountType: p.accountType, segmentField: p.segment, blacklisted: !!p.blacklisted, blacklistReasons: p.blacklistReasons ?? [],
    outstanding, accounts: accs.map((a) => `${a.accountId} (${a.accountType}, ${a.status}${a.barringStatus && a.barringStatus !== 'Not Barred' ? ', ' + a.barringStatus : ''})`),
    homeAssets: homeAssets.map((a) => `${a.productServiceName} (${a.serviceId ?? a.installedAssetId}) [${a.status}]`),
    pendingHome: pendingHome.map((o) => `${o.orderId} ${o.orderType} [${o.status}]`),
    activePostpaidLines: p.activePostpaidLines ?? 0, activePrepaidLines: p.activePrepaidLines ?? 0,
    decision: dec ? { outcome: dec.outcome, segment: dec.segment, approvals: dec.approvals.map((a) => a.type), block: dec.block, before: dec.countsBefore, after: dec.countsAfter, pending: dec.pendingConfirmations } : null,
    checks: checks.map((c) => ({ id: c.id, label: c.label, outcome: c.outcome, message: c.message })),
  });
}
fs.writeFileSync(out, JSON.stringify(rows, null, 1));
console.log('rows', rows.length);
await close();
