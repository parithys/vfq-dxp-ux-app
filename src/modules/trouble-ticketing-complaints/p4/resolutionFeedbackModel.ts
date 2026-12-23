import type { TicketDetailRules } from './ticketDetailRules';

// The Resolution form's dependent lists (Actual Issue by the agent's queue, Category by Actual Issue, Sub-category by Category) and the survey that follows a resolution (BRSD: sent, skipped with a
// reason, response received; never two surveys for one resolution).

export interface ResolutionForm {
  actualIssue: string;
  rootCause: string;
  category: string;
  subcategory: string;
  customerComments: string;
}

export const EMPTY_RESOLUTION: ResolutionForm = { actualIssue: '', rootCause: '', category: '', subcategory: '', customerComments: '' };

/** The Actual Issues the queue is configured for; a queue with no entry is offered all of them. */
export const issuesFor = (queue: string | undefined, all: readonly string[], rules: Pick<TicketDetailRules, 'resolution'>): string[] => {
  const scope = queue ? rules.resolution.issueScopeByQueue[queue] : undefined;
  return scope?.length ? all.filter((i) => scope.includes(i)) : [...all];
};
export const categoriesFor = (issue: string, rules: Pick<TicketDetailRules, 'resolution'>): string[] => (issue ? rules.resolution.categoriesByIssue[issue] ?? rules.resolution.defaultCategories : []);
export const subcategoriesFor = (category: string, rules: Pick<TicketDetailRules, 'resolution'>): string[] => (category ? rules.resolution.subcategoriesByCategory[category] ?? [] : []);

/** A field changed: the fields that depend on it are cleared when their value is no longer on offer. */
export function withChange(form: ResolutionForm, field: keyof ResolutionForm, value: string, rules: Pick<TicketDetailRules, 'resolution'>): ResolutionForm {
  const next = { ...form, [field]: value };
  if (field === 'actualIssue' && !categoriesFor(next.actualIssue, rules).includes(next.category)) next.category = '';
  if ((field === 'actualIssue' || field === 'category') && !subcategoriesFor(next.category, rules).includes(next.subcategory)) next.subcategory = '';
  return next;
}

export type ResolutionErrors = Partial<Record<keyof ResolutionForm, string>>;

/** What stops the ticket being resolved, by field. Every field but the customer comments is mandatory. */
export function validateResolutionForm(form: ResolutionForm, rules: Pick<TicketDetailRules, 'resolution'>, issues: readonly string[]): ResolutionErrors {
  const errors: ResolutionErrors = {};
  if (!issues.includes(form.actualIssue)) errors.actualIssue = 'Choose the Actual Issue.';
  if (!form.rootCause.trim()) errors.rootCause = 'The Root Cause is required.';
  if (!categoriesFor(form.actualIssue, rules).includes(form.category)) errors.category = 'Choose the Resolution Category.';
  if (!subcategoriesFor(form.category, rules).includes(form.subcategory)) errors.subcategory = 'Choose the Resolution Sub-category.';
  return errors;
}

/** The Resolution form's fields still empty, by label: a ticket cannot be resolved until the form on the Resolution & Feedback tab is complete. */
export function resolutionFormGaps(form: Partial<ResolutionForm> | undefined): string[] {
  const f = form ?? {};
  return [
    !f.actualIssue?.trim() && 'Actual Issue',
    !f.rootCause?.trim() && 'Root Cause',
    !f.category?.trim() && 'Resolution Category',
    !f.subcategory?.trim() && 'Resolution Subcategory',
  ].filter((x): x is string => Boolean(x));
}

/** The WFM technician's comments added to the customer comments, each kept once and the earlier text untouched. */
export function appendWfmComments(existing: string, wfm: readonly string[]): string {
  const have = existing.split('\n').map((l) => l.trim());
  const added = [...new Set(wfm.map((c) => c.trim()))].filter((c) => c && !have.includes(c));
  return [existing.trimEnd(), ...added].filter(Boolean).join('\n');
}

export type SurveyStatus = 'Sent' | 'Skipped' | 'Response Received';

export interface Survey {
  surveyId: string;
  status: SurveyStatus;
  /** Why it was skipped. */
  reason?: string;
  triggeredAt: string;
  /** The resolution it belongs to: one survey per resolution. */
  resolutionKey: string;
  score?: number;
  respondedAt?: string;
}

/**
 * The survey a resolution triggers. Skipped, with its reason, when the customer has neither a number nor an email, or is in an excluded segment; otherwise Sent. The same resolution never gets a
 * second survey: the one it already has is returned.
 */
export function surveyFor(ticket: { ticketId: string; survey?: Survey | null }, resolutionKey: string, customer: { phone?: string; email?: string; segment?: string } | undefined, now: Date, rules: Pick<TicketDetailRules, 'survey'>): Survey {
  if (ticket.survey && ticket.survey.resolutionKey === resolutionKey) return ticket.survey;
  const base = { surveyId: `SRV-${ticket.ticketId.replace(/\D/g, '').slice(-6) || '0'}-${now.getTime().toString().slice(-5)}`, triggeredAt: now.toISOString(), resolutionKey };
  const segment = customer?.segment?.trim().toLowerCase();
  if (!customer?.phone?.trim() && !customer?.email?.trim()) return { ...base, status: 'Skipped', reason: 'The customer has no mobile number and no email on file.' };
  if (segment && rules.survey.excludedSegments.some((s) => s.toLowerCase() === segment)) return { ...base, status: 'Skipped', reason: `Customers in the ${customer?.segment} segment are not surveyed.` };
  return { ...base, status: 'Sent' };
}

/** The simulated answer: only a Sent survey can be answered, once, with a score of 0 to 10. */
export function recordSurveyResponse(survey: Survey, score: number, now: Date): Survey | { error: string } {
  if (survey.status !== 'Sent') return { error: survey.status === 'Skipped' ? 'A skipped survey cannot be answered.' : 'The survey has already been answered.' };
  if (!Number.isInteger(score) || score < 0 || score > 10) return { error: 'The score is a whole number from 0 to 10.' };
  return { ...survey, status: 'Response Received', score, respondedAt: now.toISOString() };
}
