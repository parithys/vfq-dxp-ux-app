import { meaningful } from './queryFlowModel';
import type { QueryIssue } from './queryFlowModel';

// The interaction the agent is working on, filled from the selected Query Issue (the Knowledge Base entry), and what the agent may change.
//
// Where each field comes from in the Ticket Type Categorization catalogue (query-issues.json):
//   Interaction Type  <- the issue's ticket category ("Complaints", "Mobile Requests", ...)
//   Topic             <- Summary
//   Sub-topic         <- Sub-Summary
//   Area              <- Area
// A value the catalogue marks "N/A" (or leaves blank) is not filled - unknown stays unknown.

export interface InteractionClassification {
  interactionType?: string;
  topic?: string;
  subTopic?: string;
  area?: string;
}

export const CLASSIFICATION_LABELS: Record<keyof InteractionClassification, string> = {
  interactionType: 'Interaction Type',
  topic: 'Topic',
  subTopic: 'Sub-Topic',
  area: 'Area',
};

/** The fields an agent with the right may change; the Interaction Type is always the Knowledge Base's. */
export const OVERRIDABLE_FIELDS = ['topic', 'subTopic', 'area'] as const;
export type OverridableField = (typeof OVERRIDABLE_FIELDS)[number];
export type ClassificationOverrides = Partial<Record<OverridableField, string>>;

export const classificationOf = (issue: QueryIssue): InteractionClassification => ({
  interactionType: meaningful(issue.ticketCategory),
  topic: meaningful(issue.summary),
  subTopic: meaningful(issue.subSummary),
  area: meaningful(issue.area),
});

/**
 * The values in force: the Knowledge Base's, with the agent's changes on top. Changing the Topic drops the Knowledge Base's Sub-topic (it belonged to the
 * old Topic) until a new one is chosen.
 */
export function withOverrides(base: InteractionClassification, overrides: ClassificationOverrides): InteractionClassification {
  const topicChanged = overrides.topic !== undefined && overrides.topic !== base.topic;
  return {
    interactionType: base.interactionType,
    topic: overrides.topic ?? base.topic,
    subTopic: overrides.subTopic ?? (topicChanged ? undefined : base.subTopic),
    area: overrides.area ?? base.area,
  };
}

const uniq = (values: (string | undefined)[]): string[] => [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));

/** What the agent may pick: every Topic and Area the catalogue holds, and the Sub-topics that belong to the Topic in force. */
export function classificationChoices(issues: QueryIssue[], topic: string | undefined): { topics: string[]; subTopics: string[]; areas: string[] } {
  return {
    topics: uniq(issues.map((i) => meaningful(i.summary))),
    subTopics: topic ? uniq(issues.filter((i) => meaningful(i.summary) === topic).map((i) => meaningful(i.subSummary))) : [],
    areas: uniq(issues.map((i) => meaningful(i.area))),
  };
}

/** The Categories and Interaction Types the catalogue holds, for closing an interaction. */
export const closureChoices = (issues: QueryIssue[]): { categories: string[]; interactionTypes: string[] } => ({
  categories: uniq(issues.map((i) => meaningful(i.category))),
  interactionTypes: uniq(issues.map((i) => meaningful(i.ticketCategory))),
});

/** The interaction kept for this customer while the query is worked: its id and the agent's changes. Cleared when the interaction is closed or a ticket is raised. */
/** A new interaction's id (the activity number): the last eight digits of the time it starts. */
export const newInteractionId = (at: number = Date.now()): string => `ACT-${at.toString().slice(-8)}`;

export const interactionKey = (customerId: string): string => `vfq-interaction:${customerId}`;

/** One step the agent took while troubleshooting (what was selected, reviewed or retrieved), in order. */
export interface TroubleshootingStep {
  at: string;
  step: string;
  detail?: string;
}

/** What an external system (AM, BNG, IN ...) returned for a service during the interaction. An empty `fields` means the system returned nothing for it. */
export interface ExternalCapture {
  system: string;
  identifier: string;
  retrievedAt: string;
  fields: Record<string, string>;
}

export interface InteractionState {
  id: string;
  overrides: ClassificationOverrides;
  /** Troubleshooting steps and external-system retrievals so far; left out until there is one. */
  steps?: TroubleshootingStep[];
  external?: ExternalCapture[];
}

const withStep = (s: InteractionState, step: string, detail?: string): InteractionState => ({ ...s, steps: [...(s.steps ?? []), { at: new Date().toISOString(), step, ...(detail ? { detail } : {}) }] });
export const addStep = withStep;

