// The Troubleshooting journey's rules, as pure functions over a catalogue record and a draft (no React, no storage), so every
// one is tested on its own (tests/troubleshooting.test.mjs). Nothing here invents a business rule: a check without a local fixture
// is a manual check, a question without reviewed options is free text, and only reviewed (proposed) decision rules branch.
import { newInteractionId } from '../../workspace/customer360/queryFlow/interactionModel';
import { QUERY_SERVICE_TYPES, lineFitsServiceType } from '../../workspace/customer360/queryFlow/queryFlowModel';
import type {
  ActionRecord,
  ActionStatus,
  GuidedAction,
  DecisionOutcome,
  DecisionRule,
  DiagnosticResult,
  DiagnosticRun,
  JourneyDraft,
  JourneyOutcome,
  ProbingQuestion,
  TicketActivity,
  TicketField,
  TroubleshootingEvidence,
  TroubleshootingRecord,
  TroubleshootingWorkflow,
  WorkflowNode,
} from './troubleshootingTypes';
import { recordCheckResult, type CheckRecords } from './recordChecks';

/** Search terms offered under the search box: each one finds guides (checked against the catalogue by the test). */
export const SEARCH_EXAMPLES = ['Cannot use Mobile Data (Handset)', 'Cannot Make Calls', 'Calls', 'Data', 'SMS', 'Roaming', 'Billing', 'SIM', 'USSD'];

/** The records the guide list offers: every record but those a business decision hides in favour of another. Hidden ones still open by link and resume. */
export const listedGuides = (records: TroubleshootingRecord[]): TroubleshootingRecord[] => records.filter((r) => !r.hiddenFromList);

/** The outcomes the page offers: Resolved, Create Ticket (stored as Not Resolved) and Awaiting Customer Input. */
export const JOURNEY_OUTCOMES: JourneyOutcome[] = ['Resolved', 'Not Resolved', 'Awaiting Customer Input'];

/** The outcomes that lead to a ticket. Resolved ends the journey without one, and Awaiting Customer Input leaves it open for the customer's reply. */
export const needsTicket = (outcome: JourneyOutcome | undefined): boolean => outcome !== undefined && outcome !== 'Resolved' && outcome !== 'Awaiting Customer Input';

export const MANUAL_FALLBACK = 'The system has no record to answer this check: verify it yourself and record what you found below.';

/** A guide as the workspace runs it: its nodes in source order, each traced to the source text it came from. */
export function toWorkflow(record: TroubleshootingRecord): TroubleshootingWorkflow {
  const s = record.structured;
  const node = (kind: WorkflowNode['kind'], prefix: string) => (item: { text: string; details: string[] }, index: number): WorkflowNode => ({
    key: `${prefix}${index}`,
    kind,
    index,
    text: item.text,
    sourceExcerpt: [item.text, ...item.details].join(' '),
  });
  const nodes: WorkflowNode[] = [
    ...s.checks.map(node('system-check', 'c')),
    ...s.questions.map(node('probe', 'q')),
    ...s.decisionRules.map((r, i) => ({ key: `d${i}`, kind: 'decision' as const, index: i, text: r.then.text, sourceExcerpt: s.steps[r.sourceStep]?.text ?? '' })),
    ...s.steps.map(node('action', 'a')),
    { key: 'resolution', kind: 'resolution', index: 0, text: 'Confirm whether the issue is resolved.', sourceExcerpt: s.escalation ?? '' },
    { key: 'ticket', kind: 'ticket', index: 0, text: s.title, sourceExcerpt: record.ttTemplate },
  ];
  return {
    id: `WF-${record.id}`,
    sourceRecordId: record.id,
    sourceRow: record.sourceRow,
    version: 1,
    structuring: s.structuring,
    entryNode: nodes[0].key,
    nodes,
    template: { title: s.title, fields: s.fields, notes: s.templateNotes },
    decisionRules: s.decisionRules,
    routing: { ttCategory: record.ttCategory, area: record.area, subArea: record.subArea, source: record.source },
  };
}

