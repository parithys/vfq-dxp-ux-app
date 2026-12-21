import { canUseFeature } from '../engines/personaEngine';
import { useAppSelector } from '../stores/hooks';
import { openUniversalSearch } from './universalSearchState';

/**
 * Opening Universal Search = opening the Customer Search drawer over the current page, for roles that may use Customer Search. The agent searches, sees a customer's key details and
 * only leaves the page if they choose to open Customer 360 from the drawer.
 */
export function useUniversalSearch() {
  const activePersonaId = useAppSelector((s) => s.persona.activePersonaId);
  const allowed = canUseFeature(activePersonaId, 'workspace.customer-search');
  return { allowed, open: openUniversalSearch };
}
