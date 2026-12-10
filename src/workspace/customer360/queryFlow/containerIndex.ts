import { useEffect, useState } from 'react';
import { loadConfigFile } from '../../../engines/configEngine';
import { isSearchable, matchRanges, queryKeywords } from './queryFlowModel';

// The in-page search index: the TITLES of Customer 360's containers (cards / sections), nothing else. It is a
// configuration - container id, title and the tab it sits on - not a scan of rendered text, so field labels, values,
// table contents and badges are never searchable, and a tab that is not on screen is still found. A container
// added to a tab appears here by adding one line; its id must match the `id` Panel derives from its title (see
// containerId in C360Kit) or is given to it explicitly.

export interface ContainerEntry {
  id: string;
  title: string;
  tab: string;
}

export const TAB_LABELS: Record<string, string> = {
  overview: 'Overview',
  'account-info': 'Account Information',
  'products-services': 'Products & Services',
  billing: 'Billing & Payments',
  'offers-leads': 'Offers & Leads',
  'contact-identity': 'Contact & Identity',
  orders: 'Orders',
  'tickets-support': 'Tickets & Support',
  activities: 'Activities',
  'alerts-risks': 'Alerts & Risks',
  'address-service': 'Address & Service',
  documents: 'Documents',
};

const c = (tab: string, titles: string[]): ContainerEntry[] => titles.map((title) => ({ id: containerId(title), title, tab }));