/** Runs the record's checks: the guide's local fixture answers first, then the customer's own records (recordChecks.ts); a check neither covers is a Manual check, never a guess. */
export function runDiagnostics(record: TroubleshootingRecord, now: Date, previousRun = 0, records?: CheckRecords): DiagnosticRun {
  const fixture = record.structured.diagnosticFixture ?? [];
  let fromRecords = 0;
  const results = record.structured.checks.map((c, i): DiagnosticResult => {
    const answer = fixture[i] ?? (records ? recordCheckResult(c.text, records) : undefined);
    if (!answer) return { check: c.text, result: 'Verify manually', status: 'Manual check', fallback: MANUAL_FALLBACK };
    if (!fixture[i]) fromRecords++;
    return { check: c.text, result: answer.result, status: answer.status };
  });
  return { results, ranAt: now.toISOString(), fixtureBacked: fixture.length > 0, recordBacked: fromRecords > 0, run: previousRun + 1 };
}

/** The state before the checks have run (a line must be chosen first): no results, run 0. */
export const pendingDiagnostics = (): DiagnosticRun => ({ results: [], ranAt: '', fixtureBacked: false, recordBacked: false, run: 0 });

/** The checks wait for a service: they have not run until the agent has chosen the line, unless the customer has no line to choose. */
export const checksPending = (run: DiagnosticRun): boolean => run.run === 0;

/** The Query Service Types a guide can be raised on: its category (Complaints or Requests) narrows the list, and only types some line on the account can carry are offered. */
export function serviceTypesForGuide(record: TroubleshootingRecord, lines: { tab: string }[]): string[] {
  const kind = /request/i.test(record.ttCategory) ? /request/i : /complaint/i.test(record.ttCategory) ? /complaint/i : undefined;
  return QUERY_SERVICE_TYPES.filter((t) => (kind ? kind.test(t) : true)).filter((t) => lines.some((l) => lineFitsServiceType(l.tab, t)));
}

/** The Query Service Type a line settles on: the one offered type only that kind of line (mobile, or fibre / fixed) can carry. Two or none such types means the line does not decide it. */
export function impliedServiceType(types: string[], tab: string): string | undefined {
  const other = tab === 'mobile' ? 'fibre' : 'mobile';
  const only = types.filter((t) => lineFitsServiceType(tab, t) && !lineFitsServiceType(other, t));
  return only.length === 1 ? only[0] : undefined;
}

/** An outcome offered for a guided action: the wording fits the step, and it records one of the three outcomes (Completed, Not Applicable, Unable to Complete). */
export interface ActionOutcome {
  label: string;
  status: ActionStatus;
}

const PLAIN_OUTCOMES: ActionOutcome[] = [
  { label: 'Completed', status: 'Completed' },
  { label: 'Not Applicable', status: 'Not Applicable' },
  { label: 'Unable to Complete', status: 'Unable to Complete' },
];

/** By how the step begins: a check, something asked of the customer, or something done on the device. A step that is none of these keeps the plain three. */
const OUTCOME_WORDING: { when: RegExp; labels: [string, string, string] }[] = [
  { when: /^(check|verify|validate|confirm|cross-check|read|query|compare|analy[sz]e|make sure|ensure)\b/i, labels: ['Checked', 'Not Applicable', 'Could Not Check'] },
  { when: /^(ask|request|advi[cs]e|guide|inform|tell|get)\b/i, labels: ['Customer Confirmed', 'Not Applicable', 'Customer Declined'] },
  { when: /^(restart|reboot|reset|turn|switch|toggle|disable|enable|clear|uninstall|re-?install|update|try|replicat|test|select|change|set|deactivate|activate|manual|hard|perform|do|click|press|open)/i, labels: ['Done', 'Not Applicable', 'Could Not Do It'] },
];

export function actionOutcomesFor(actionText: string): ActionOutcome[] {
  const wording = OUTCOME_WORDING.find((w) => w.when.test(actionText.trim()));
  if (!wording) return PLAIN_OUTCOMES;
  const statuses: ActionStatus[] = ['Completed', 'Not Applicable', 'Unable to Complete'];
  return wording.labels.map((label, i) => ({ label, status: statuses[i] }));
}

export type ActionOwner = 'Agent' | 'Customer';
/** Who performs each guided action, by guide id then action text (public/config/troubleshooting-action-owners.json). */
export type ActionOwners = Record<string, Record<string, ActionOwner>>;

