import type { ReactNode } from 'react';
import { Icon, Tooltip, ARROW_RIGHT, CHECK_ICON, CLOCK, GRID, HEADSET, HELP_CIRCLE, SHIELD_CHECK, TICKET, TREND_UP, USERS } from '@vfq-it-stack/dxp-ui';
import { URGENT_WITHIN_HOURS } from '../ticketDashboardModel';
import type { GlanceKey, GlanceMeasure, GlanceStage, TicketGlance } from '../ticketDashboardModel';

const STAGE_ICON: Record<GlanceStage['key'], { path: string; turn?: string }> = {
  submitted: { path: TICKET },
  progress: { path: CLOCK },
  callback: { path: HEADSET },
  network: { path: GRID },
  field: { path: USERS },
  handover: { path: ARROW_RIGHT, turn: 'glance-turn-up' },
  reopened: { path: ARROW_RIGHT, turn: 'glance-turn-down' },
};

const segmentTip = (s: GlanceStage, share: number): string =>
  `${s.label}: ${s.value} ${s.value === 1 ? 'ticket' : 'tickets'} (${share.toFixed(1)}%)${s.urgent > 0 ? `, ${s.urgent} overdue or due within ${URGENT_WITHIN_HOURS}h` : ''}`;
/** A progress ring: the share of the circle drawn is the percentage. */
function Ring({ percent, tone }: { percent: number; tone: GlanceMeasure['tone'] }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const drawn = (Math.min(Math.max(percent, 0), 100) / 100) * circumference;
  return (
    <svg viewBox="0 0 48 48" className="glance-ring" aria-hidden="true">
      <circle cx="24" cy="24" r={radius} className="glance-ring-track" />
      <circle cx="24" cy="24" r={radius} className={`glance-ring-arc glance-ink-${tone}`} strokeDasharray={`${drawn} ${circumference}`} transform="rotate(-90 24 24)" />
    </svg>
  );
}

/**
 * The Tickets dashboard's "At a Glance" panel: the month's total with a little trend, the seven workflow stages along a distribution bar, and the measures
 * (closed, field, technology, closed within 24 hours) with the field KPI against its target. Everything is counted from the tickets by ticketGlance.
 */
