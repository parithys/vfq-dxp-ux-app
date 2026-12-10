// The pages whose address carries an id or a name (/customer/CUST-1001, /tasks/TSK-1, /mobile/plans-numbers ...) are rendered on request by the Next server. A STATIC EXPORT (the
// Android app, `npm run build:apk`) has no server, so each such page is written out ahead of time for the values the app can navigate to: the ids in the demo data and the
// names in the route and journey catalogues. Outside the export these functions return nothing and the pages behave exactly as before.
import fs from 'node:fs';
import path from 'node:path';

export const EXPORTING = process.env.APK_EXPORT === '1';

const rows = (file: string): Record<string, unknown>[] => {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', file), 'utf8')) as unknown;
    return Array.isArray(data) ? (data as Record<string, unknown>[]) : [];
  } catch {
    return [];
  }
};
const values = (file: string, key: string): string[] => [...new Set(rows(file).map((r) => r[key]).filter((v): v is string => typeof v === 'string' && v.length > 0))];

/** [{ customerId }, ...] for every customer in the demo data. */
export const customerParams = () => (EXPORTING ? values('mock-data/customers.json', 'customerId').map((customerId) => ({ customerId })) : []);
export const billingProfileParams = () => (EXPORTING ? values('mock-data/billing-profiles.json', 'billingProfileId').map((billingProfileId) => ({ billingProfileId })) : []);
export const taskParams = () => (EXPORTING ? values('mock-data/tasks.json', 'taskId').map((taskId) => ({ taskId })) : []);

// An address that has a page file of its own is served by that page, not by the catch-all, so it is not listed for the catch-all.
const hasOwnPage = (...segments: string[]) => fs.existsSync(path.join(process.cwd(), 'app', ...segments, 'page.tsx'));

const routePaths = () => values('config/routes.json', 'path').map((p) => p.split('/').filter(Boolean));
/** [{ moduleSlug }, ...]: the first segment of every catalogued screen address. */
export const moduleParams = () => (EXPORTING ? [...new Set(routePaths().map((s) => s[0]).filter((m) => Boolean(m) && !hasOwnPage(m)))].map((moduleSlug) => ({ moduleSlug })) : []);
/** [{ moduleSlug, screenSlug }, ...]: every catalogued screen address. */
export const screenParams = () => (EXPORTING ? routePaths().filter((s) => s.length >= 2 && !hasOwnPage(s[0], s[1])).map((s) => ({ moduleSlug: s[0], screenSlug: s[1] })) : []);

/**
 * [{ category }, ...] for a product line's journey categories (mobile, fibre-home), read from the text of the journey catalogue. The catalogue itself cannot be imported here: it
 * takes its icons from the design-system library, which is for the browser and does not load in the build step that lists the pages. (tests/apkExport.test.mjs checks this
 * reading against the real catalogue.)
 */
export function categoryParams(lineKey: 'mobile' | 'fibre-home') {
  if (!EXPORTING) return [];
  const source = fs.readFileSync(path.join(process.cwd(), 'src/navigation/journeyCatalogue.ts'), 'utf8');
  return categoryKeysOf(source, lineKey).map((category) => ({ category }));
}

/** The category keys of one product line in the catalogue's source: a line's own key sits at 4 spaces, its categories' keys at 8. */
export function categoryKeysOf(source: string, lineKey: string): string[] {
  const keys: string[] = [];
  let line = '';
  for (const text of source.split('\n')) {
    const lineStart = /^ {4}key: '([\w-]+)',$/.exec(text);
    if (lineStart) line = lineStart[1];
    const category = /^ {8}key: '([\w-]+)',$/.exec(text);
    if (category && line === lineKey) keys.push(category[1]);
  }
  return keys;
}