/** Who performs an action, or undefined when none is on record (unknown stays unknown: no label, nothing assumed). */
export function actionOwnerOf(owners: ActionOwners | undefined, recordId: string, actionText: string): ActionOwner | undefined {
  const o = owners?.[recordId]?.[actionText];
  return o === 'Agent' || o === 'Customer' ? o : undefined;
}

/** A compound answer is stored as "Location: x; Environment: y" - the prototype's format, so old drafts still read. */
export function joinParts(question: ProbingQuestion, values: string[]): string {
  return (question.parts ?? []).map((p, i) => `${p.label}: ${values[i] ?? ''}`).join('; ');
}

export function splitParts(question: ProbingQuestion, answer: string | undefined): string[] {
  const parts = question.parts ?? [];
  return parts.map((p) => {
    const m = (answer ?? '').match(new RegExp(`${p.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}: ([^;]*)`));
    return m ? m[1].trim() : '';
  });
}

const YES_NO_QUESTION = /^(?:[a-z]\s+)?(?:is|are|does|do|did|has|have|was|were|can|could|will|would|should)\s/i;

/**
 * The answers suggested for a question the source gives no options for: a yes/no question (it opens with is / are / does / has ... and offers no alternative with "or") suggests Yes, No and
 * Not sure, the options the reviewed guides use for such questions. Any other question suggests nothing: the agent enters the answer.
 */
export function suggestedAnswers(question: ProbingQuestion): string[] {
  if (question.options || question.parts) return [];
  const text = question.text.trim();
  return YES_NO_QUESTION.test(text) && !/\sor\s/i.test(text) ? ['Yes', 'No', 'Not sure'] : [];
}

export interface AnswerContext {
  /** The customer's mobile numbers, as the agent reads them. */
  msisdns: string[];
  /** The names of the customer's billing profiles. */
  billingProfiles: string[];
}

/**
 * The answers a question's own wording points at in the customer's records: "Which MSISDN ..." offers the customer's mobile numbers, "Which billing profile ..." their billing
 * profiles. Any other question has none here (see `suggestedAnswers`). Nothing is offered when the customer has none of what it asks about.
 */
export function contextualAnswers(question: ProbingQuestion, ctx: AnswerContext): string[] {
  if (question.options || question.parts) return [];
  const text = question.text.trim().replace(/^[a-z]\s+/i, '');
  if (/^which\s+msisdn\b/i.test(text)) return ctx.msisdns;
  if (/^which\s+billing\s+profile\b/i.test(text)) return ctx.billingProfiles;
  return [];
}

const ALTERNATIVES_AFTER = [' if its ', " if it's ", ' if it is ', ' whether ', ' is it ', ' are they ', ': '];

/** The alternatives a question names in its last clause ("... ask if its advertisement SMS or balance check SMS?"): each is an answer. Nothing when the clause cannot be told apart. */
export function alternativeAnswers(question: ProbingQuestion): string[] {
  const text = question.text.trim().replace(/[?.]+$/, '');
  if (!/\sor\s/i.test(text)) return [];
  const at = Math.max(...ALTERNATIVES_AFTER.map((m) => text.toLowerCase().lastIndexOf(m) + (text.toLowerCase().lastIndexOf(m) < 0 ? 0 : m.length)));
  if (at <= 0) return [];
  const parts = text.slice(at).split(/\s+or\s+/i).map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2 || parts.length > 4 || parts.some((p) => p.split(/\s+/).length > 6)) return [];
  return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1));
}

/**
 * Answers that fit what a recurring probe is actually about, for the probes the source gives no options for (PROPOSED, not from the workbook: each set is the answers the
 * probe's own wording names or implies). First match wins; a probe that matches none falls through to the instruction-verb answers and then the plain ones.
 */
