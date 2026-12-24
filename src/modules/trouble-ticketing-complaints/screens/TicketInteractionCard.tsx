import { EmptyState } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import type { Ticket } from './ticketDetailModel';
import { parseAuditDetail } from './troubleshootingStepModel';
import { GuideEvidenceTimeline } from '../../../components/patterns/GuideEvidenceTimeline';
import { evidenceSections } from '../../../components/patterns/guideEvidenceModel';
import { stripCountryCode, toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

interface Step {
  at?: string;
  step: string;
  detail?: string;
}
interface Capture {
  system: string;
  identifier: string;
  retrievedAt?: string;
  fields: Record<string, string>;
}
interface Cpe {
  id: string;
  model?: string;
  serialNumber?: string;
  macAddress?: string;
}

/**
 * What came from the interaction the ticket was raised on: the troubleshooting steps, what the external systems (AM, BNG, IN ...) returned, and the
 * service and CPE details. Each part shows only when the ticket carries it - a ticket raised without it (or against a duplicate) simply has none.
 */
export function TicketInteractionCard({ ticket, showGuide = false }: { ticket: Ticket; showGuide?: boolean }) {
  const t = ticket as unknown as { troubleshootingSteps?: Step[]; externalSystemDetails?: Capture[]; cpeDetails?: Cpe[]; serviceDetails?: { msisdn: string; plan?: string }[] };
  const steps = t.troubleshootingSteps ?? [];
  // What the guide recorded, when it recorded anything.
  const guide = showGuide && ticket.troubleshooting && evidenceSections(ticket.troubleshooting).some((x) => x.entries.length > 0) ? ticket.troubleshooting : undefined;
  const external = t.externalSystemDetails ?? [];
  const cpe = t.cpeDetails ?? [];
  const services = t.serviceDetails ?? [];
  if (!steps.length && !guide && !external.length && !cpe.length && !services.length) return <EmptyState compact message="No interaction details are recorded on this ticket." />;
  return (
    <section aria-label="Interaction details">
      <h2 className="title title-md mb-3">Interaction Details</h2>
      <div className="stack">
        {services.length > 0 && (
          <section>
            <h3 className="caption-heading">Service Details</h3>
            <ul>
              {services.map((s) => (
                <li key={s.msisdn} className="caption-secondary">
                  <span className="font-semibold text-fg">{toLocalMsisdn(s.msisdn)}</span>
                  {s.plan ? ` - ${s.plan}` : ''}
                </li>
              ))}
            </ul>
          </section>
        )}
        {cpe.length > 0 && (
          <section>
            <h3 className="caption-heading">CPE Details</h3>
            <ul>
              {cpe.map((c) => (
                <li key={c.id} className="caption-secondary">
                  {[c.model, c.serialNumber && `S/N ${c.serialNumber}`, c.macAddress].filter(Boolean).join(' - ')}
                </li>
              ))}
            </ul>
          </section>
        )}
        {steps.length > 0 && (
          <section>
            <h3 className="caption-heading">Troubleshooting Steps</h3>
            <ol>
              {steps.map((s, i) => {
                const rows = parseAuditDetail(s.detail);
                return (
                  <li key={i} className="py-2 row-rule">
                    {/* One line per step (what and when); its details open on demand. */}
                    <details>
                      <summary className="split-top gap-3 cursor-pointer">
                        <span className="caption-secondary font-semibold text-fg">{s.step}</span>
                        {s.at && <span className="caption-muted shrink-0">{formatDateTime(s.at)}</span>}
                      </summary>
                      {rows ? (
                        <dl className="mt-1">
                          {rows.map((r) => (
                            <div key={r.label} className="split-top gap-3 py-0.5 caption-secondary">
                              <dt className="text-muted">{r.label}</dt>
                              <dd className="value-right">{stripCountryCode(r.value)}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        s.detail && <p className="caption-secondary mt-1">{stripCountryCode(s.detail)}</p>
                      )}
                    </details>
                  </li>
                );
              })}
            </ol>
          </section>
        )}
        {guide && (
          <section>
            <h3 className="caption-heading">Troubleshooting Information</h3>
            <GuideEvidenceTimeline evidence={guide} />
          </section>
        )}
        {external.map((c) => (
          <details key={`${c.system}-${c.identifier}`}>
            <summary className="caption-heading cursor-pointer">{c.system} - {toLocalMsisdn(c.identifier)}</summary>
            {c.retrievedAt && <p className="caption-secondary">Retrieved {formatDateTime(c.retrievedAt)}</p>}
            {Object.keys(c.fields).length === 0 ? (
              <p className="muted-body">No data returned.</p>
            ) : (
              <dl>
                {Object.entries(c.fields).map(([k, v]) => (
                  <div key={k} className="split-top gap-4 py-1 row-rule">
                    <dt className="text-muted">{k}</dt>
                    <dd className="value-right">{typeof v === 'string' ? stripCountryCode(v) : v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </details>
        ))}
      </div>
    </section>
  );
}
