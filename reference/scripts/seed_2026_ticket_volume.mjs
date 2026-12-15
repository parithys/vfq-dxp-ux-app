// Adds a year of trouble tickets to public/mock-data/trouble-tickets.json: TICKETS_PER_DAY tickets on every day of 2026 from 1 January up to the
// moment the script runs, so the Tickets dashboard's Day, Week, Month and Year filters find tickets on any past 2026 date.
//   node reference/scripts/seed_2026_ticket_volume.mjs
// Run it after seed_sample_tickets.py (which REPLACES the file): it removes the tickets it wrote before (tagged by NOTE) and writes them again.
// Then run seed_ticket_work_records.mjs, which adds the agents' work, field changes and integration calls on the tickets (Ticket Detail's tabs read them).
//
// The records follow the app's own rules rather than the filters' convenience; it runs the APP'S code for every rule it needs:
//  - SLA (BR-349, P-10/P-11): slaTargetHours(nationality) from ticketReferenceData.ts, and slaDueAt = createdAt + that target exactly. A ticket whose deadline has
//    passed is either finished (Closed / Cancelled, the SLA clock stopped) or Escalate (the dashboard's sweep escalates any other breached ticket), so the past
//    days hold Closed, Cancelled and Escalate tickets only, and a ticket still inside its target is Closed. No open ticket is left for the sweep to escalate.
//  - Escalations get worked: an escalated ticket is closed ESCALATION_DAYS (1 to 5) days after it was escalated, keeping its escalation record. Only one
//    whose closing day has not come yet is still Escalate - about the last week's - so an agent's carried-over queue (inDateRange in
//    ticketDashboardModel.ts: an owned ticket stays in the agent's queue until it is finished) holds a working backlog, not every escalation of the year.
//    Pending Approval is not used: no approval matrix routes a ticket there (ticketDetailActions.ts sends one only from a test link).
//  - Priority: derivePriorityFromSegment(customer segment), so 4-Low (which no segment derives) is never seeded.
//  - Classification: each ticket is one Query Issue of public/config/query-issues.json, its fields as Create Ticket fills them (Ticket Type by ticketTypeOf,
//    Source / TT Category / Area / Sub Area / Severity as the workbook states them, "N/A" read as nothing). Issues whose service type is "Any" are skipped
//    (ticketTypeOf leaves those to the agent), and no issue names "Mobile/Fixed/5G Complaints", so that category gets none.
//  - Service: a mobile issue is raised on a mobile service the customer holds (their own number, or a live installed asset the app classifies as mobile), a
//    Fixed/5G issue on a fixed one (a live asset classified as fibre, or a GigaHome subscription) - the linkage tests/ticketPreviewRules.test.mjs checks.
//  - Customers: Consumer, Consumer (HRN) and Enterprise (EBU) only, as the sample seeder; the protected segments keep their single demo ticket (TT-40101).
// Everything else is chosen by the ticket's position, so a re-run on the same day writes the same tickets.
import fs from 'node:fs';
import { boot, load, close } from '../../tests/harness.mjs';

globalThis.window ??= globalThis;
globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};

const NOTE = 'Year volume 2026 (seed_2026_ticket_volume.mjs)';
const TICKETS_PER_DAY = 8;
const FILE = 'public/mock-data/trouble-tickets.json';
const ME = 'Current Agent';
const OTHER = 'Omar Al-Mansoori';
const MY_ID = 'USR-1101';
const OTHER_ID = 'AGENT-VINODHINIR';
const SEGMENTS = ['Enterprise (EBU)', 'Consumer (HRN)', 'Consumer'];
// The categories a day cycles through (two tickets each with TICKETS_PER_DAY = 8): every service type the catalogue has issues for, "Any" excepted.
const CATEGORIES = ['Mobile Complaints', 'Fixed/5G Complaints', 'Mobile Requests', 'Fixed/5G Request'];
// A day is two halves of four tickets: the signed-in agent's (My Tickets) and another agent's. Each half has every category, all three statuses, all three
// priorities and both queues, so any single filter finds tickets on any past day, in either list. Which ticket gets which value is shuffled per day and half
// (deterministically), so over a week or a month the values meet in every pairing the rules allow.
const STATUS_BY_HALF = [['Closed', 'Escalate', 'Cancelled', 'Escalate'], ['Escalate', 'Closed', 'Cancelled', 'Closed']];
// A fixed-seed shuffle (mulberry32), so a re-run writes the same tickets.
const shuffled = (xs, seed) => {
  let a = seed >>> 0;
  const rnd = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(rnd() * (i + 1));
    [out[i], out[k]] = [out[k], out[i]];
  }
  return out;
};
const QUEUES = ['FL Agents', 'Complaints Team'];
const ESCALATION_DAYS = 5;
const PENDING = ['GNOC', 'FST Onshore', 'FST Offshore', 'TSSI', 'OSN', 'Field'];
// The field vendors (as seed_sample_tickets.py): an open ticket waiting on Field or OSN names one; no other open ticket does.
const VENDORS = ['Bin Omran', 'SIRTI'];