const TOPIC_ANSWERS: { when: RegExp; answers: string[] }[] = [
  { when: /signal presence or strength/i, answers: ['No signal', 'Weak signal', 'Fluctuating signal', 'Good signal'] },
  { when: /how many signal bars/i, answers: ['No bars', '1 bar', '2 bars', '3 bars', '4 bars', '5 bars'] },
  { when: /one location only or on all locations/i, answers: ['One location only', 'All locations'] },
  { when: /indoors or outdoors/i, answers: ['Indoors', 'Outdoors', 'Both'] },
  { when: /all day or just on certain times/i, answers: ['All day', 'Certain times of the day'] },
  { when: /all numbers or just one number/i, answers: ['All numbers', 'Just one number'] },
  { when: /^location details/i, answers: ['Home', 'Work', 'Outdoors'] },
  { when: /able to use .* in this location before/i, answers: ['Yes, it worked before', 'No, never worked here'] },
  { when: /handset (has been|was) restarted|^phone restart/i, answers: ['Restarted', 'Not restarted'] },
  { when: /able to receive regular sms/i, answers: ['Can receive SMS', 'Cannot receive SMS'] },
  { when: /error or confirmation message/i, answers: ['Error message shown', 'Confirmation message shown', 'No message'] },
  { when: /customer usage \(data\/sms\/calls\)/i, answers: ['Data', 'SMS', 'Calls'] },
];

/** Answers for a probe worded as an instruction rather than a question: what the agent can report on it. */
const VERB_ANSWERS: { when: RegExp; answers: string[] }[] = [
  { when: /^verify\b/i, answers: ['Verified', 'Could not verify'] },
  { when: /^ask\b/i, answers: ['Customer confirmed', 'Customer did not confirm'] },
];

export function topicAnswers(question: ProbingQuestion): string[] {
  const text = question.text.trim();
  return TOPIC_ANSWERS.find((t) => t.when.test(text))?.answers ?? [];
}

export function verbAnswers(question: ProbingQuestion): string[] {
  const text = question.text.trim();
  return VERB_ANSWERS.find((t) => t.when.test(text))?.answers ?? [];
}

/** What a question with nothing more specific offers: the plain answers any probe can be given. */
export const GENERIC_ANSWERS = ['Yes', 'No', 'Not sure'];

/**
 * The predefined answers for a question, never none: the guide's own options; else what the customer's records hold; else the alternatives the question names; else Yes / No / Not sure
 * (for a yes/no question, and as the plain fallback for every other); before those, the answers a recurring probe's topic implies. The agent can always choose Others and type the answer.
 */
export function answerOptionsFor(question: ProbingQuestion, ctx: AnswerContext): string[] {
  if (question.options?.length) return question.options;
  const fromRecords = contextualAnswers(question, ctx);
  if (fromRecords.length) return fromRecords;
  const topical = topicAnswers(question);
  if (topical.length) return topical;
  const named = alternativeAnswers(question);
  if (named.length) return named;
  if (suggestedAnswers(question).length) return suggestedAnswers(question);
  const verbal = verbAnswers(question);
  return verbal.length ? verbal : GENERIC_ANSWERS;
}

export function isAnswered(question: ProbingQuestion, answer: string | undefined): boolean {
  if (!answer?.trim()) return false;
  return question.parts ? splitParts(question, answer).every(Boolean) : true;
}

/** An answer recorded before the question had options (or with a value no option has) stays visible as "previously recorded". */
export function isLegacyAnswer(question: ProbingQuestion, answer: string | undefined): boolean {
  if (!answer) return false;
  if (question.parts) return !answer.startsWith(`${question.parts[0].label}: `);
  return question.options ? !question.options.includes(answer) : false;
}

function ruleMatches(rule: DecisionRule, answer: string | undefined): boolean {
  if (!answer) return false;
  if (rule.when.equals !== undefined) return answer === rule.when.equals;
  return rule.when.in?.includes(answer) ?? false;
}

/** The reviewed rules the current answers trigger. Any other answer, or none, is the rule's fallback: the guide continues unchanged. */
export function applyDecisionRules(rules: DecisionRule[], answers: Record<string, string>): { rule: DecisionRule; outcome: DecisionOutcome }[] {
  return rules.filter((r) => ruleMatches(r, answers[String(r.when.question)])).map((rule) => ({ rule, outcome: rule.then }));
}

