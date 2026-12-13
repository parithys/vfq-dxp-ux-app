import type { WizardStep } from '@vfq-it-stack/dxp-ui';
import type { CompletedSummaryStep } from './StepSummaryPanel';

/** A journey's say over what its Journey Summary lists (see GuidedActivationWizardProps.summaryRules). */
export interface SummaryRules {
  /** Limits the rules to the orders they are for (default: all). */
  when?: (values: Record<string, unknown>) => boolean;
  /** Steps never listed: not when completed, not as the page the agent is on, not in the step count. */
  excluded?: readonly string[];
  /** Steps always listed once the agent has reached their place in the journey: completed, passed over or skipped, with or without anything chosen on them. */
  pinned?: readonly string[];
}

/**
 * What the Journey Summary lists. By default: the steps the agent has moved past that declare a summary, never the active one (that is `current`). A journey's rules then
 * remove its `excluded` steps everywhere, and add back its `pinned` steps - including one the journey skipped, which sits where it belongs among the others.
 */
export function deriveSummaryEntries(input: {
  steps: readonly WizardStep[];
  activeSteps: readonly WizardStep[];
  currentIndex: number;
  maxReached: number;
  values: Record<string, unknown>;
  rules?: SummaryRules;
}): { completed: CompletedSummaryStep[]; current?: CompletedSummaryStep; totalSteps: number; isExcluded: (key: string) => boolean } {
  const { steps, activeSteps, currentIndex, maxReached, values } = input;
  const rules = input.rules && (input.rules.when?.(values) ?? true) ? input.rules : undefined;
  const isExcluded = (key: string) => Boolean(rules?.excluded?.includes(key));
  // Every step's place in the journey as laid out: a skipped step has none among the active ones, so a pinned step that was passed over still sits where it belongs.
  const orderOf = (key: string) => steps.findIndex((s) => s.key === key);
  // An ACTIVE step's own place is where that very step sits in the list, not where its key first appears: the products share keys ('number', 'simType'), and a product's list may put
  // them in a different order from the one before it (New Postpaid: Number then SIM; New Prepaid: SIM then Number), so a key lookup would put a Prepaid step among the Postpaid ones.
  const placeOf = (step: WizardStep) => {
    const at = steps.indexOf(step);
    return at === -1 ? orderOf(step.key) : at;
  };
  const completed: CompletedSummaryStep[] = activeSteps
    .map((step, index) => ({ step, index, order: placeOf(step), pinned: Boolean(rules?.pinned?.includes(step.key)) }))
    .filter(({ step, index }) => index < maxReached && index !== currentIndex && Boolean(step.summary?.length) && !isExcluded(step.key));
  // A pinned step the journey skipped is listed once the agent has reached the step after its place; nothing can be edited on it (it is not in the journey now).
  for (const key of rules?.pinned ?? []) {
    const step = steps.find((s) => s.key === key);
    if (!step?.summary?.length || activeSteps.some((a) => a.key === key)) continue;
    const order = orderOf(key);
    const next = activeSteps.findIndex((a) => placeOf(a) > order);
    const reached = next === -1 ? maxReached >= activeSteps.length - 1 : next <= maxReached;
    if (reached) completed.push({ step, index: -1, order, skipped: true, pinned: true });
  }
  const currentStep = activeSteps[currentIndex];
  return {
    completed,
    current: currentStep && !isExcluded(currentStep.key) ? { step: currentStep, index: currentIndex, order: placeOf(currentStep) } : undefined,
    totalSteps: activeSteps.filter((s) => !isExcluded(s.key)).length,
    isExcluded,
  };
}
