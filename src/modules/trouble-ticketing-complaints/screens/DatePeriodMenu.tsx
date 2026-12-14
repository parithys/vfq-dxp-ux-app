import { useEffect, useRef, useState } from 'react';
import { CHEVRON_DOWN, CHEVRON_LEFT, CHEVRON_RIGHT, Icon, formatDate } from '@vfq-it-stack/dxp-ui';
import { DATE_VIEWS, periodRange } from '../ticketDashboardModel';
import type { DatePeriod, DateView } from '../ticketDashboardModel';
import { MONTH_NAMES, WEEKDAY_HEADS, cursorOf, inRange, isoOfDate, monthGrid, rangeAfterPick, shiftMonth, weekOf, weeksOfMonth } from '../dateMenuModel';

type Option = { value: string; label: string };

/** A calendar for a day or a from-to range (two clicks). */
function Calendar({ mode, period, onChange, onDone }: { mode: 'daily' | 'custom'; period: DatePeriod; onChange: (c: Partial<DatePeriod>) => void; onDone: () => void }) {
  const picked = mode === 'daily' ? period.day : period.from;
  const [today] = useState(() => isoOfDate(new Date()));
  const [cursor, setCursor] = useState(() => cursorOf(picked || today));
  const range = mode === 'custom' ? { from: period.from, to: period.to } : { from: '', to: '' };
  const pick = (day: string) => {
    if (mode === 'daily') { onChange({ day }); onDone(); }
    else {
      const next = rangeAfterPick(period.from, period.to, day);
      onChange({ from: next.from, to: next.to });
      if (next.done) onDone();
    }
  };
  return (
    <div className="date-menu-calendar">
      <div className="date-menu-calendar-head">
        <button type="button" className="date-menu-step" aria-label="Previous Month" onClick={() => setCursor((c) => shiftMonth(c, -1))}><Icon path={CHEVRON_LEFT} className="icon-sm" /></button>
        <span className="date-menu-title" aria-live="polite">{MONTH_NAMES[cursor.month]} {cursor.year}</span>
        <button type="button" className="date-menu-step" aria-label="Next Month" onClick={() => setCursor((c) => shiftMonth(c, 1))}><Icon path={CHEVRON_RIGHT} className="icon-sm" /></button>
      </div>
      <div className="date-menu-days" role="grid" aria-label={`${MONTH_NAMES[cursor.month]} ${cursor.year}`}>
        {WEEKDAY_HEADS.map((w) => <span key={w} className="date-menu-weekday" role="columnheader">{w}</span>)}
        {monthGrid(cursor.year, cursor.month).map((day) => {
          const inMonth = Number(day.slice(5, 7)) - 1 === cursor.month;
          const edge = day === range.from || day === range.to || day === picked;
          const cls = ['date-menu-day', inMonth ? '' : 'date-menu-day-outside', inRange(day, range.from, range.to) ? 'date-menu-day-in' : '', edge ? 'date-menu-day-chosen' : '', day === today ? 'date-menu-day-today' : ''].filter(Boolean).join(' ');
          return <button key={day} type="button" role="gridcell" aria-selected={edge} aria-label={formatDate(day)} className={cls} onClick={() => pick(day)}>{Number(day.slice(8))}</button>;
        })}
      </div>
      {mode === 'custom' && <p className="date-menu-hint">{period.from && !period.to ? `From ${formatDate(period.from)}: pick the last day.` : 'Pick the first day, then the last.'}</p>}
    </div>
  );
}

