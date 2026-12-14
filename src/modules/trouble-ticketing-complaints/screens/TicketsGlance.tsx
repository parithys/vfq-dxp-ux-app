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
export function TicketsGlance({ glance, active, onPick }: { glance: TicketGlance; /** The figure whose tickets are listed now, if any. */ active: GlanceKey | ''; /** Choosing a figure lists the tickets it counts; choosing it again clears it. */ onPick: (key: GlanceKey) => void }) {
  /** What every figure of the panel needs to be a button that lists its tickets. */
  const hit = (key: GlanceKey, label: string, value: number | string) => ({
    type: 'button' as const,
    'aria-pressed': active === key,
    'aria-label': `${active === key ? 'Clear filter' : 'List'} ${label}, ${value} tickets`,
    onClick: () => onPick(key),
  });
  const peak = Math.max(1, ...glance.perDay);
  const [closed, field, tech, within24] = glance.measures;
  const kpi = glance.fieldKpi;
  const fieldCount = field.value;
  return (
    <section className="glance mb-6" aria-label="Ticket summary">
      <header className="glance-head">
        <h2 className="title title-lg">At a Glance</h2>
        <span className="glance-live caption-secondary">
          <span className="glance-live-dot" aria-hidden="true" />
          Live Overview
          <span className="glance-live-rule" aria-hidden="true" />
          {glance.monthLabel}
        </span>
      </header>

      <div className="glance-top">
        <button {...hit('total', 'Total Tickets', glance.total)} className="glance-total glance-hit">
          <div className="glance-total-head">
            <span>Total Tickets</span>
            <span className="glance-chip">This Month</span>
          </div>
          <div className="glance-total-figure">{glance.total}</div>
          <div className="glance-total-note">{glance.totalNote}</div>
          <div className="glance-bars" role="img" aria-label={`Tickets created each day over the last ${glance.perDay.length} days`}>
            {glance.perDay.map((n, i) => (
              <span key={i} className={i >= glance.perDay.length - 3 ? 'glance-bar glance-bar-recent' : 'glance-bar'} style={{ height: `${Math.max(8, (n / peak) * 100)}%` }} />
            ))}
          </div>
        </button>

        <div className="glance-card">
          <div className="glance-card-head">
            <span className="caption-heading">Workflow Distribution</span>
            <span className="caption-secondary">{glance.stages.length} stages</span>
          </div>
          <div className="glance-dist" role="img" aria-label="Share of tickets in each workflow stage, with the overdue part marked">
            {glance.stages.map((st) => {
              const share = glance.stageTotal > 0 ? (st.value / glance.stageTotal) * 100 : 0;
              return (
                <span key={st.key} className={`glance-seg glance-fill-${st.tone}`} style={{ flexGrow: st.value }} title={segmentTip(st, share)}>
                  {/* The urgent part: hatched, at the segment's right edge. */}
                  {st.urgent > 0 && (
                    <span className="glance-urgent" style={{ width: `${(st.urgent / st.value) * 100}%` }}>
                      {/* The overdue count, where the hatched part is wide enough to hold it. */}
                      {share * (st.urgent / st.value) >= 3 && <span className="glance-urgent-count">{st.urgent}</span>}
                    </span>
                  )}
                  {/* The figure, where the segment is wide enough to hold it. */}
                  {share >= 7 && <span className="glance-seg-label">{st.value}</span>}
                </span>
              );
            })}
          </div>
          <div className="glance-legend caption-secondary" aria-hidden="true">
            <span className="glance-legend-item"><span className="glance-legend-hatch" />Overdue or due within {URGENT_WITHIN_HOURS}h (count shown on the stripes)</span>
          </div>
          <div className="glance-stages">
            {glance.stages.map((s) => (
              <button key={s.key} {...hit(s.key, s.label, s.value)} className="glance-stage glance-hit">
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
        <button {...hit('closed', closed.label, closed.value)} className="glance-measure glance-hit">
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
          <button key={m.key} {...hit(m.key, m.label, m.value)} className="glance-measure glance-hit">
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
        <button {...hit('within24', within24.label, within24.value)} className="glance-measure glance-hit">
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
            <button {...hit('fieldKpi', 'Field KPI', fieldCount)} className="glance-kpi-hit glance-hit">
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
