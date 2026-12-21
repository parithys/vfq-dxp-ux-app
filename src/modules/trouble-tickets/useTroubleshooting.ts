import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadConfigFile } from '../../engines/configEngine';
import { getCustomer360, type Customer360Data } from '../../engines/customer360Engine';
import { isClosedTicket } from '../../lib/statusTone';
import { useCustomerAccountLines, type AccountLine } from '../trouble-ticketing-complaints/screens/useCustomerMobileNumbers';
import type { ActionOwners } from './troubleshootingEngine';
import { HISTORY_LIMIT, draftKey, loadState, saveState, type StorageHealth, type TroubleshootingState } from './troubleshootingStore';
import type { JourneyDraft, JourneyHistoryEntry, TroubleshootingCatalogue } from './troubleshootingTypes';

let catalogueLoad: Promise<TroubleshootingCatalogue | undefined> | undefined;

/** The generated guide catalogue (public/config/troubleshooting-catalogue.json), loaded once per session. */
export function useTroubleshootingCatalogue(): { catalogue: TroubleshootingCatalogue | undefined; failed: boolean; retry: () => void } {
  const [state, setState] = useState<{ catalogue?: TroubleshootingCatalogue; failed: boolean }>({ failed: false });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    catalogueLoad ??= loadConfigFile<TroubleshootingCatalogue>('troubleshooting-catalogue.json').catch(() => {
      catalogueLoad = undefined;
      return undefined;
    });
    let cancelled = false;
    void catalogueLoad.then((catalogue) => !cancelled && setState({ catalogue, failed: !catalogue }));
    return () => {
      cancelled = true;
    };
  }, [attempt]);
  return { ...state, catalogue: state.catalogue, retry: () => setAttempt((n) => n + 1) };
}

let ownersLoad: Promise<ActionOwners | undefined> | undefined;

/** Who performs each guided action (public/config/troubleshooting-action-owners.json), loaded once; undefined until it arrives or if it cannot be read. */
export function useActionOwners(): ActionOwners | undefined {
  const [owners, setOwners] = useState<ActionOwners | undefined>();
  useEffect(() => {
    ownersLoad ??= loadConfigFile<{ owners?: ActionOwners }>('troubleshooting-action-owners.json').then((f) => f.owners, () => undefined);
    let cancelled = false;
    void ownersLoad.then((o) => !cancelled && setOwners(o));
    return () => {
      cancelled = true;
    };
  }, []);
  return owners;
}

let networkCategoriesLoad: Promise<string[] | undefined> | undefined;

/** The Query Categories whose Customer Snapshot shows Network Details (public/config/snapshot-network-categories.json), loaded once; undefined until it arrives or if it cannot be read. */
export function useNetworkCategories(): string[] | undefined {
  const [categories, setCategories] = useState<string[] | undefined>();
  useEffect(() => {
    networkCategoriesLoad ??= loadConfigFile<{ categories?: string[] }>('snapshot-network-categories.json').then((f) => f.categories, () => undefined);
    let cancelled = false;
    void networkCategoriesLoad.then((c) => !cancelled && setCategories(c));
    return () => {
      cancelled = true;
    };
  }, []);
  return categories;
}

let promptsLoad: Promise<Record<string, string> | undefined> | undefined;

/** How the agent asks the customer, by the question's or action's text (public/config/troubleshooting-ask-prompts.json: the reviewed prompts, over the drafts still awaiting review), loaded once; undefined until it arrives or if it cannot be read. */
export function useAskPrompts(): Record<string, string> | undefined {
  const [prompts, setPrompts] = useState<Record<string, string> | undefined>();
  useEffect(() => {
    promptsLoad ??= loadConfigFile<{ prompts?: Record<string, string>; drafts?: Record<string, string> }>('troubleshooting-ask-prompts.json').then((f) => ({ ...f.drafts, ...f.prompts }), () => undefined);
    let cancelled = false;
    void promptsLoad.then((p) => !cancelled && setPrompts(p));
    return () => {
      cancelled = true;
    };
  }, []);
  return prompts;
}

/** Drafts and finished guides, read from browser storage once and written back on every change. */
export function useTroubleshootingState() {
  const [{ state, health }, setStore] = useState<{ state: TroubleshootingState; health: StorageHealth }>(() => loadState());
  const commit = useCallback((next: (s: TroubleshootingState) => TroubleshootingState) => {
    setStore((prev) => {
      const state = next(prev.state);
      return { state, health: saveState(state) === 'unavailable' ? 'unavailable' : prev.health };
    });
  }, []);
  const putDraft = useCallback((draft: JourneyDraft) => commit((s) => ({ ...s, drafts: { ...s.drafts, [draftKey(draft.customerId, draft.recordId)]: draft } })), [commit]);
  const dropDraft = useCallback(
    (customerId: string, recordId: string) =>
      commit((s) => {
        const drafts = { ...s.drafts };
        delete drafts[draftKey(customerId, recordId)];
        return { ...s, drafts };
      }),
    [commit],
  );
  const finish = useCallback(
    (entry: JourneyHistoryEntry) =>
      commit((s) => {
        const drafts = { ...s.drafts };
        delete drafts[draftKey(entry.customerId, entry.recordId)];
        return { ...s, drafts, history: [entry, ...s.history].slice(0, HISTORY_LIMIT) };
      }),
    [commit],
  );
  return { state, health, putDraft, dropDraft, finish };
}

export interface CustomerContext {
  data: Customer360Data | undefined;
  loading: boolean;
  /** Every line on the customer's account in service (mobile and fibre / fixed): what the guide's Service Selection offers. */
  lines: AccountLine[];
  msisdns: string[];
  /** The account number to prefill: only when the customer has exactly one account (which line belongs to which is not assumed). */
  accountNumber?: string;
  openTickets: number;
}

/** The customer the journey is for, read the way Customer 360 reads it. */
export function useCustomerContext(customerId: string | undefined): CustomerContext {
  const [data, setData] = useState<{ id?: string; value?: Customer360Data }>({});
  useEffect(() => {
    if (!customerId) return;
    let cancelled = false;
    void getCustomer360(customerId).then((value) => !cancelled && setData({ id: customerId, value }));
    return () => {
      cancelled = true;
    };
  }, [customerId]);
  const lines = useCustomerAccountLines(customerId ?? '');
  const msisdns = useMemo(() => lines.map((l) => l.identifier), [lines]);
  const value = data.id === customerId ? data.value : undefined;
  return useMemo(
    () => ({
      data: value,
      loading: !!customerId && data.id !== customerId,
      lines,
      msisdns,
      accountNumber: value?.accounts.length === 1 ? value.accounts[0].accountId : undefined,
      openTickets: value ? value.tickets.filter((t) => !isClosedTicket(String(t.status ?? ''))).length : 0,
    }),
    [value, customerId, data.id, lines, msisdns],
  );
}
