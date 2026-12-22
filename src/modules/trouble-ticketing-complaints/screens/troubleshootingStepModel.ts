import { stripCountryCode } from '../../../components/domain/msisdnPickerModel';

/** The labels of a Preview retrieval's audit line (queryFlow/lineDetailsModel.retrievalAuditDetail), in the order it writes them. */
const AUDIT_LABELS = ['MSISDN', 'Query Type', 'Service Type', 'Rule', 'Status'] as const;

/**
 * A troubleshooting step's detail as label / value rows when it is a Preview retrieval's audit line ("MSISDN +974... | Query Type Network Related | ... | Rule MAP-01 | Status Retrieved (12/12 fields)");
 * undefined for any other detail, which is shown as written. A line that does not parse completely is not split: nothing is guessed.
 */
export function parseAuditDetail(detail: string | undefined): { label: string; value: string }[] | undefined {
  if (!detail?.includes(' | ')) return undefined;
  const rows: { label: string; value: string }[] = [];
  for (const part of detail.split(' | ')) {
    if (part === 'No rule') {
      rows.push({ label: 'Rule', value: 'None' });
      continue;
    }
    const label = AUDIT_LABELS.find((l) => part.startsWith(`${l} `));
    if (!label) return undefined;
    rows.push({ label, value: part.slice(label.length + 1) });
  }
  return rows.some((r) => r.label === 'Status') ? rows : undefined;
}

/**
 * A Preview retrieval's audit line as one short line for a timeline ("MSISDN not selected · MAP-01 · Partial 8/12"): the MSISDN, the rule and the status with its field count.
 * Any other detail is returned as written; nothing is dropped from the stored step, only from this line.
 */
export function compactStepDetail(detail: string | undefined): string | undefined {
  const rows = parseAuditDetail(detail);
  if (!rows) return detail;
  const get = (l: string) => rows.find((r) => r.label === l)?.value;
  const status = (get('Status') ?? '').replace(/\s*\((\d+\/\d+) fields\)/, ' $1');
  const rule = get('Rule');
  const msisdn = get('MSISDN');
  return [msisdn === 'not selected' ? 'MSISDN not selected' : msisdn && stripCountryCode(msisdn), rule && rule !== 'None' ? rule : 'No rule', status].filter(Boolean).join(' · ');
}

/** The part of a guide's evidence the ticket's history shows (troubleshootingEngine.buildEvidence writes it). */
export interface GuideEvidence {
  diagnostics?: { results?: { check: string; result: string; status: string }[] };
  probes?: { question: string; answer: string }[];
  actions?: { action: string; status: string; reason?: string }[];
}

/** What was checked, asked and done in the guide, as steps of the ticket's troubleshooting history, in order and as recorded: nothing is run or worked out again. */
export const evidenceSteps = (e: GuideEvidence | undefined): { step: string; detail: string }[] => [
  // A check still "Checking" never ran, so it has nothing to show.
  ...(e?.diagnostics?.results ?? []).filter((r) => r.status !== 'Checking').map((r) => ({ step: r.check, detail: r.result ? `${r.status}: ${r.result}` : r.status })),
  ...(e?.probes ?? []).map((p) => ({ step: p.question, detail: `Answer: ${p.answer}` })),
  ...(e?.actions ?? []).map((a) => ({ step: a.action, detail: a.reason ? `${a.status}: ${a.reason}` : a.status })),
];
