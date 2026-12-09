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