/** Stable id for a container from its title; a trailing count "(3)" is not part of it. */
export function containerId(title: string): string {
  return 'c360-' + title.replace(/\s*\(.*\)\s*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const CONTAINERS: ContainerEntry[] = [
  ...c('account-info', ['Account Details', 'Billing Contact', 'Connections by Service Type', 'Account Hierarchy', 'Pending Work & Actions', 'Financial Summary', 'Contact Hierarchy', 'Recent Milestones or Interactions']),
  ...c('products-services', ['All Services', 'Plan & Usage', 'Service Details', 'Add-ons', 'Device & App']),
  ...c('billing', ['Billing Profile(s)', 'Dunning & Barring', 'Bill Settings', 'Payment Methods']),
  ...c('offers-leads', ['Next Best Offer', 'All Offers', 'Active Leads', 'Your Eligibility', 'Lead History']),
  ...c('contact-identity', ['Identity Information', 'Contact Information', 'Contact Role & Relationship', 'Contact Hierarchy', 'Addresses', 'Additional Information']),
  ...c('orders', ['Order Details']),
  ...c('tickets-support', ['Recent Ticket Activity', 'Related Information', 'Ticket Details']),
  ...c('activities', ['Activity Details']),
  ...c('alerts-risks', ['Risk & Eligibility Indicators', 'Notifications / Notes']),
  ...c('address-service', ['Customer Address', 'Map View', 'Service Availability', 'Installation / Service Information', 'Other Addresses']),
];

/** Containers whose title contains every keyword (matched from the start of a word), on tabs the role has. */
export function searchContainers(term: string, hasTab: (tab: string) => boolean): ContainerEntry[] {
  const keywords = queryKeywords(term);
  if (!isSearchable(term)) return [];
  return CONTAINERS.filter((e) => hasTab(e.tab) && matchRanges(e.title, keywords));
}

/**
 * Brings a container into view once its tab has rendered: scrolls to it, opens it if it is collapsed, and flashes the
 * design system's focus ring on it for two seconds.
 */
export function revealContainer(id: string): void {
  let tries = 0;
  const attempt = () => {
    const el = document.querySelector<HTMLElement>(`[data-container-id="${id}"]`);
    if (!el) {
      if (++tries < 20) window.setTimeout(attempt, 50);
      return;
    }
    el.querySelector<HTMLElement>('button[aria-expanded="false"]')?.click();
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const prev = el.style.boxShadow;
    el.style.boxShadow = 'var(--focus-ring)';
    window.setTimeout(() => (el.style.boxShadow = prev), 2000);
  };
  attempt();
}

// ---- Pages, sections and fields, each with where it is -------------------------------------------------------------------------------------------------

/** One field label on a Customer 360 page, under the card it sits in (public/config/c360-field-index.json, generated from the section sources). */
export interface FieldEntry {
  tab: string;
  section: string | null;
  sectionId: string | null;
  field: string;
}

let fieldIndex: Promise<FieldEntry[]> | undefined;
/** The generated field index, loaded once; empty when it cannot be read (the page and section search still work). */
export function useFieldIndex(): FieldEntry[] {
  const [entries, setEntries] = useState<FieldEntry[]>([]);
  useEffect(() => {
    fieldIndex ??= loadConfigFile<{ entries: FieldEntry[] }>('c360-field-index.json').then((d) => d.entries).catch(() => []);
    let cancelled = false;
    void fieldIndex.then((e) => !cancelled && setEntries(e));
    return () => {
      cancelled = true;
    };
  }, []);
  return entries;
}

export type HitLevel = 'page' | 'section' | 'field';

export interface HierarchyHit {
  level: HitLevel;
  tab: string;
  /** The whole route to the match, page first: ["Alerts & Risks", "Risk & Eligibility Indicators", "Credit Score"]. */
  path: string[];
  /** The card to open and scroll to (a section or a field inside one). */
  sectionId?: string;
  /** The label to find and highlight on the page (a field). */
  field?: string;
}

const LEVEL_ORDER: Record<HitLevel, number> = { page: 0, section: 1, field: 2 };

/**
 * Every page, section and field whose own name has every keyword (matched from the start of a word), on pages the role has, each with its full path.
 * Pages come first, then sections, then fields; within each, a name equal to what was typed comes first.
 */
export function searchHierarchy(term: string, hasTab: (tab: string) => boolean, fields: readonly FieldEntry[]): HierarchyHit[] {
  const keywords = queryKeywords(term);
  if (!isSearchable(term)) return [];
  const typed = term.trim().toLowerCase();
  const matches = (name: string) => matchRanges(name, keywords);
  const hits: HierarchyHit[] = [];
  const seen = new Set<string>();
  const add = (hit: HierarchyHit) => {
    const key = `${hit.level}|${hit.path.join('>')}`;
    if (seen.has(key)) return;
    seen.add(key);
    hits.push(hit);
  };
  for (const [tab, label] of Object.entries(TAB_LABELS)) if (hasTab(tab) && matches(label)) add({ level: 'page', tab, path: [label] });
  const sections = new Map<string, { tab: string; title: string; id: string }>();
  for (const e of CONTAINERS) sections.set(`${e.tab}|${e.id}`, { tab: e.tab, title: e.title, id: e.id });
  for (const f of fields) if (f.section && f.sectionId) sections.set(`${f.tab}|${f.sectionId}`, { tab: f.tab, title: f.section, id: f.sectionId });
  for (const s of sections.values()) if (hasTab(s.tab) && matches(s.title)) add({ level: 'section', tab: s.tab, path: [TAB_LABELS[s.tab] ?? s.tab, s.title], sectionId: s.id });
  for (const f of fields) {
    if (!hasTab(f.tab) || !matches(f.field)) continue;
    add({ level: 'field', tab: f.tab, path: [TAB_LABELS[f.tab] ?? f.tab, ...(f.section ? [f.section] : []), f.field], sectionId: f.sectionId ?? undefined, field: f.field });
  }
  // Best match first (pages, sections, fields; a name equal to what was typed ahead of the rest), then results that share a page sit together, and within a page the
  // ones that share a section: the page itself, then each section followed by its own fields, then fields with no section. The groups keep the order of their best result.
  const ranked = hits
    .map((h, order) => ({ h, order }))
    .sort((a, b) => LEVEL_ORDER[a.h.level] - LEVEL_ORDER[b.h.level] || Number(b.h.path[b.h.path.length - 1].toLowerCase() === typed) - Number(a.h.path[a.h.path.length - 1].toLowerCase() === typed) || a.order - b.order)
    .map((x) => x.h);
  const tabs = [...new Set(ranked.map((h) => h.tab))];
  const out: HierarchyHit[] = [];
  for (const tab of tabs) {
    const inTab = ranked.filter((h) => h.tab === tab);
    out.push(...inTab.filter((h) => h.level === 'page'));
    const sectionIds = [...new Set(inTab.filter((h) => h.level !== 'page' && h.sectionId).map((h) => h.sectionId))];
    for (const id of sectionIds) out.push(...inTab.filter((h) => h.level === 'section' && h.sectionId === id), ...inTab.filter((h) => h.level === 'field' && h.sectionId === id));
    out.push(...inTab.filter((h) => h.level === 'field' && !h.sectionId));
  }
  return out;
}

/** Scrolls to the field labelled `label` on the page now showing (inside the card `sectionId` when it has one) and marks it for a moment; a card that is collapsed is opened. */
export function revealField(label: string, sectionId?: string): void {
  let tries = 0;
  const wanted = label.trim().toLowerCase();
  const attempt = () => {
    const root = sectionId ? document.querySelector<HTMLElement>(`[data-container-id="${sectionId}"]`) : document.querySelector<HTMLElement>('main');
    const found = root ? [...root.querySelectorAll<HTMLElement>('*')].find((e) => e.children.length === 0 && e.textContent?.trim().toLowerCase() === wanted) : undefined;
    if (!found) {
      if (++tries < 20) window.setTimeout(attempt, 50);
      else if (root && sectionId) revealContainer(sectionId); // the field itself is not on screen (a closed row, a drawer): at least the card
      return;
    }
    root?.querySelector<HTMLElement>('button[aria-expanded="false"]')?.click();
    // The row the label sits in (its label and its value), not just the label.
    const row = found.parentElement && (found.parentElement.textContent ?? '').length < 240 ? found.parentElement : found;
    row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const prev = { shadow: row.style.boxShadow, bg: row.style.backgroundColor };
    row.style.boxShadow = 'var(--focus-ring)';
    row.style.backgroundColor = 'var(--field-card-hover-bg)';
    window.setTimeout(() => {
      row.style.boxShadow = prev.shadow;
      row.style.backgroundColor = prev.bg;
    }, 2500);
  };
  attempt();
}
