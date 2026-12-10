// The application's frame and the hash-route page host, shared by every standalone journey file.
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../src/index.css';
import { AppFrame } from '../../../src/next/AppFrame';
import { usePathname, ParamsContext } from './next-navigation';
import { goTo } from './location';
import { REDIRECTS, ROUTES, NOT_FOUND } from 'virtual:routes';
type Seg = { v: string; dynamic: boolean };
const compile = (path: string): Seg[] => path.split('/').filter(Boolean).map((s) => (/^\[.+\]$/.test(s) ? { v: s.slice(1, -1), dynamic: true } : { v: s, dynamic: false }));
const table = ROUTES.map((r) => ({ ...r, segs: compile(r.path) }));

function match(pathname: string) {
  const parts = pathname.split('/').filter(Boolean);
  let best: { Component: () => JSX.Element; params: Record<string, string>; score: number } | undefined;
  for (const r of table) {
    if (r.segs.length !== parts.length) continue;
    const params: Record<string, string> = {};
    let score = 0;
    const ok = r.segs.every((s, i) => {
      if (s.dynamic) {
        params[s.v] = decodeURIComponent(parts[i]);
        return true;
      }
      score += 1;
      return s.v === parts[i];
    });
    if (ok && (!best || score > best.score)) best = { Component: r.Component, params, score };
  }
  return best;
}

// next.config.mjs redirects, as the application declares them (`:name` is a path parameter).
function redirectOf(pathname: string): string | undefined {
  for (const r of REDIRECTS) {
    const names: string[] = [];
    const rx = new RegExp(`^${r.source.replace(/:(\w+)/g, (_m, n) => (names.push(n), '([^/]+)'))}$`);
    const m = rx.exec(pathname);
    if (m) return r.destination.replace(/:(\w+)/g, (_x, n) => m[names.indexOf(n) + 1]);
  }
  return undefined;
}

function RouteView() {
  const pathname = usePathname().replace(/(.)\/$/, '$1');
  const to = redirectOf(pathname);
  useEffect(() => {
    if (to) goTo(to, true);
  }, [to]);
  if (to) return null;
  const m = match(pathname);
  const Page = m?.Component ?? NOT_FOUND;
  return (
    <ParamsContext.Provider value={m?.params ?? {}}>
      <Page key={pathname} />
    </ParamsContext.Provider>
  );
}

/** Mounts the application's own frame around the page the hash route names. */
export function mount() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <AppFrame>
        <RouteView />
      </AppFrame>
    </StrictMode>,
  );
}