/**
 * An agent's new answer to a probing question, which may be one given earlier. The answer is recorded and the guide carries on from it. When the change alters which decision rules the
 * answer triggers (or the answer is taken back), the questions after it and the actions taken belong to the flow it replaces: they are cleared and the flow loads afresh from this
 * answer. A change that triggers the same rules (a typo fixed, another wording of the same answer) keeps everything after it.
 */
export function changeAnswer(
  rules: DecisionRule[],
  answers: Record<string, string>,
  actions: Record<string, ActionRecord>,
  index: number,
  value: string,
): { answers: Record<string, string>; actions: Record<string, ActionRecord>; flowChanged: boolean } {
  const previous = answers[String(index)];
  const triggered = (a: string | undefined) => rules.filter((r) => r.when.question === index && ruleMatches(r, a)).map((r) => r.id).sort().join('|');
  const flowChanged = !!previous && (!value || triggered(previous) !== triggered(value));
  if (!flowChanged) return { answers: { ...answers, [String(index)]: value }, actions, flowChanged: false };
  const kept = Object.fromEntries(Object.entries(answers).filter(([k]) => Number(k) < index));
  return { answers: { ...kept, [String(index)]: value }, actions: {}, flowChanged: true };
}

/**
 * How many probing questions the agent sees now: they come one at a time, in the guide's order. The next appears once the current one is answered, and a question whose answer
 * triggers a redirect to another guide is the last (nothing after it applies). The questions already answered stay in view.
 */
export function visibleQuestionCount(questions: ProbingQuestion[], answers: Record<string, string>, rules: DecisionRule[]): number {
  for (let i = 0; i < questions.length; i++) {
    const answer = answers[String(i)];
    if (!isAnswered(questions[i], answer)) return i + 1;
    if (rules.some((r) => r.when.question === i && ruleMatches(r, answer) && r.then.kind === 'redirect')) return i + 1;
  }
  return questions.length;
}

/** The required probing is done when every question shown has been answered and nothing more is to come: the last one answered, or a redirect answer. No questions: done. */
export function probingComplete(questions: ProbingQuestion[], answers: Record<string, string>, rules: DecisionRule[]): boolean {
  const shown = visibleQuestionCount(questions, answers, rules);
  return questions.slice(0, shown).every((q, i) => isAnswered(q, answers[String(i)]));
}

/**
 * How many guided actions the conversation has put to the agent: none until the probing is complete, then one at a time - the next appears once the one before has its outcome
 * (any of the three). Never more than the guide has.
 */
export function visibleActionCount(steps: GuidedAction[], actions: Record<string, ActionRecord>, probingDone: boolean): number {
  if (!probingDone) return 0;
  const done = steps.findIndex((_, i) => !isActionDone(actions[String(i)]));
  return done === -1 ? steps.length : done + 1;
}

/** The required troubleshooting is done when the probing is complete and every guided action has its outcome. A ticket waits for this. */
export function troubleshootingComplete(record: TroubleshootingRecord, draft: JourneyDraft): boolean {
  const s = record.structured;
  return probingComplete(s.questions, draft.answers, s.decisionRules) && s.steps.every((_, i) => isActionDone(draft.actions[String(i)]));
}

export function progressOf(record: TroubleshootingRecord, draft: JourneyDraft): { done: number; total: number } {
  const s = record.structured;
  const checksDone = draft.diagnostics.results.filter((r) => r.status !== 'Checking').length;
  const probesDone = s.questions.filter((q, i) => isAnswered(q, draft.answers[String(i)])).length;
  const actionsDone = s.steps.filter((_, i) => isActionDone(draft.actions[String(i)])).length;
  const outcomeDone = draft.outcome ? 1 : 0;
  return { done: checksDone + probesDone + actionsDone + outcomeDone, total: s.checks.length + s.questions.length + s.steps.length + 1 };
}

/** An action counts once it has an outcome. Completed may carry the agent's result, and Unable to Complete a reason, but neither is required. */
export const isActionDone = (a: ActionRecord | undefined): boolean => !!a;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export interface TicketContext {
  customerName?: string;
  msisdn?: string;
  accountNumber?: string;
  serviceType?: string;
}

