import { useEffect, useRef, useState } from 'react';
import { Button, CHEVRON_DOWN, Icon } from '@vfq-it-stack/dxp-ui';

/**
 * The "More" button of the Create Ticket bar: Save and Exit and Cancel Ticket Draft hung above it. It closes on an outside click, on Escape and once an option is chosen.
 * (The app's own small menu, like the Export menu: the design system's Dropdown Menu is not used here.)
 */
export function TicketMoreMenu({ disabled, onSaveExit, onCancelDraft }: { disabled?: boolean; onSaveExit: () => void; onCancelDraft: () => void }) {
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
        More
        <Icon path={CHEVRON_DOWN} className="icon-xs" />
      </Button>
      {open && (
        <div role="menu" aria-label="More ticket actions" className="card menu-popover menu-popover-up w-56 overflow-hidden">
          <button type="button" role="menuitem" className="menu-item" onClick={() => choose(onSaveExit)}>
            Save and Exit
          </button>
          <button type="button" role="menuitem" className="menu-item text-danger" onClick={() => choose(onCancelDraft)}>
            Cancel Ticket Draft
          </button>
        </div>
      )}
    </div>
  );
}
