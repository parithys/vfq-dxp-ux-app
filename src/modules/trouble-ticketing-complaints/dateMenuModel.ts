/** The pure parts of the Date filter's dropdown panels: the calendar grid, a week, and how a click builds a from-to range. Days are ISO "YYYY-MM-DD"; all arithmetic is UTC so a day never shifts. */

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const WEEKDAY_HEADS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const DAY_MS = 86400000;

export const isoOfDate = (d: Date): string => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
const dateOfIso = (iso: string): Date => new Date(`${iso}T00:00:00Z`);

/** The 42 days (six weeks, Sunday first) a month's calendar shows, the days of the neighbouring months included. */
export function monthGrid(year: number, month: number): string[] {
  const first = new Date(Date.UTC(year, month, 1));
  const start = first.getTime() - first.getUTCDay() * DAY_MS;
  return Array.from({ length: 42 }, (_, i) => isoOfDate(new Date(start + i * DAY_MS)));
}

/** The week (Sunday to Saturday) a day falls in. */
export function weekOf(iso: string): { from: string; to: string } {
  const d = dateOfIso(iso);
  const start = d.getTime() - d.getUTCDay() * DAY_MS;
  return { from: isoOfDate(new Date(start)), to: isoOfDate(new Date(start + 6 * DAY_MS)) };
}

/** The month a calendar shows after stepping `step` months from it. */
export function shiftMonth(cursor: { year: number; month: number }, step: number): { year: number; month: number } {
  const d = new Date(Date.UTC(cursor.year, cursor.month + step, 1));
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
}

/** The month a day belongs to, as a calendar cursor. */
export const cursorOf = (iso: string): { year: number; month: number } => ({ year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 });

export const inRange = (day: string, from: string, to: string): boolean => !!from && !!to && day >= from && day <= to;

/** A click on a day while picking a range: the first click starts it, the second ends it (the earlier day first); a click after a finished range starts a new one. */
export function rangeAfterPick(from: string, to: string, day: string): { from: string; to: string; done: boolean } {
  if (!from || to) return { from: day, to: '', done: false };
  return day < from ? { from: day, to: from, done: true } : { from, to: day, done: true };
}

/** The weeks (Sunday to Saturday) a month's calendar shows, in order: the week-rows of monthGrid, so a week that spans two months is listed in both. */
export function weeksOfMonth(year: number, month: number): { from: string; to: string }[] {
  const grid = monthGrid(year, month);
  const weeks = Array.from({ length: 6 }, (_, i) => ({ from: grid[i * 7], to: grid[i * 7 + 6] }));
  return weeks.filter((w) => Number(w.from.slice(5, 7)) - 1 === month || Number(w.to.slice(5, 7)) - 1 === month);
}