/** Fills only the fields whose label names exactly a value the agent already has; every other field stays empty. */
export function prefillFields(fields: TicketField[], ctx: TicketContext, summary: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of fields) {
    const label = norm(f.label);
    const value =
      label === 'msisdn' ? ctx.msisdn
      : label === 'account number' ? ctx.accountNumber
      : label === 'service type' ? ctx.serviceType
      : label === 'customer name' || label === 'name' ? ctx.customerName
      : /^summary of steps/.test(label) ? summary
      : undefined;
    if (value) out[f.id] = value;
  }
  return out;
}

/** The guided actions as one line each, for a template's "Summary of steps" field. */
export function actionSummary(record: TroubleshootingRecord, draft: JourneyDraft): string {
  return record.structured.steps
    .map((s, i) => ({ s, a: draft.actions[String(i)] }))
    .filter(({ a }) => a)
    .map(({ s, a }) => `${s.text} - ${a!.status}${a!.reason ? ` (${a!.reason})` : ''}`)
    .join('\n');
}

export interface FieldError {
  fieldId: string;
  message: string;
}

/** Only the source's own mandatory markers make a field required; a date field must hold a date. */
export function validateTicketFields(fields: TicketField[], values: Record<string, string>): FieldError[] {
  const errors: FieldError[] = [];
  for (const f of fields) {
    const v = (values[f.id] ?? '').trim();
    if (f.required && !v) errors.push({ fieldId: f.id, message: `${f.label} is required.` });
    else if (v && (f.type === 'date' || f.type === 'datetime-local') && Number.isNaN(Date.parse(v))) errors.push({ fieldId: f.id, message: `${f.label} must be a valid date.` });
  }
  return errors;
}

/** The ticket's template text: the source template's title and each field as "Label: value". */
export function renderTemplate(title: string, fields: TicketField[], values: Record<string, string>): string {
  return [`Issue: ${title}`, ...fields.map((f) => `${f.label}: ${values[f.id]?.trim() || '-'}`)].join('\n');
}

export function buildEvidence(record: TroubleshootingRecord, draft: JourneyDraft): TroubleshootingEvidence {
  const s = record.structured;
  return {
    sourceRecordId: record.id,
    sourceRow: record.sourceRow,
    guideTicketType: record.ticketType,
    issue: record.issue,
    subIssue: record.subIssue,
    templateTitle: s.title,
    ...(draft.serviceType ? { serviceType: draft.serviceType } : {}),
    structuring: s.structuring,
    diagnostics: draft.diagnostics,
    manualVerification: draft.manualVerification,
    probes: s.questions.map((q, i) => ({ question: q.text, answer: draft.answers[String(i)] ?? '' })).filter((p) => p.answer),
    actions: s.steps.flatMap((st, i) => {
      const a = draft.actions[String(i)];
      return a ? [{ action: st.text, status: a.status, ...(a.reason ? { reason: a.reason } : {}) }] : [];
    }),
    decisionRulesApplied: applyDecisionRules(s.decisionRules, draft.answers).map((r) => r.rule.id),
    outcome: draft.outcome ?? 'Not Resolved',
    templateValues: s.fields.map((f) => ({ label: f.label, value: draft.fields[f.id] ?? '' })),
    activity: draft.activity,
  };
}

/**
 * The Query Service Type that goes with a chosen line: the guide's own Query Service Type (from the Trouble Ticket Guide workbook) when the line can carry it, else the one type only that
 * kind of line can carry. Neither: none is chosen for the agent.
 */
export function serviceTypeForLine(record: TroubleshootingRecord, types: string[], tab: string): string | undefined {
  const own = record.queryServiceType;
  if (own && types.includes(own) && lineFitsServiceType(tab, own)) return own;
  return impliedServiceType(types, tab);
}