await boot();
const ref = await load('/src/data/reference/ticketReferenceData.ts');
const svc = await load('/src/engines/customerServicesEngine.ts');
const create = await load('/src/workspace/support/createTicketModel.ts');

const rd = (f) => JSON.parse(fs.readFileSync(`public/mock-data/${f}.json`, 'utf8'));
const customers = new Map(rd('customers').map((c) => [c.customerId, c]));
const accountOwner = new Map(rd('accounts').map((a) => [a.accountId, a.customerId]));
const issues = JSON.parse(fs.readFileSync('public/config/query-issues.json', 'utf8')).issues;
const p = (v) => create.present(v) ?? null;

// The services each eligible customer holds, by kind.
const pools = { mobile: [], fixed: [] };
const add = (kind, cid, serviceId) => {
  const c = customers.get(cid);
  if (!c || !SEGMENTS.includes(c.segment)) return;
  if (!pools[kind].some((x) => x.cid === cid && x.serviceId === serviceId)) pools[kind].push({ cid, serviceId, segment: c.segment });
};
for (const c of customers.values()) if (c.lineType && c.phone) add('mobile', c.customerId, c.phone);
for (const a of rd('installed-assets')) {
  if (!accountOwner.has(a.accountId) || !svc.LIVE_SERVICE_STATUSES.includes(a.status ?? '')) continue;
  const { tab } = svc.classifyProductName(a.productServiceName);
  if (tab === 'mobile') add('mobile', accountOwner.get(a.accountId), a.serviceId ?? a.installedAssetId);
  if (tab === 'fibre') add('fixed', accountOwner.get(a.accountId), a.serviceId ?? a.installedAssetId);
}
for (const s of rd('gigahome-osntv-subscriptions')) add('fixed', s.customerId, s.id);
for (const k of Object.keys(pools)) pools[k].sort((a, b) => (a.cid + a.serviceId).localeCompare(b.cid + b.serviceId));

const kindOf = (category) => (category.startsWith('Mobile') ? 'mobile' : 'fixed');
// Only issues Create Ticket could save: it requires Source, TT Category, Area and Sub Area (createTicketModel.ts), so an issue the workbook leaves without one is skipped.
const issuesOf = Object.fromEntries(CATEGORIES.map((c) => [c, issues.filter((i) => i.serviceType === c && create.ticketTypeOf(i.serviceType) && ['source', 'ticketCategory', 'area', 'subArea'].every((k) => create.present(i[k])))]));
for (const c of CATEGORIES) if (!issuesOf[c].length) throw new Error(`no catalogue issue for ${c}`);

// Qatar time (UTC+3, no daylight saving).
const QA_MS = 3 * 3600000;
const iso = (ms) => new Date(ms + QA_MS).toISOString().slice(0, 16) + ':00+03:00';
const dayStart = (y, m, d) => Date.UTC(y, m, d) - QA_MS;
const NOW = Date.now();
const MIN = 60000;
const HOUR = 3600000;

const counters = { mobile: 0, fixed: 0 };
// A customer of the wanted segment, in turn; any customer of the kind when none of that segment holds such a service.
const pick = (kind, segment) => {
  const pool = pools[kind];
  const of = pool.filter((x) => x.segment === segment);
  const list = of.length ? of : pool;
  return list[counters[kind]++ % list.length];
};

