import { useMemo, useState, type ReactNode } from 'react';
import { SearchField } from '@vfq-it-stack/dxp-ui';
import { FilterSelect } from '../customer360/sections/C360Kit';

// Search and filters for a table, the same on every list page: one search box over the row's text, and a drop-down for each field a user may want to narrow by. A drop-down is shown
// only when its field has at least two different values in the list (a filter with one choice has nothing to choose between), and offers only the values the list holds.

export interface ListFilter<T> {
  key: string;
  /** The name shown in the drop-down ("Status", "Order Type"). */
  label: string;
  /** The row's value for this filter; a row with none is only listed under All. */
  value: (row: T) => string | undefined;
}

export interface ListFilterConfig<T> {
  /** The text the search box matches against (every word typed must appear in it, in any order). */
  searchText: (row: T) => string;
  placeholder: string;
  filters?: readonly ListFilter<T>[];
  /** The search box at the left of the row and the drop-downs pushed to the right (default: drop-downs first, then the search box). */
  searchLeft?: boolean;
  /** One row: the search box takes the width the drop-downs leave, and the drop-downs sit beside it at the right, none wrapping below. */
  fillSearch?: boolean;
}

export interface ListFilterResult<T> {
  /** The rows that match the search and every chosen filter. */
  rows: T[];
  /** The search box and drop-downs, laid out on one row; null while the list is empty. */
  toolbar: ReactNode;
  /** A search or a filter is narrowing the list: an empty table then says nothing matched rather than that there is nothing. */
  narrowed: boolean;
}

export function useListFilters<T>(all: readonly T[], config: ListFilterConfig<T>): ListFilterResult<T> {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const filters = config.filters ?? [];

  const options = useMemo(
    () => Object.fromEntries(filters.map((f) => [f.key, [...new Set(all.map(f.value).filter((v): v is string => Boolean(v)))].sort((a, b) => a.localeCompare(b))])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [all],
  );
  // A choice the list no longer holds counts as All.
  const active = (f: ListFilter<T>) => (options[f.key].includes(chosen[f.key]) ? chosen[f.key] : 'all');
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const rows = all.filter((row) => {
    if (filters.some((f) => active(f) !== 'all' && f.value(row) !== active(f))) return false;
    if (words.length === 0) return true;
    const text = config.searchText(row).toLowerCase();
    return words.every((w) => text.includes(w));
  });
  const narrowed = words.length > 0 || filters.some((f) => active(f) !== 'all');

  const filterBoxes = filters
    .filter((f) => options[f.key].length > 1)
    .map((f) => (
      <div key={f.key} className={config.fillSearch ? 'w-52 shrink-0' : 'w-full min-w-0 max-w-[var(--size-orders-filter-max-w)]'}>
        <FilterSelect
          label={f.label}
          value={active(f)}
          options={[{ value: 'all', label: 'All' }, ...options[f.key].map((v) => ({ value: v, label: v }))]}
          onChange={(v) => setChosen((c) => ({ ...c, [f.key]: v }))}
        />
      </div>
    ));
  const search = (
    <SearchField
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onClear={() => setQuery('')}
      placeholder={config.placeholder}
      aria-label={config.placeholder}
      wrapperClassName={config.fillSearch ? 'min-w-0 flex-1' : 'w-full min-w-0 max-w-[var(--size-orders-filter-max-w-wide)]'}
    />
  );

  const toolbar =
    all.length === 0 ? null : config.fillSearch ? (
      <div className="row mb-4 gap-3">
        {search}
        {filterBoxes}
      </div>
    ) : config.searchLeft ? (
      <div className="row mb-4 flex-wrap gap-3">
        {search}
        <div className="row ml-auto flex-wrap gap-3">{filterBoxes}</div>
      </div>
    ) : (
      <div className="row mb-4 flex-wrap gap-3">
        {filterBoxes}
        {search}
      </div>
    );

  return { rows, toolbar, narrowed };
}

/** The empty-table text: that nothing matched when a search or filter is narrowing the list, otherwise the list's own message. */
export const emptyListMessage = (narrowed: boolean, whenEmpty: string): string => (narrowed ? 'No results match your search or filters.' : whenEmpty);

/** For a list of loose records (Customer 360's tables): the text of the named fields, for the search box. */
export const recordText = (row: Record<string, unknown>, keys: readonly string[]): string => keys.map((k) => row[k]).filter((v) => v !== undefined && v !== null && v !== '').join(' ');

/** One field of a loose record as a filter value (a row with none is only listed under All). */
export const recordValue = (row: Record<string, unknown>, key: string): string | undefined => (row[key] === undefined || row[key] === null || row[key] === '' ? undefined : String(row[key]));