/** `lineTab` (mobile or fibre) is the tab of the chosen `msisdn`, which settles the Query Service Type when only one fits. `runChecks` is false when the customer has lines and none is chosen yet: the System Checks then wait for the Service Selection. */
export function newDraft(record: TroubleshootingRecord, customerId: string, msisdn: string | undefined, actor: string, now: Date, runChecks = true, lineTab?: string): JourneyDraft {
  const at = now.toISOString();
  const diagnostics = runChecks ? runDiagnostics(record, now) : pendingDiagnostics();
  const serviceType = msisdn && lineTab ? serviceTypeForLine(record, serviceTypesForGuide(record, [{ tab: lineTab }]), lineTab) : undefined;
  return {
    recordId: record.id,
    customerId,
    interactionId: newInteractionId(now.getTime()),
    msisdn,
    ...(serviceType ? { serviceType } : {}),
    startedAt: at,
    updatedAt: at,
    diagnostics,
    manualVerification: {},
    answers: {},
    actions: {},
    fields: {},
    activity: [
      { at, actor, event: 'Troubleshooting started', value: record.id },
      ...(serviceType ? [{ at, actor: 'System', event: 'Service type selected', value: serviceType }] : []),
      ...(runChecks ? [{ at, actor: 'System', event: 'Diagnostics completed', value: diagnosticSummary(diagnostics) }] : []),
    ],
  };
}

/** The interaction as stored in customer-activities when the guide starts: who it is for, the guide's own classification, and the line and type once chosen. Nothing is inferred. */
export function buildGuideInteraction(record: TroubleshootingRecord, draft: JourneyDraft, ctx: { accountId?: string; channel: string; agentId?: string }): Record<string, unknown> {
  return {
    activityNumber: draft.interactionId,
    accountId: ctx.accountId,
    customerId: draft.customerId,
    agentId: ctx.agentId,
    channel: ctx.channel,
    status: 'Open',
    transactionDate: draft.startedAt,
    queryCategory: record.ttCategory,
    queryIssue: record.structured.title,
    serviceType: draft.serviceType,
    msisdn: draft.msisdn,
    interactionType: record.ttCategory,
    topic: record.area,
    subTopic: record.subArea,
    comments: `Troubleshooting: ${record.structured.title} (${record.id})`,
    troubleshootingGuide: record.id,
    troubleshootingSteps: [],
    externalSystemDetails: [],
  };
}

export function diagnosticSummary(run: DiagnosticRun): string {
  const count = (st: string) => run.results.filter((r) => r.status === st).length;
  return `${run.results.length} checks: ${count('Pass')} pass, ${count('Fail')} fail, ${count('Manual check')} to verify manually`;
}

export const logEvent = (draft: JourneyDraft, entry: TicketActivity): JourneyDraft => ({ ...draft, updatedAt: entry.at, activity: [...draft.activity, entry] });

/** Free-text search over the fields an agent names an issue by, including the guide's own notes: the typed phrase must appear as typed (not its words scattered across fields). */
export function matchesSearch(record: TroubleshootingRecord, query: string): boolean {
  const q = query.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!q) return true;
  const hay = [record.id, record.structured.title, record.ticketType, record.issue, record.subIssue, record.area, record.subArea, record.notes, String(record.sourceRow)].join(' | ').toLowerCase();
  return hay.replace(/\s+/g, ' ').includes(q);
}

const squash = (v: string) => v.trim().replace(/\s+/g, ' ');

/**
 * The guides the guide list's search shows: those whose listed name (`names`: the Issue the list shows for each guide, from its TT Template) contains what was typed, as a phrase and ignoring
 * case. When some guide's name is exactly what was typed, only those are shown. Nothing else is searched, so a result always shows the keyword in the name the list shows.
 */
export function searchGuidesByName<T extends TroubleshootingRecord>(records: T[], names: Map<string, string>, query: string): T[] {
  const q = squash(query).toLowerCase();
  if (!q) return records;
  const nameOf = (r: T) => squash(names.get(r.id) ?? r.structured.title).toLowerCase();
  const found = records.filter((r) => nameOf(r).includes(q));
  const exact = found.filter((r) => nameOf(r) === q);
  return exact.length > 0 ? exact : found;
}

/** The guides a search shows: those whose Issue is exactly what was typed when there are any, otherwise those containing the phrase. */
export function searchGuides<T extends TroubleshootingRecord>(records: T[], query: string): T[] {
  const q = query.trim().replace(/\s+/g, ' ').toLowerCase();
  const found = records.filter((r) => matchesSearch(r, query));
  if (!q) return found;
  const exact = found.filter((r) => [r.subIssue, r.structured.title].some((v) => squash(v).toLowerCase() === q));
  return exact.length > 0 ? exact : found;
}

