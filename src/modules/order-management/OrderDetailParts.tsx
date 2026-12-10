import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';

// The building blocks of the Order Details page: a titled card of label / value rows that shows nothing for a fact the order does not carry.
export const hasValue = (v: unknown) => !(v === undefined || v === null || v === '' || v === false);

export const DETAIL_CARD = 'card p-5';
export const DETAIL_CARD_TITLE = 'title title-md font-semibold mb-4 divider-bottom pb-3';

/** A titled card of DetailRows. Renders nothing when none of its rows has a value, so no heading stands over an empty card. */
export function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  // The rows may come as a list as well as one by one (a Home order's captured facts are built as a list), so the children are flattened before looking for one with a value.
  const rows = Children.toArray(children).filter((c): c is ReactElement<{ value?: unknown }> => isValidElement(c));
  if (!rows.some((row) => hasValue(row.props.value))) return null;
  return (
    <section className={DETAIL_CARD}>
      <h3 className={DETAIL_CARD_TITLE}>{title}</h3>
      <dl className="cols-1-2 gap-x-6 gap-y-4 text-[length:var(--fs-body)]">{children}</dl>
    </section>
  );
}

/** One label/value pair. Renders nothing when the order does not carry the fact, so no row ever claims an empty one. */
export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  if (!hasValue(value)) return null;
  return (
    <div className="min-w-0">
      <dt className="caption-muted">{label}</dt>
      <dd className="value-text mt-0.5 break-words">{value}</dd>
    </div>
  );
}