export function TicketsGlance({ headerAction, glance, active, onPick }: { glance: TicketGlance; /** A control placed at the right of the heading row (the dashboard's date filter). */ headerAction?: ReactNode; /** The figure whose tickets are listed now, if any. */ active: GlanceKey | ''; /** Choosing a figure lists the tickets it counts; choosing it again clears it. */ onPick: (key: GlanceKey) => void }) {
  /** What every figure of the panel needs to be a button that lists its tickets. */
  const hit = (key: GlanceKey, label: string, value: number | string) => ({
    'aria-pressed': active === key,
    'aria-label': `${active === key ? 'Clear filter' : 'List'} ${label}, ${value} tickets`,
    onClick: () => onPick(key),
  });
  const [closed, field, tech, within24] = glance.measures;
  const kpi = glance.fieldKpi;
  const fieldCount = field.value;
  return (
    <section className="glance mb-6" aria-label="Ticket summary">
      <header className="glance-head">
        <h2 className="title title-lg">At a Glance</h2>
        {headerAction}
      </header>

      <div className="glance-top">
        <div className="glance-total">
          <button type="button" {...hit('total', 'Total Tickets', glance.total)} className="glance-total-hit">
            <span className="glance-total-head">Total Tickets</span>
            <span className="glance-total-figure">{glance.total}</span>
            <span className="glance-total-note">{glance.totalNote}</span>
          </button>
          {/* The total told apart: each row is a list of its own, so the card says where the tickets are, not only how many. */}
          <ul className="glance-split">
            {glance.split.filter((row) => row.value > 0).map((row) => (
              <li key={row.key}>
                <button type="button" {...hit(row.key, row.label, row.value)} className="glance-split-row">
                  <span>{row.label}</span>
                  <span className="glance-split-value">{row.value}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="glance-card">
          <div className="glance-card-head">
            <span className="caption-heading">Workflow Distribution Stages</span>
            <span className="caption-secondary">{glance.stages.length} stages</span>
          </div>
          <div className="glance-dist" role="img" aria-label="Share of tickets in each workflow stage, with the overdue part marked">
            {glance.stages.map((st) => {
              const share = glance.stageTotal > 0 ? (st.value / glance.stageTotal) * 100 : 0;
              return (
                <span key={st.key} className={`glance-seg glance-fill-${st.tone}`} style={{ flexGrow: st.value }} title={segmentTip(st, share)}>
                  {/* The segment is its two parts side by side: the tickets that are fine (their count, in the stage colour) and the urgent ones (hatched, their count), so 8 reads as 6 + 2. */}
                  {st.value - st.urgent > 0 && (
                    <span className="glance-seg-ok" style={{ flexGrow: st.value - st.urgent }}>
                      {share * ((st.value - st.urgent) / st.value) >= 3 && <span className="glance-seg-label">{st.value - st.urgent}</span>}
                    </span>
                  )}
                  {st.urgent > 0 && (
                    <span className="glance-urgent" style={{ flexGrow: st.urgent }}>
                      {share * (st.urgent / st.value) >= 3 && <span className="glance-urgent-count">{st.urgent}</span>}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
          <div className="glance-legend caption-secondary" aria-hidden="true">
            <span className="glance-legend-item"><span className="glance-legend-hatch" />Overdue or due within {URGENT_WITHIN_HOURS}h (count shown on the stripes)</span>
          </div>
          <div className="glance-stages">
            {glance.stages.map((s) => (
              <button type="button" key={s.key} {...hit(s.key, s.label, s.value)} className="glance-stage glance-hit">
                <div className="glance-stage-label">
                  <Icon path={STAGE_ICON[s.key].path} className={`icon-sm ${STAGE_ICON[s.key].turn ?? ''} glance-ink-${s.tone}`} />
                  <span>{s.label}</span>
                </div>
                <div className="glance-figure">{s.value}</div>
                <div className="caption-secondary">{s.sub}</div>
                {/* A pill that would read nothing (None, 0 today) is left out. */}
                <div className="glance-stage-foot">
                  {s.value > 0 && !/^\+?0 |^None$/.test(s.pill) && <span className={`glance-pill glance-pill-${s.tone}`}>{s.pill}</span>}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="glance-card glance-measures">
        <button type="button" {...hit('closed', closed.label, closed.value)} className="glance-measure glance-hit">
          <Ring percent={closed.percent} tone={closed.tone} />
          <div className="glance-measure-body">
            <span className="caption-secondary">{closed.label}</span>
            <span className="glance-measure-line">
              <b className="glance-figure">{closed.value}</b>
              <span className={`glance-pill glance-pill-${closed.tone}`}>
                <Icon path={TREND_UP} className="size-3" />
                {closed.percentLabel.replace('.0%', '%')}
              </span>
            </span>
            <span className="caption-secondary">{closed.sub}</span>
          </div>
        </button>
        {[field, tech].map((m) => (
          <button type="button" key={m.key} {...hit(m.key, m.label, m.value)} className="glance-measure glance-hit">
            <Ring percent={m.percent} tone={m.tone} />
            <div className="glance-measure-body">
              <span className="caption-secondary">{m.label}</span>
              <span className="glance-measure-line">
                <b className="glance-figure">{m.value}</b>
                <span className="text-secondary">/ {m.percentLabel}</span>
              </span>
              <span className="caption-secondary">{m.sub}</span>
            </div>
          </button>
        ))}
        <button type="button" {...hit('within24', within24.label, within24.value)} className="glance-measure glance-hit">
          <Ring percent={within24.percent} tone={within24.tone} />
          <div className="glance-measure-body">
            <span className="caption-secondary">{within24.label}</span>
            <span className="glance-measure-line">
              <b className="glance-figure">{within24.value}</b>
              <span className={`glance-pill glance-pill-${within24.tone}`}>{within24.percentLabel.replace('.0%', '%')}</span>
            </span>
            <span className="caption-secondary">{within24.sub}</span>
          </div>
        </button>
        <div className="glance-measure glance-kpi">
          <span className={`glance-kpi-icon glance-fill-soft-${kpi.within ? 'green' : 'red'}`}>
            <Icon path={SHIELD_CHECK} className={`size-6 glance-ink-${kpi.within ? 'green' : 'red'}`} />
          </span>
          <div className="glance-measure-body">
            <span className="glance-kpi-label caption-secondary">
              Field KPI
              <Tooltip content={`The share of tickets with a field team, against a target of ${kpi.target}% or less.`} placement="top">
                <span tabIndex={0} aria-label="About the Field KPI" className="glance-help focus-ring">
                  <Icon path={HELP_CIRCLE} className="icon-sm" />
                </span>
              </Tooltip>
            </span>
            {/* The help icon is its own control, so it sits outside the button that lists the tickets. */}
            <button type="button" {...hit('fieldKpi', 'Field KPI', fieldCount)} className="glance-kpi-hit glance-hit">
              <span className="glance-kpi-verdict">
                <b className={`glance-ink-${kpi.within ? 'green' : 'red'}`}>{kpi.within ? 'Within Target' : 'Over Target'}</b>
                <span className={`glance-kpi-note glance-ink-${kpi.within ? 'green' : 'red'}`}>
                  <Icon path={CHECK_ICON} className="size-3" />
                  {kpi.within ? 'Looking Good' : 'Needs Attention'}
                </span>
              </span>
              <span className="glance-gauge" role="img" aria-label={`${kpi.shareLabel} against a target of ${kpi.target}%`}>
                <span className={`glance-gauge-fill glance-fill-${kpi.within ? 'green' : 'red'}`} style={{ width: `${Math.min(kpi.share, 100)}%` }} />
                <span className="glance-gauge-mark" style={{ left: `${kpi.target}%` }} />
              </span>
              <span className="caption-secondary">{kpi.shareLabel} vs. {kpi.target}% benchmark</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
