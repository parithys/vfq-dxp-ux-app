// Which sections of the Customer Snapshot a Query Service Type calls for. The snapshot is built from the customer's own records for every customer; the service type
// alone decides which of its sections are shown. Nothing else (no interaction, no issue) is read.
import { lineFitsServiceType } from '../../workspace/customer360/queryFlow/queryFlowModel';
import type { QueryIssue } from '../../workspace/customer360/queryFlow/queryFlowModel';

export type SnapshotSectionKey = 'customer' | 'tickets' | 'account' | 'activity' | 'limits' | 'other' | 'network';

/** The sections every service type shows: who the customer is, the line's recent tickets and activity, its account and plan, and its other details. */
const COMMON: SnapshotSectionKey[] = ['customer', 'tickets', 'account', 'activity', 'other', 'network'];

/**
 * With no service type chosen yet every section is shown (unknown stays unknown). A type that only fixed / 5G lines carry has no credit limit or balance to show, so
 * Limits & Balance is left out; a mobile type, or one that covers both kinds of line, shows it.
 */
export function snapshotSectionKeys(serviceType: string | undefined): SnapshotSectionKey[] {
  const fixedOnly = !!serviceType && lineFitsServiceType('fibre', serviceType) && !lineFitsServiceType('mobile', serviceType);
  return fixedOnly ? COMMON : ['customer', 'tickets', 'account', 'activity', 'limits', 'other', 'network'];
}

const norm = (v: string | undefined) => (v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * The query issue a guide is for: the one whose name is the guide's title (ignoring case and punctuation). No match, or several issues with that name that disagree
 * on their category, is no issue: the guide is not linked to a query category by anything else, so nothing is guessed.
 */
export function queryIssueForGuide(issues: QueryIssue[], guideTitle: string): QueryIssue | undefined {
  const same = issues.filter((i) => norm(i.name) === norm(guideTitle));
  return same.length > 0 && same.every((i) => i.category === same[0].category) ? same[0] : undefined;
}
