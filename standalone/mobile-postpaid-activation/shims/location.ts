// The standalone file runs from file://, where the address bar has no route path: the route lives in the hash (#/start-connection?x=1). The application reads `window.location.pathname / search` for
// routing; the build rewrites those reads to `window.__vfqLocation`, which answers from the hash. Everything else (reload, hash anchors) is the real location's.
const real = window.location;
const route = () => {
  const h = real.hash.replace(/^#/, '');
  const q = h.indexOf('?');
  const path = (q < 0 ? h : h.slice(0, q)) || '/';
  return { pathname: path.startsWith('/') ? path : `/${path}`, search: q < 0 ? '' : h.slice(q) };
};
/** This file's address without the route: where every in-app link (`#/path`) is anchored. */
export const FILE_BASE = real.href.split('#')[0];

const listeners = new Set<() => void>();
export const subscribeRoute = (l: () => void) => {
  listeners.add(l);
  window.addEventListener('hashchange', l);
  return () => {
    listeners.delete(l);
    window.removeEventListener('hashchange', l);
  };
};
export const notifyRoute = () => listeners.forEach((l) => l());
export const routeKey = () => real.hash;

const toHash = (url: string) => (url.startsWith(FILE_BASE) ? url.slice(FILE_BASE.length) : url.startsWith('#') ? url : `#${url.startsWith('/') ? url : `/${url}`}`);

/** Go to a route; `replace` rewrites the current history entry. */
export function goTo(url: string, replace = false) {
  const hash = toHash(url);
  if (hash === real.hash) return;
  if (replace) real.replace(`${FILE_BASE}${hash}`);
  else real.hash = hash;
  notifyRoute();
}

const virtual = {
  get pathname() { return route().pathname; },
  get search() { return route().search; },
  get hash() { return ''; },
  get origin() { return 'http://localhost'; },
  get href() { return `${FILE_BASE}#${route().pathname}${route().search}`; },
  set href(v: string) { goTo(v); },
  reload: () => real.reload(),
  assign: (url: string) => goTo(url),
  // Signing out replaces the address with the home route and reloads, so the next sign-in starts from the code's defaults (the same as the application).
  replace: (url: string) => {
    const hash = toHash(url);
    real.replace(`${FILE_BASE}${hash}`);
    real.reload();
  },
};
(window as unknown as { __vfqLocation: typeof virtual }).__vfqLocation = virtual;
// The History API cannot change a file:// path (only the hash): the application's one use (the sign-in landing on '/') is a hash route here.
const nativeReplaceState = window.history.replaceState.bind(window.history);
window.history.replaceState = (data: unknown, unused: string, url?: string | URL | null) => nativeReplaceState(data, unused, url == null ? url : `${FILE_BASE}${toHash(String(url))}`);
