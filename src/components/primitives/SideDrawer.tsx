import type { ReactNode } from 'react';
import { CloseButton, Drawer as LibraryDrawer } from '@vfq-it-stack/dxp-ui';

/**
 * The app's side drawer: the design system's Drawer (focus trap, scroll lock, Escape, outside-click rules) with ONE title treatment, so every drawer in the application reads the same:
 * a large title, a muted line under it, and the close button on the right. It is part of the SideDrawer capability (`capabilities/SideDrawer` re-exports it as `Drawer`); it sits with the primitives so
 * the domain components can use it without reaching up into capabilities.
 *
 * The heading comes from `title`. A title written "Action - Subject" (for example "Modify Plan - ORD-90090") is shown as the action, with the subject as the muted line; give `subtitle` to say something else.
 * A drawer that supplies its own `header` keeps it. Put the buttons in `footer`: it stays fixed at the bottom of the drawer while the content scrolls.
 */
interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** The muted line under the title. Absent: taken from a " - " in the title, else none. */
  subtitle?: string;
  footer?: ReactNode;
  /** Replaces the standard title bar entirely (the caller then supplies its own close control). */
  header?: ReactNode;
  bodyClassName?: string;
}

const SEPARATOR = ' - ';

/** The heading and muted line a title is shown as. Exported for the test that pins the rule. */
export function drawerHeadingOf(title: string, subtitle?: string): { heading: string; sub?: string } {
  if (subtitle !== undefined) return subtitle ? { heading: title, sub: subtitle } : { heading: title };
  const at = title.indexOf(SEPARATOR);
  const sub = at > 0 ? title.slice(at + SEPARATOR.length).trim() : '';
  return at > 0 ? (sub ? { heading: title.slice(0, at), sub } : { heading: title.slice(0, at) }) : { heading: title };
}

export function SideDrawer({ title, subtitle, header, onClose, ...rest }: SideDrawerProps) {
  const { heading, sub } = drawerHeadingOf(title, subtitle);
  return (
    <LibraryDrawer
      {...rest}
      title={title}
      onClose={onClose}
      header={
        header ?? (
          <div className="drawer-header">
            <div className="min-w-0">
              <h2 className="title title-xl">{heading}</h2>
              {sub && <p className="caption-muted">{sub}</p>}
            </div>
            <CloseButton onClick={onClose} />
          </div>
        )
      }
    />
  );
}
