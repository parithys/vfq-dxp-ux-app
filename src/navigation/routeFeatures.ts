import { reachableCategories } from './journeyCatalogue';
import { canPerformFeature, canUseFeature, permissionLevelFor } from '../engines/personaEngine';

// The grant each workspace route requires (the `RequireFeature` in next/routes.tsx). A shortcut that leads to one - a dashboard quick action - is offered only to a role that holds it, so
// nothing on a page opens "No Access".
const PATH_FEATURES: readonly (readonly [prefix: string, featureKey: string])[] = [
  ['/start-connection', 'postpaid.new-postpaid-wizard'],
  ['/sales', 'workspace.sales-launcher'],
  ['/support', 'workspace.support-launcher'],
  ['/orders', 'workspace.orders-launcher'],
  ['/order-approvals', 'orders.approval-queue'],
  ['/leads', 'leads.list-views'],
  ['/tasks', 'workspace.task-list'],
  ['/customer-search', 'workspace.customer-search'],
];

/** Whether `slug` names one of the line's categories (rather than a journey route under it, which carries its own grant). */
function isCategorySlug(lineKey: string, slug: string): boolean {
  return reachableCategories(lineKey as 'mobile' | 'fibre-home', () => true).some((c) => c.key === slug);
}

/** Whether the role may open this path: the grant its route needs, when it has one (a path with none is open). */
export function pathAllowedFor(personaId: string, path: string): boolean {
  // A product line's pages (/mobile, /fibre-home and their categories) are open to a role that reaches the line (or that category) through a journey grant it holds - the rule the rail and the page use.
  const line = /^\/(mobile|fibre-home)(?:\/([\w-]+))?/.exec(path);
  if (line) {
    const reachable = reachableCategories(line[1] as 'mobile' | 'fibre-home', (featureKey) => canUseFeature(personaId, featureKey));
    return line[2] && reachable.some((c) => c.key === line[2]) ? true : reachable.length > 0 && (!line[2] || !isCategorySlug(line[1], line[2]));
  }
  const hit = PATH_FEATURES.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`));
  return !hit || canUseFeature(personaId, hit[1]);
}

/** Whether the role may open the screen with this id (any grant to it). */
export const screenAllowedFor = (personaId: string, screenId: string): boolean => permissionLevelFor(personaId, screenId) !== null;

// The records a dashboard card or tile counts, and the grant that lets a role see them. A figure for something the role may not open is not shown.
const KIND_FEATURES: Readonly<Record<string, string>> = {
  'trouble-tickets': 'tickets.dashboard',
  leads: 'leads.list-views',
  'sim-swap-orders': 'numbers.sim-swap-queue',
  customers: 'workspace.customer-search',
};

/** Whether the role may see a metric over this kind of record (a kind with no mapped grant is open). */
export const kindAllowedFor = (personaId: string, kind: string | undefined): boolean => !kind || !KIND_FEATURES[kind] || canUseFeature(personaId, KIND_FEATURES[kind]);

/** Whether the role holds `featureKey` at `minLevel` or above (a shortcut that creates something needs Create, not just a view). */
export const featureAllowedAt = (personaId: string, featureKey: string, minLevel: Parameters<typeof canPerformFeature>[2]): boolean => canPerformFeature(personaId, featureKey, minLevel);
