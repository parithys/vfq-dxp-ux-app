import { useState } from 'react';
import { Badge, CHEVRON_DOWN, CHEVRON_RIGHT, CLIPBOARD, Icon, SHIELD_CHECK, TARGET } from '@vfq-it-stack/dxp-ui';
import { evidenceSections, type EvidenceSection, type GuideEvidence } from './guideEvidenceModel';

const ICONS: Record<EvidenceSection['key'], string> = { probing: CLIPBOARD, checks: SHIELD_CHECK, guided: TARGET };

/**
 * A guide's Customer Probing, System Checks and Guided Troubleshooting, each a row (icon, title, count, chevron) that opens its own timeline: a dot, the entry, its status and result, and the time.
 * The Create Ticket page and the ticket's Interaction Details both show it, so what the agent sees before raising the ticket reads the same on the ticket.
 */
export function GuideEvidenceTimeline({ evidence }: { evidence: GuideEvidence }) {
  const [shown, setShown] = useState<Record<string, boolean>>({});
  return (
    <div>
      {evidenceSections(evidence).map(({ key, title, empty, entries }) => (
        <section key={key} className="divider-bottom">
          <div className="snapshot-row px-0">
            <button type="button" className="row gap-3 text-left focus-ring snapshot-row-button" aria-expanded={!!shown[key]} aria-controls={`ticket-evidence-${key}`} onClick={() => setShown({ ...shown, [key]: !shown[key] })}>
              <Icon path={ICONS[key]} className="icon-md text-secondary" />
              <span className="title title-sm">{title} ({entries.length})</span>
              <Icon path={shown[key] ? CHEVRON_DOWN : CHEVRON_RIGHT} className="icon-sm" />
            </button>
          </div>
          <div id={`ticket-evidence-${key}`} className="snapshot-body px-0" hidden={!shown[key]}>
            {entries.length === 0 ? (
              // Starts under the row's title: the icon (5 space units) and the gap (3) are skipped.
              <p className="muted-body pl-8">{empty}</p>
            ) : (
              <ol className="timeline timeline-under-icon mt-3" aria-label={title}>
                {entries.map((entry, i) => (
                  <li key={i} className="timeline-item">
                    <span className={`timeline-dot timeline-dot-${entry.tone}`} aria-hidden="true" />
                    <div className="timeline-body">
                      <span className="title title-sm">{entry.title}</span>
                      <span className="row gap-2 mt-1">
                        {entry.tag && <Badge variant="filled-neutral">{entry.tag}</Badge>}
                        {entry.text && <span className="caption-secondary">{entry.text}</span>}
                      </span>
                    </div>
                    {entry.at && <span className="caption-secondary shrink-0">{entry.at}</span>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
