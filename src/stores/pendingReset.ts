// A reset the next page load carries out. Clearing storage on the page being left is not enough: that page keeps running until the browser has navigated, and its stores write their state
// back in that gap (an open guide re-saves its draft, the query search re-saves its snapshot). So the reset leaves a marker and the page that loads next wipes storage before anything reads it.
const MARKER = 'vfq-reset-pending';

/** The signed-in session: who is signed in and the role they are working as. A reset keeps these, so the agent stays logged in under the same authenticated session. */
const KEPT_KEYS = ['vfq-auth-store', 'vfq-persona-store'];

const safe = <T,>(f: () => T): T | undefined => {
  try {
    return f();
  } catch {
    return undefined; // storage blocked: nothing was kept there
  }
};

/** Asks the next page load to start the application over, keeping the signed-in session. */
export function scheduleReset(): void {
  const kept: Record<string, { area: 'local' | 'session'; value: string }> = {};
  for (const [area, storage] of [['local', safe(() => localStorage)], ['session', safe(() => sessionStorage)]] as const) {
    if (!storage) continue;
    for (const key of KEPT_KEYS) {
      const value = safe(() => storage.getItem(key));
      if (typeof value === 'string') kept[`${area}:${key}`] = { area, value };
    }
  }
  safe(() => sessionStorage.setItem(MARKER, JSON.stringify(kept)));
}

/** Runs at start-up, before any store reads storage: carries out a scheduled reset. */
export function applyPendingReset(): void {
  const raw = safe(() => sessionStorage.getItem(MARKER));
  if (!raw) return;
  let kept: Record<string, { area: 'local' | 'session'; value: string }> = {};
  try {
    kept = JSON.parse(raw);
  } catch {
    /* an unreadable marker keeps nothing: the agent signs in again */
  }
  safe(() => sessionStorage.clear());
  safe(() => localStorage.clear());
  for (const [composite, { area, value }] of Object.entries(kept)) {
    const key = composite.slice(composite.indexOf(':') + 1);
    safe(() => (area === 'local' ? localStorage : sessionStorage).setItem(key, value));
  }
}
