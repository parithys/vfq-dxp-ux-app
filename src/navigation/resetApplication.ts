import { appPath } from '../lib/basePath';
import { scheduleReset } from '../stores/pendingReset';

/**
 * Returns the application to its starting state without signing the agent out. It asks the next page load to wipe everything the app keeps in this browser (session storage: the open
 * journeys, the query search, the interaction in progress, session records, navigation state; local storage: troubleshooting drafts and history, view choices, seen-update markers) while
 * keeping the signed-in session, and loads the landing screen afresh - which also drops all in-memory state (the store, the mock-data engine's cache, open journeys and forms). The mock
 * data itself lives in public/mock-data and the configuration in public/config, so neither is touched. See stores/pendingReset.ts for why the wipe happens on the next load.
 */
export function resetApplication(): void {
  scheduleReset();
  window.location.replace(appPath('/'));
}
