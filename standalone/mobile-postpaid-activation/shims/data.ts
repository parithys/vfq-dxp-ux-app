// The application's data files, inlined: public/config and public/mock-data as text, public/brand and public/news as data URIs. `installFetch` answers the application's fetches for them from memory, so the
// file needs no server and makes no request.
const json = import.meta.glob('../../../public/{config,mock-data,news}/**/*.json', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;
const images = import.meta.glob('../../../public/{brand,news}/*.{svg,jpg,webp}', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;

const jsonBy: Record<string, string> = {};
for (const [file, text] of Object.entries(json)) jsonBy[file.replace(/^.*\/public\//, '/')] = text;
const imageBy: Record<string, string> = {};
for (const [file, url] of Object.entries(images)) imageBy[file.replace(/^.*\/public\//, '/')] = url;

/** The inlined image for a /brand or /news path, if there is one. */
export const assetUrl = (path: string): string | undefined => imageBy[`/${path.replace(/^\/+/, '')}`];

function bodyFor(pathname: string): string | undefined {
  const text = jsonBy[pathname];
  if (text === undefined) return undefined;
  // The news items name their banner images by path: they become the packaged data URIs.
  if (pathname === '/news/news.json') {
    const data = JSON.parse(text) as { items?: { image?: string }[] };
    for (const item of data.items ?? []) if (item.image && imageBy[item.image]) item.image = imageBy[item.image];
    return JSON.stringify(data);
  }
  return text;
}

export function installFetch() {
  const native = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const pathname = /\/(config|mock-data|news)\/[^?#]*$/.exec(raw.split('?')[0])?.[0];
    const body = pathname ? bodyFor(pathname) : undefined;
    if (body !== undefined) return Promise.resolve(new Response(body, { status: 200, headers: { 'Content-Type': 'application/json' } }));
    // A data file the application asks for that does not exist answers 404, as the server does (the CAF content falls back to its built-in English for a language with no file).
    if (/\/(config|mock-data|news)\//.test(raw)) return Promise.resolve(new Response('Not found', { status: 404 }));
    // Nothing else is reachable from a standalone file: it fails the way an offline request does.
    if (/^https?:|^\/api\//.test(raw)) return Promise.reject(new TypeError('Failed to fetch (offline standalone file)'));
    return native(input, init);
  };
}
