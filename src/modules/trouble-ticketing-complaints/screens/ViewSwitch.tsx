import { Icon } from '@vfq-it-stack/dxp-ui';

export interface ViewSwitchItem<K extends string> {
  key: K;
  label: string;
  /** The icon's path (an export of the icon library); none: the name alone. */
  icon?: string;
}

/**
 * A switch between two or three views of the same data: a soft tray holding one option per view, each an icon and its name, the chosen one raised on a white face. It changes only how
 * the data is laid out, so it is a radio group (one view is always chosen), not tabs. Kept here until the design system has one (see LIBRARY_GAPS.md).
 */
export function ViewSwitch<K extends string>({ items, active, onChange, label, iconOnly = false }: { items: ViewSwitchItem<K>[]; active: K; onChange: (key: K) => void; label: string; /** Icons alone: each option's name is kept for screen readers and as its tooltip. */ iconOnly?: boolean }) {
  const move = (from: number, step: number) => {
    const next = items[(from + step + items.length) % items.length];
    onChange(next.key);
    // Focus follows the choice, as in any radio group.
    requestAnimationFrame(() => document.getElementById(`view-switch-${label}-${next.key}`)?.focus());
  };
  return (
    <div role="radiogroup" aria-label={label} className="view-switch">
      {items.map((item, index) => {
        const chosen = item.key === active;
        return (
          <button
            key={item.key}
            id={`view-switch-${label}-${item.key}`}
            type="button"
            role="radio"
            aria-checked={chosen}
            {...(iconOnly ? { title: item.label } : {})}
            tabIndex={chosen ? 0 : -1}
            className={chosen ? 'view-switch-option view-switch-chosen' : 'view-switch-option'}
            onClick={() => onChange(item.key)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                move(index, 1);
              } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                move(index, -1);
              }
            }}
          >
            {item.icon && <Icon path={item.icon} className="icon-sm" />}
            {iconOnly ? <span className="sr-only">{item.label}</span> : item.label}
          </button>
        );
      })}
    </div>
  );
}