const out = [];
let seq = 5000001;
for (let day = 0; ; day++) {
  const start = dayStart(2026, 0, 1 + day);
  if (new Date(start + QA_MS).getUTCFullYear() !== 2026 || start > NOW) break;
  for (let slot = 0; slot < TICKETS_PER_DAY; slot++) {
    const half = slot >> 2; // 0: My Tickets, 1: another agent's
    const j = slot & 3;
    // Spread round the clock (the contact centre runs 24/7), the halves interleaved: one ticket about every three hours, so today has tickets from the small hours on.
    const created = start + 15 * MIN + (j * 2 + half) * 3 * HOUR + ((day * 7 + slot * 13) % 90) * MIN;
    if (created >= NOW - 2 * HOUR) continue; // room for the assignment and the closing before now
    const categoryAt = (k) => CATEGORIES[(k + day + half) % CATEGORIES.length];
    const category = categoryAt(j);
    const kind = kindOf(category);
    const list = issuesOf[category];
    const issue = list[(day * 3 + slot) % list.length];
    // The segment (and so the priority): Enterprise on one of the half's two mobile tickets (no Enterprise customer holds a fixed service), HRN on one of the
    // other three in turn, Consumer on the rest.
    const seed = day * 2 + half + 1;
    const mobileJs = [0, 1, 2, 3].filter((k) => kindOf(categoryAt(k)) === 'mobile');
    const ebuJ = shuffled(mobileJs, seed * 7)[0];
    const hrnJ = shuffled([0, 1, 2, 3].filter((k) => k !== ebuJ), seed * 11)[0];
    const segment = j === ebuJ ? SEGMENTS[0] : j === hrnJ ? SEGMENTS[1] : SEGMENTS[2];
    const who = pick(kind, segment);
    const c = customers.get(who.cid);
    const target = ref.slaTargetHours(c.nationality);
    const due = created + target * HOUR;
    let status = shuffled(STATUS_BY_HALF[half], seed * 13)[j];
    if (status === 'Escalate' && due > NOW) status = 'Closed'; // not breached yet: an Escalate would not have happened
    const mine = half === 0;
    const queue = shuffled([QUEUES[0], QUEUES[0], QUEUES[1], QUEUES[1]], seed * 17)[j];
    const assignedTo = status === 'Cancelled' && day % 3 === 0 ? null : mine ? ME : OTHER;
    const assignedAt = assignedTo ? created + (5 + ((day + slot) % 25)) * MIN : null;
    const activities = [{ type: 'Auto', description: 'Ticket created.', createdAt: iso(created), createdBy: 'System', open: false }];
    if (assignedTo) activities.push({ type: 'Auto', description: `Assigned to ${assignedTo}.`, createdAt: iso(assignedAt), createdBy: 'System', open: false });
    const escalations = [];
    let workedUntil = null; // when an escalated ticket was closed
    if (status === 'Escalate') {
      escalations.push({ reason: 'SLA breached (BR-349 auto-escalation)', escalatedAt: iso(due), escalatedBy: 'System (BR-349 auto-escalation)', team: queue });
      activities.push({ type: 'Auto', description: 'Auto-escalated - SLA breached (BR-349 auto-escalation).', createdAt: iso(due), createdBy: 'System (BR-349 auto-escalation)', open: false });
      // Worked and closed 1 to ESCALATION_DAYS days later, during the day; still Escalate if that has not happened yet.
      const resolved = due + (1 + ((day * 3 + slot) % ESCALATION_DAYS)) * 24 * HOUR + ((day + slot * 5) % 8) * HOUR;
      if (resolved < NOW - 5 * MIN) {
        status = 'Closed';
        workedUntil = resolved;
      }
    }
    // A Closed ticket is closed before now, within its target most of the time (an escalated one when it was worked); after creation and after every event on it.
    const closedAt = status === 'Closed' ? workedUntil ?? Math.min(NOW - 5 * MIN, created + (1 + ((day * 5 + slot) % (target + 6))) * HOUR) : null;
    const last = closedAt ?? (status === 'Escalate' ? due : created + 2 * HOUR);
    const cancelReason = status === 'Cancelled' ? ref.CANCELLATION_REASONS[(day + slot) % ref.CANCELLATION_REASONS.length] : null;
    if (status === 'Cancelled') activities.push({ type: 'Auto', description: `Cancelled - reason: ${cancelReason}.`, createdAt: iso(Math.min(last, NOW - 5 * MIN)), createdBy: assignedTo ?? 'System', open: false });
    if (status === 'Closed') activities.push({ type: 'Auto', description: workedUntil ? 'Escalation resolved - ticket closed.' : 'Ticket closed.', createdAt: iso(closedAt), createdBy: assignedTo ?? 'System', open: false });
    const pendingWith = status === 'Escalate' ? PENDING[(day + slot) % PENDING.length] : '';
    out.push({
      ticketId: `1-SR-${seq++}`,
      customerId: who.cid,
      msisdns: [who.serviceId],
      status,
      category,
      area: p(issue.area),
      ticketType: create.ticketTypeOf(issue.serviceType),
      source: p(issue.source),
      ttCategory: p(issue.ticketCategory),
      subArea: p(issue.subArea),
      severity: p(issue.severity),
      queryCategory: issue.category,
      queryIssue: issue.name,
      hashtags: [],
      actualIssue: p(issue.ticketActualIssue) ?? issue.name,
      queue,
      priority: ref.derivePriorityFromSegment(c.segment),
      createdAt: iso(created),
      createdBy: mine ? MY_ID : OTHER_ID,
      assignedTo,
      assignedAt: assignedAt ? iso(assignedAt) : null,
      slaTargetHours: target,
      slaDueAt: iso(due),
      resolutionCode: status === 'Closed' ? ref.RESOLUTION_CODES[(day + slot) % ref.RESOLUTION_CODES.length] : null,
      l3Reference: null,
      escalations,
      activities,
      attachments: [],
      reopenCount: 0,
      closedAt: closedAt ? iso(closedAt) : null,
      cancelReason,
      excludedFromReporting: status === 'Cancelled',
      publicNotes: [],
      _note: NOTE,
      tnps: status === 'Closed' ? (day + slot * 3) % 11 : null,
      pendingWith,
      fieldVendor: ['Field', 'OSN'].includes(pendingWith) ? VENDORS[(day + slot) % VENDORS.length] : null,
      activationDays: 1 + ((day * 11 + slot * 17) % 365),
    });
  }
}

const kept = JSON.parse(fs.readFileSync(FILE, 'utf8')).filter((t) => t._note !== NOTE);
fs.writeFileSync(FILE, JSON.stringify([...kept, ...out], null, 2) + '\n');
console.log(`${out.length} year-volume tickets written (${kept.length} other tickets kept); pools: mobile ${pools.mobile.length}, fixed ${pools.fixed.length}`);
await close();