/** A retrieval replaces the earlier one for the same system and service, and is itself a step. */
export function addExternal(s: InteractionState, capture: ExternalCapture): InteractionState {
  const kept = (s.external ?? []).filter((c) => !(c.system === capture.system && c.identifier === capture.identifier));
  const n = Object.keys(capture.fields).length;
  return withStep({ ...s, external: [...kept, capture] }, `${capture.system} retrieved for ${capture.identifier}`, n ? `${n} fields` : 'No data returned');
}

export function parseInteraction(raw: string | null | undefined): InteractionState | undefined {
  try {
    const v = JSON.parse(raw ?? 'null') as { id?: unknown; overrides?: Record<string, unknown>; steps?: unknown; external?: unknown } | null;
    if (!v || typeof v.id !== 'string' || !v.id) return undefined;
    const overrides: ClassificationOverrides = {};
    for (const f of OVERRIDABLE_FIELDS) if (typeof v.overrides?.[f] === 'string') overrides[f] = v.overrides[f] as string;
    const state: InteractionState = { id: v.id, overrides };
    const steps = (v as { steps?: unknown }).steps;
    const external = (v as { external?: unknown }).external;
    if (Array.isArray(steps) && steps.length) state.steps = steps as TroubleshootingStep[];
    if (Array.isArray(external) && external.length) state.external = external as ExternalCapture[];
    return state;
  } catch {
    return undefined;
  }
}

export interface InteractionRecordInput {
  id: string;
  accountId: string | undefined;
  customerId: string;
  channel: string;
  agentId: string | undefined;
  issue: QueryIssue;
  serviceType: string | undefined;
  /** The primary number the Preview is for (the first selected). */
  msisdn: string | undefined;
  /** Every number selected, when more than one. */
  msisdns?: string[];
  classification: InteractionClassification;
  steps?: TroubleshootingStep[];
  external?: ExternalCapture[];
}

/** The interaction as stored in customer-activities: the Knowledge Base information the query retrieved (`topic` is the activity's own field). */
export const buildInteractionRecord = (i: InteractionRecordInput): Record<string, unknown> => ({
  activityNumber: i.id,
  accountId: i.accountId,
  customerId: i.customerId,
  agentId: i.agentId,
  channel: i.channel,
  status: 'Open',
  transactionDate: new Date().toISOString(),
  queryCategory: i.issue.category,
  queryIssue: i.issue.name,
  serviceType: i.serviceType,
  msisdn: i.msisdn,
  ...(i.msisdns && i.msisdns.length > 1 ? { msisdns: i.msisdns } : {}),
  interactionType: i.classification.interactionType,
  topic: i.classification.topic,
  subTopic: i.classification.subTopic,
  queryArea: i.classification.area,
  comments: `Query: ${i.issue.name}`,
  troubleshootingSteps: i.steps ?? [],
  externalSystemDetails: i.external ?? [],
});

/** What changes on an interaction already created, as the query or the agent's choices change. */
export const interactionUpdate = (i: InteractionRecordInput): Record<string, unknown> => {
  // The status and comments are the agent's (see interactionClosure), so a refresh of the query never overwrites them.
  const { activityNumber: _id, accountId: _a, customerId: _c, agentId: _g, channel: _ch, status: _s, transactionDate: _t, comments: _co, ...rest } = buildInteractionRecord(i);
  return rest;
};

/** How the agent ends an interaction: the query was dealt with, or it was not (a ticket is only raised for an Unresolved one). */
export const INTERACTION_RESOLUTIONS = ['Unresolved', 'Resolved'] as const;
export type InteractionResolution = (typeof INTERACTION_RESOLUTIONS)[number];

/**
 * The closing form's values under the names the activity record uses: its `type` is the Activity Type, and the issue's Category and Area are `queryCategory` and `queryArea`
 * (the record's own `area` is a place, shown as the Location).
 */
export const closureDetails = ({ activityType, category, area, ...rest }: Record<string, string>): Record<string, string> => ({ ...rest, type: activityType ?? '', queryCategory: category ?? '', queryArea: area ?? '' });

/** The update that records the agent's resolution and comments on the interaction; the agent's comments replace the auto-filled `Query: ...` line only when written. */
export const interactionClosure = (resolution: InteractionResolution, comments: string, details?: Record<string, string>): Record<string, unknown> => {
  const text = comments.trim();
  const entered = Object.fromEntries(Object.entries(details ?? {}).filter(([, v]) => v.trim()).map(([k, v]) => [k, v.trim()]));
  return { ...entered, status: resolution, closedAt: new Date().toISOString(), ...(text ? { comments: text } : {}) };
};
