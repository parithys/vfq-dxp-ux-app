import { formatTime } from '../../lib/format';
import { stripCountryCode } from '../domain/msisdnPickerModel';

/** The part of a guide's evidence that is shown (troubleshootingEngine.buildEvidence writes it): on the Create Ticket page before the ticket exists, and on the ticket afterwards. */
export interface GuideEvidence {
  diagnostics?: { ranAt?: string; results?: { check: string; result: string; status: string }[] };
  probes?: { question: string; answer: string }[];
  actions?: { action: string; status: string; reason?: string }[];
  /** The guide's own log. */
  activity?: { at: string; value?: string }[];
}

/** One entry of a timeline: what was checked, asked or done, its status (a badge) and result, and when, as shown. */
export interface TimelineEntry {
  title: string;
  tag?: string;
  text?: string;
  at?: string;
  tone: 'pass' | 'fail';
}

export interface EvidenceSection {
  key: 'probing' | 'checks' | 'guided';
  title: string;
  empty: string;
  entries: TimelineEntry[];
}

const time = (at: string | undefined) => (at ? formatTime(at) : undefined);

/** When an answer or an action was last recorded as it now stands, from the guide's log (its entries read "question: answer" / "action: status"). Undefined when the log has no such entry: no time is assumed. */
const recordedAt = (e: GuideEvidence, what: string, value: string) => time(e.activity?.findLast((a) => a.value === `${what}: ${value}`)?.at);

/** What was asked, checked and done in the guide, as recorded and in order: nothing is run or worked out again. */
export const evidenceSections = (e: GuideEvidence): EvidenceSection[] => [
  {
    key: 'probing',
    title: 'Customer Probing',
    empty: 'No probing answers were recorded.',
    entries: (e.probes ?? []).map((p) => ({ title: p.question, text: stripCountryCode(p.answer), at: recordedAt(e, p.question, p.answer), tone: 'pass' })),
  },
  {
    key: 'checks',
    title: 'System Checks',
    empty: 'No system checks were run.',
    // A check still "Checking" never ran, so it has nothing to show.
    entries: (e.diagnostics?.results ?? []).filter((c) => c.status !== 'Checking').map((c) => ({ title: c.check, tag: c.status, text: stripCountryCode(c.result), at: time(e.diagnostics?.ranAt), tone: c.status === 'Fail' ? 'fail' : 'pass' })),
  },
  {
    key: 'guided',
    title: 'Guided Troubleshooting',
    empty: 'No guided actions were recorded.',
    entries: (e.actions ?? []).map((a) => ({ title: a.action, tag: a.status, text: a.reason && stripCountryCode(a.reason), at: recordedAt(e, a.action, a.status), tone: a.status === 'Unable to Complete' ? 'fail' : 'pass' })),
  },
];
