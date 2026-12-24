import type { TicketField, TroubleshootingRecord } from './troubleshootingTypes';

/**
 * Where the Issue-Specific Details of a Slow Data Performance ticket come from. Each template line the app can answer is tied to the one fact that answers it: a value of the customer's record (read the way the
 * Customer Snapshot reads it), the agent's own answer to one of the guide's probing questions, or the steps taken. A line with no source here stays empty: nothing is guessed (the speed test's upload and
 * download figures are one answer, so they are not split; the location lines default to the customer's primary address, which the agent corrects when the problem is elsewhere; the Home-or-Work line is the agent's).
 *
 * The lines are named as the workbook's templates write them (compared without case or punctuation); a test reads every Slow Data Performance guide and checks that each line and question named here exists.
 */
export type DetailSource =
  | { from: 'msisdn' | 'customer-name' | 'account-number' | 'steps' | 'agent-id' }
  | { from: 'address'; part: keyof CustomerAddress }
  | { from: 'snapshot'; field: string }
  | { from: 'probe'; question: string };

/** The customer's primary address as the records hold it: the default for where the problem is, for the agent to correct. */
export interface CustomerAddress {
  building?: string;
  zone?: string;
  street?: string;
  line?: string;
}

const Q_TIMES = 'Is this happening all day or only at certain times of the day?';
const Q_APPS = 'Is this happening on all applications or just one app?';
const Q_PLACE = 'Is it happening indoors or outdoors?';
const Q_SPEED = 'Can you run a speed test on Speedtest.net and share the download and upload results?';

/** Template line (as the workbook writes it) -> its source. */
export const SLOW_DATA_SOURCES: Record<string, DetailSource> = {
  MSISDN: { from: 'msisdn' },
  'Acct name': { from: 'customer-name' },
  'Account #': { from: 'account-number' },
  'Current Balance': { from: 'snapshot', field: 'Current Balance' },
  'Agent ID (AM)': { from: 'agent-id' },
  'Location details': { from: 'address', part: 'line' },
  'Location Name/Address/Landmark': { from: 'address', part: 'line' },
  'Building #': { from: 'address', part: 'building' },
  'Building Number': { from: 'address', part: 'building' },
  'Zone #': { from: 'address', part: 'zone' },
  'Zone Number': { from: 'address', part: 'zone' },
  'Street #': { from: 'address', part: 'street' },
  'Street Number': { from: 'address', part: 'street' },
  'All day or certain times': { from: 'probe', question: Q_TIMES },
  'Affected apps (specific/all)': { from: 'probe', question: Q_APPS },
  'Apps (applications experiencing the slowness)': { from: 'probe', question: Q_APPS },
  'Indoors or outdoors': { from: 'probe', question: Q_PLACE },
  'Problem is Indoors or Outdoors': { from: 'probe', question: Q_PLACE },
  'Speed test (if available)': { from: 'probe', question: Q_SPEED },
  'Troubleshooting done': { from: 'steps' },
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const SOURCES = new Map(Object.entries(SLOW_DATA_SOURCES).map(([label, s]) => [norm(label), s]));

/** Whether the guide is one of the catalogue's Slow Data Performance ones: its own Sub-Area says so. */
export const isSlowDataGuide = (g: Pick<TroubleshootingRecord, 'subArea'>): boolean => /^slow data performance\b/i.test(g.subArea.trim());

export interface DetailFacts {
  msisdn?: string;
  customerName?: string;
  accountNumber?: string;
  /** The signed-in agent. */
  agentId?: string;
  address?: CustomerAddress;
  /** The agent's answers to the guide's probing questions. */
  probes: { question: string; answer: string }[];
  /** The guided actions as one line each. */
  steps: string;
  /** A value of the Customer Snapshot by its field name; undefined when the records hold none. */
  snapshot?: (field: string) => string | undefined;
}

/**
 * The template's lines of a Slow Data Performance guide that the app can answer, by field id. Empty for any other guide, and for a line whose fact is not there (a question not yet answered, a balance not on file).
 */
export function slowDataDetailValues(guide: Pick<TroubleshootingRecord, 'subArea'>, fields: TicketField[], facts: DetailFacts): Record<string, string> {
  if (!isSlowDataGuide(guide)) return {};
  const answers = new Map(facts.probes.map((p) => [norm(p.question), p.answer]));
  const out: Record<string, string> = {};
  for (const f of fields) {
    const s = SOURCES.get(norm(f.label));
    if (!s) continue;
    const value = (() => {
      switch (s.from) {
        case 'msisdn': return facts.msisdn;
        case 'customer-name': return facts.customerName;
        case 'account-number': return facts.accountNumber;
        case 'steps': return facts.steps;
        case 'agent-id': return facts.agentId;
        case 'address': return facts.address?.[s.part];
        case 'snapshot': return facts.snapshot?.(s.field);
        case 'probe': return answers.get(norm(s.question));
      }
    })();
    if (value?.trim()) out[f.id] = value.trim();
  }
  return out;
}

/** The customer's primary address in use (else any in use) from their address records, as the facts take it; none when they hold none. */
export function primaryAddress(records: readonly Record<string, unknown>[] | undefined): CustomerAddress | undefined {
  const inUse = (records ?? []).filter((a) => a.activeFlag !== false && !a.effectiveTo);
  const a = inUse.find((r) => r.primaryStatus === 'Primary') ?? inUse[0];
  if (!a) return undefined;
  const t = (v: unknown) => (v == null || String(v).trim() === '' ? undefined : String(v).trim());
  return { building: t(a.buildingNo), zone: t(a.zone), street: t(a.streetNo), line: t(a.addressLine1) };
}
