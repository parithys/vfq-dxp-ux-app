import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';

/**
 * A button bar fixed to the bottom of the page, outside the card that owns the actions: it is drawn on the document body and takes the left edge and width of the page's main
 * content, so it sits over the content area (not the navigation) and does not move as the page scrolls.
 */
export function PageFloatingBar({ children }: { children: ReactNode }) {
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  useEffect(() => {
    const measure = () => {
      const main = document.getElementById('main-content');
      if (!main) return setBox(null);
      const r = main.getBoundingClientRect();
      setBox({ left: r.left, width: r.width });
    };
    measure();
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    const main = document.getElementById('main-content');
    if (main && observer) observer.observe(main);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, []);
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="page-floating-bar actions-end" style={box ? { left: box.left, width: box.width } : { left: 0, right: 0 }}>
      {children}
    </div>,
    document.body,
  );
}
