import { useEffect, useRef, useState } from 'react';
import { Button, CHEVRON_DOWN, DOWNLOAD, Icon } from '@vfq-it-stack/dxp-ui';

/**
 * Export button with a CSV / PDF menu hung directly under it. It closes on an outside click, on Escape, and once an option is chosen.
 * (Like the profile menu in the header, it is the app's own small menu: the design system's Dropdown Menu is not used here.)
 */
export function TicketExportMenu({ disabled, selectedCount = 0, onCsv, onPdf }: { disabled?: boolean; /** How many tickets are ticked in the table: the button then reads "Export (n)" and exports just those. */ selectedCount?: number; onCsv: () => void; onPdf: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const choose = (run: () => void) => {
    setOpen(false);
    run();
  };

  return (
    <div ref={box} className="relative">
      <Button variant="secondary" disabled={disabled} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {selectedCount > 0 ? `Export (${selectedCount})` : 'Export'}
        <Icon path={DOWNLOAD} className="icon-sm" />
        <Icon path={CHEVRON_DOWN} className={`icon-xs transition-transform ${open ? 'rotate-180' : ''}`} />
      </Button>
      {open && (
        <div role="menu" aria-label="Export format" className="card menu-popover w-40 overflow-hidden right-0">
          <button type="button" role="menuitem" className="menu-item" onClick={() => choose(onCsv)}>CSV</button>
          <button type="button" role="menuitem" className="menu-item" onClick={() => choose(onPdf)}>PDF</button>
        </div>
      )}
    </div>
  );
}
