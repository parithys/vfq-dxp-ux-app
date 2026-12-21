import { useSyncExternalStore } from 'react';

// Whether the Universal Search drawer is open: one flag shared by the breadcrumb button, the Cmd / Ctrl + / shortcut and the drawer itself (mounted once, by the shell).
let isOpen = false;
const listeners = new Set<() => void>();
const set = (next: boolean) => {
  if (isOpen === next) return;
  isOpen = next;
  listeners.forEach((l) => l());
};

export const openUniversalSearch = () => set(true);
export const closeUniversalSearch = () => set(false);
export const useUniversalSearchOpen = (): boolean =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => isOpen,
    () => false,
  );
