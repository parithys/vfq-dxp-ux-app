// `next/navigation` for the standalone file: the same hooks the application's router layer (src/lib/routerHooks.ts) is built on, answered from the hash route.
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import { goTo, notifyRoute, routeKey, subscribeRoute } from './location';

const here = () => (window as unknown as { __vfqLocation: { pathname: string; search: string } }).__vfqLocation;

export const ParamsContext = createContext<Record<string, string | string[]>>({});

export function usePathname(): string {
  useSyncExternalStore(subscribeRoute, routeKey, () => '');
  return here().pathname;
}

export function useSearchParams(): URLSearchParams {
  useSyncExternalStore(subscribeRoute, routeKey, () => '');
  const search = here().search;
  return useMemo(() => new URLSearchParams(search), [search]);
}

export function useParams<T = Record<string, string | string[]>>(): T {
  return useContext(ParamsContext) as T;
}

export function useRouter() {
  const push = useCallback((url: string) => goTo(url), []);
  const replace = useCallback((url: string) => goTo(url, true), []);
  return useMemo(() => ({ push, replace, back: () => window.history.back(), forward: () => window.history.forward(), refresh: () => notifyRoute(), prefetch: () => undefined }), [push, replace]);
}