/** The weeks of a month, one row each ("Week 1 (29/11/2026 - 05/12/2026)"): a click picks the whole week. */
function WeekList({ period, onChange, onDone }: { period: DatePeriod; onChange: (c: Partial<DatePeriod>) => void; onDone: () => void }) {
  const [today] = useState(() => isoOfDate(new Date()));
  const [cursor, setCursor] = useState(() => cursorOf(period.weekDay || today));
  const chosen = period.weekDay ? weekOf(period.weekDay).from : '';
  return (
    <div className="date-menu-calendar">
      <div className="date-menu-calendar-head">
        <button type="button" className="date-menu-step" aria-label="Previous Month" onClick={() => setCursor((c) => shiftMonth(c, -1))}><Icon path={CHEVRON_LEFT} className="icon-sm" /></button>
        <span className="date-menu-title" aria-live="polite">{MONTH_NAMES[cursor.month]} {cursor.year}</span>
        <button type="button" className="date-menu-step" aria-label="Next Month" onClick={() => setCursor((c) => shiftMonth(c, 1))}><Icon path={CHEVRON_RIGHT} className="icon-sm" /></button>
      </div>
      <ul className="date-menu-list date-menu-weeks" role="listbox" aria-label="Week">
        {weeksOfMonth(cursor.year, cursor.month).map((w, i) => (
          <li key={w.from} role="option" aria-selected={w.from === chosen}>
            <button type="button" className={w.from === chosen ? 'date-menu-choice date-menu-choice-chosen' : 'date-menu-choice'} onClick={() => { onChange({ weekDay: w.from }); onDone(); }}>
              Week {i + 1} <span className="date-menu-value">({formatDate(w.from)} - {formatDate(w.to)})</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A list of choices for a month or a year, the chosen one marked. */
function Choices({ label, options, value, onPick }: { label: string; options: Option[]; value: string; onPick: (v: string) => void }) {
  return (
    <ul className="date-menu-list" role="listbox" aria-label={label}>
      {options.map((o) => (
        <li key={o.value || 'all'} role="option" aria-selected={o.value === value}>
          <button type="button" className={o.value === value ? 'date-menu-choice date-menu-choice-chosen' : 'date-menu-choice'} onClick={() => onPick(o.value)}>{o.label}</button>
        </li>
      ))}
    </ul>
  );
}

/**
 * The Date filter: a tray of Day / Week / Month / Year / Custom, each a trigger whose panel opens directly below it (a calendar, a month list, a year list), not in a dialog. Choosing a
 * value applies it and closes the panel; Escape or a click outside closes it too. Kept here until the design system has a popover and a calendar (see LIBRARY_GAPS.md).
 */
export function DatePeriodMenu({ period, onChange, monthOptions, yearOptions }: { period: DatePeriod; onChange: (changes: Partial<DatePeriod>) => void; monthOptions: Option[]; yearOptions: Option[] }) {
  const [open, setOpen] = useState<DateView | ''>('');
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(''); };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen('');
      document.getElementById(`date-menu-${open}`)?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  const range = periodRange(period);
  const valueOf = (v: DateView): string => {
    if (v === 'daily') return period.day ? formatDate(period.day) : '';
    if (v === 'weekly') return period.weekDay ? `${formatDate(weekOf(period.weekDay).from)} - ${formatDate(weekOf(period.weekDay).to)}` : '';
    if (v === 'monthly') return monthOptions.find((o) => o.value === period.month)?.label ?? '';
    if (v === 'yearly') return period.year;
    return range.from && range.to ? `${formatDate(range.from)} - ${formatDate(range.to)}` : '';
  };
  const choose = (v: DateView) => {
    if (period.view !== v) onChange({ view: v });
    setOpen(open === v ? '' : v);
  };
  const close = () => setOpen('');

  return (
    <div ref={root} className="date-menu" role="group" aria-label="Date Range">
      {DATE_VIEWS.map((v) => {
        const chosen = period.view === v.value;
        const value = chosen ? valueOf(v.value) : '';
        return (
          <div key={v.value} className="date-menu-slot">
            <button
              id={`date-menu-${v.value}`}
              type="button"
              aria-haspopup="dialog"
              aria-expanded={open === v.value}
              className={chosen ? 'view-switch-option view-switch-chosen' : 'view-switch-option'}
              onClick={() => choose(v.value)}
            >
              {v.label}
              {value && <span className="date-menu-value">{value}</span>}
              <Icon path={CHEVRON_DOWN} className="icon-xs" />
            </button>
            {open === v.value && (
              <div className={v.value === 'yearly' || v.value === 'custom' ? 'date-menu-panel date-menu-panel-end' : 'date-menu-panel'} role="dialog" aria-label={`${v.label} Filter`}>
                {v.value === 'weekly' && <WeekList period={period} onChange={onChange} onDone={close} />}
                {(v.value === 'daily' || v.value === 'custom') && <Calendar mode={v.value} period={period} onChange={onChange} onDone={close} />}
                {v.value === 'monthly' && <Choices label="Month" options={[{ value: '', label: 'All Months' }, ...monthOptions]} value={period.month} onPick={(m) => { onChange({ month: m }); close(); }} />}
                {v.value === 'yearly' && <Choices label="Year" options={[{ value: '', label: 'All Years' }, ...yearOptions]} value={period.year} onPick={(y) => { onChange({ year: y }); close(); }} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
