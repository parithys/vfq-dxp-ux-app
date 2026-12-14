import { IC } from '../sections/c360KitModel';
import type { Tone } from '../sections/c360KitModel';
import { meaningful } from './queryFlowModel';
import type { QueryIssue } from './queryFlowModel';

/** The icon and colour a Query Category shows with its issues in the search results (one look per category, wherever it appears). */
export const ISSUE_APPEARANCE: Record<string, { icon: string; tone: Tone }> = {
  'Network Related': { icon: IC.signalTower, tone: 'purple' },
  'Service Related': { icon: IC.mobile, tone: 'amber' },
  'Digital & eShop Related': { icon: IC.globe, tone: 'green' },
  'Billing & Payment Related': { icon: IC.card, tone: 'blue' },
  'Account & Order Related': { icon: IC.file, tone: 'grey' },
  'Human Error': { icon: IC.alert, tone: 'red' },
  Requests: { icon: IC.clipboard, tone: 'green' },
  Retention: { icon: IC.star, tone: 'blue' },
};

/** A category the table does not know (or an issue with none) gets the neutral tag. */
export const issueAppearanceOf = (category: string | undefined): { icon: string; tone: Tone } => ISSUE_APPEARANCE[category ?? ''] ?? { icon: IC.tag, tone: 'grey' };

/** The area a result row shows under the issue (its category when the workbook gives none) - whole, where the row cuts it to one line. */
export const issueAreaOf = (issue: Pick<QueryIssue, 'area' | 'category'>, fallback?: string): string => meaningful(issue.area) ?? issue.category ?? fallback ?? '';
