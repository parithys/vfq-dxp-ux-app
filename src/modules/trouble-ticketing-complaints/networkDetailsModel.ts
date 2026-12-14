// Network details on a trouble ticket (BRSD TT-001-VEW-02, TT-001-CRE-09). Pure, so each rule is testable.
//   - The agent fetches the details a network system (AM, BNG, IN ...) holds for one of the ticket's services; what came back is shown before it is kept.
//   - The agent decides whether to save what was fetched; saved details are stored against the ticket and shown there.
//   - A new fetch never overwrites an earlier one: every saved fetch stays, newest first.
// Which service types fetch automatically is "configurable" in the BRSD but not given, so no automatic fetch is made.

export interface NetworkCapture {
  system: string;
  identifier: string;
  retrievedAt: string;
  mode: 'Manual' | 'Auto';
  /** What the system returned; empty when it returned nothing for the service. */
  fields: Record<string, string>;
}

/** A record of the external-system data (public/mock-data/external-system-data.json). */
export interface ExternalSystemRecord {
  identifier: string;
  system: string;
  retrievedFields: Record<string, string>;
}

/** The services a fetch can be made for: the ticket's own MSISDNs, else its service details, else the customer's number. Each once, in order. */
export function ticketServiceIdentifiers(ticket: { msisdns?: string[]; serviceDetails?: { msisdn: string }[] }, customerPhone?: string): string[] {
  const own = ticket.msisdns?.length ? ticket.msisdns : ticket.serviceDetails?.length ? ticket.serviceDetails.map((s) => s.msisdn) : customerPhone ? [customerPhone] : [];
  return [...new Set(own.filter(Boolean))];
}

/** One capture per chosen system for the service: what that system holds, or nothing when it has no record for it (unknown stays empty, never filled in). */
export function fetchCaptures(records: ExternalSystemRecord[], identifier: string, systems: string[], now = new Date().toISOString()): NetworkCapture[] {
  return systems.map((system) => {
    const found = records.find((r) => r.identifier === identifier && r.system === system);
    return { system, identifier, retrievedAt: now, mode: 'Manual', fields: found ? { ...found.retrievedFields } : {} };
  });
}

/** CRE-09: the earlier fetches stay; the new ones are added. */
export const keepWithEarlier = (earlier: NetworkCapture[] | undefined, added: NetworkCapture[]): NetworkCapture[] => [...(earlier ?? []), ...added];

/** The saved fetches grouped by service (in the order the services were first fetched), each group newest first. */
export function groupByService(captures: NetworkCapture[]): { identifier: string; captures: NetworkCapture[] }[] {
  const order: string[] = [];
  for (const c of captures) if (!order.includes(c.identifier)) order.push(c.identifier);
  return order.map((identifier) => ({
    identifier,
    captures: captures.filter((c) => c.identifier === identifier).sort((a, b) => b.retrievedAt.localeCompare(a.retrievedAt)),
  }));
}

/** One fetch of one service: the captures made together (they share a time), the first of a service being its baseline and the later ones comparisons. */
export interface NetworkSnapshot {
  identifier: string;
  retrievedAt: string;
  mode: NetworkCapture['mode'];
  captures: NetworkCapture[];
  baseline: boolean;
}

/** A service's captures as snapshots, oldest first: the first is the baseline, later fetches are compared with it. `earlier` is how many snapshots of the service already exist before these. */
export function snapshotsOf(captures: NetworkCapture[], earlier = 0): NetworkSnapshot[] {
  const times = [...new Set(captures.map((c) => c.retrievedAt))].sort();
  return times.map((at, i) => {
    const mine = captures.filter((c) => c.retrievedAt === at);
    return { identifier: mine[0].identifier, retrievedAt: at, mode: mine[0].mode, captures: mine, baseline: earlier + i === 0 };
  });
}

/** One line of the BNG comparison: a field with its value before and after, and whether it changed. */
export interface BngRow {
  field: string;
  before: string;
  after: string;
  changed: boolean;
}

/** The BNG session state before and after: the earliest and the latest of the snapshots that carry BNG data (two are needed), field by field. A field one side lacks reads "-". */
export function bngBeforeAfter(snapshots: NetworkSnapshot[]): { before: NetworkSnapshot; after: NetworkSnapshot; rows: BngRow[] } | null {
  const withBng = snapshots.filter((s) => s.captures.some((c) => c.system === 'BNG' && Object.keys(c.fields).length > 0));
  if (withBng.length < 2) return null;
  const before = withBng[0];
  const after = withBng[withBng.length - 1];
  const of = (s: NetworkSnapshot) => s.captures.find((c) => c.system === 'BNG')?.fields ?? {};
  const b = of(before);
  const a = of(after);
  const fields = [...Object.keys(b), ...Object.keys(a).filter((k) => !(k in b))];
  return { before, after, rows: fields.map((field) => ({ field, before: b[field] ?? '-', after: a[field] ?? '-', changed: (b[field] ?? '-') !== (a[field] ?? '-') })) };
}
