import { useEffect, useState } from 'react';

const PREFIX = 'vfq-guide-view:';

/** What was kept under a key; `initial` when nothing was, or it cannot be read. */
export function readKept<T>(key: string, initial: T, storage: Storage | undefined = globalThis.sessionStorage): T {
  try {
    const raw = storage?.getItem(PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : initial;
  } catch {
    return initial;
  }
}

export function keep(key: string, value: unknown, storage: Storage | undefined = globalThis.sessionStorage): void {
  try {
    if (value === undefined) storage?.removeItem(PREFIX + key);
    else storage?.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage blocked: the value simply does not outlive the view */
  }
}

/**
 * State of a guide that is still there when the agent pauses or leaves the view and comes back (CRE-01.10). The key names the guide's interaction, so another guide - or the same one started
 * again - begins afresh. Kept for the browser session; signing out clears it with every other `vfq-` key. With no key the state is the view's own. The key must not change while mounted.
 */
export function useKeptState<T>(key: string | undefined, initial: T) {
  const [value, setValue] = useState<T>(() => (key ? readKept(key, initial) : initial));
  useEffect(() => {
    if (key) keep(key, value);
  }, [key, value]);
  return [value, setValue] as const;
}
