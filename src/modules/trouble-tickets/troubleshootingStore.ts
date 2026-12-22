// Where guides in progress and finished guides are kept between page loads: browser localStorage, one versioned key. The key
// starts with "vfq-" so signing out clears it with the rest of the agent's working data. If storage is unavailable or what it holds
// is unreadable, the journey carries on in memory and the screen says so.
import type { JourneyDraft, JourneyHistoryEntry } from './troubleshootingTypes';

export const STORAGE_KEY = 'vfq-troubleshooting-v2';
/** Where guides were kept before the questions and steps came from the workbook's own columns. A draft holds its answers by position, so an old one would put them under other questions: only the finished guides are carried over. */
export const PREVIOUS_STORAGE_KEY = 'vfq-troubleshooting-v1';

export interface TroubleshootingState {
  version: 1;
  drafts: Record<string, JourneyDraft>;
  history: JourneyHistoryEntry[];
}

export type StorageHealth = 'ok' | 'unavailable' | 'reset-corrupt';

const empty = (): TroubleshootingState => ({ version: 1, drafts: {}, history: [] });

let memory: TroubleshootingState = empty();
let health: StorageHealth = 'ok';

/** A draft's key: one draft per customer and guide. */
export const draftKey = (customerId: string, recordId: string) => `${customerId}|${recordId}`;

function isValid(value: unknown): value is TroubleshootingState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<TroubleshootingState>;
  return v.version === 1 && !!v.drafts && typeof v.drafts === 'object' && Array.isArray(v.history);
}

function previousHistory(storage: Storage): JourneyHistoryEntry[] {
  try {
    const old: unknown = JSON.parse(storage.getItem(PREVIOUS_STORAGE_KEY) ?? 'null');
    return isValid(old) ? old.history : [];
  } catch {
    return [];
  }
}

export function loadState(storage: Storage | undefined = globalThis.localStorage): { state: TroubleshootingState; health: StorageHealth } {
  try {
    if (!storage) throw new Error('no storage');
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      health = 'ok';
      return { state: (memory = { ...empty(), history: previousHistory(storage) }), health };
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValid(parsed)) {
      health = 'ok';
      return { state: (memory = parsed), health };
    }
    health = 'reset-corrupt';
  } catch (e) {
    health = e instanceof SyntaxError ? 'reset-corrupt' : 'unavailable';
  }
  return { state: memory, health };
}

export function saveState(state: TroubleshootingState, storage: Storage | undefined = globalThis.localStorage): StorageHealth {
  memory = state;
  try {
    if (!storage) throw new Error('no storage');
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (health === 'unavailable') health = 'ok';
  } catch {
    health = 'unavailable';
  }
  return health;
}

export const HISTORY_LIMIT = 50;
