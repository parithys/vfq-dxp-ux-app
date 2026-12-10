import { Card } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import type { Ticket } from './ticketDetailModel';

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
export function TicketInteractionCard({ ticket }: { ticket: Ticket }) {
  const t = ticket as unknown as { troubleshootingSteps?: Step[]; externalSystemDetails?: Capture[]; cpeDetails?: Cpe[]; serviceDetails?: { msisdn: string; plan?: string }[] };
  const steps = t.troubleshootingSteps ?? [];
  const external = t.externalSystemDetails ?? [];
  const cpe = t.cpeDetails ?? [];
  const services = t.serviceDetails ?? [];
  if (!steps.length && !external.length && !cpe.length && !services.length) return null;
  return (
    <Card className="p-5" aria-label="Interaction details">
      <h2 className="title title-md mb-3">Interaction Details</h2>
      <div className="stack">
        {services.length > 0 && (
          <section>
            <h3 className="caption-heading">Service Details</h3>
            <ul>
              {services.map((s) => (
                <li key={s.msisdn} className="caption-secondary">
                  <span className="font-semibold text-fg">{s.msisdn}</span>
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
              {steps.map((s, i) => (
                <li key={i} className="caption-secondary">
                  <span className="font-semibold text-fg">{s.step}</span>
                  {s.detail ? ` - ${s.detail}` : ''}
                  {s.at ? ` (${formatDateTime(s.at)})` : ''}
                </li>
              ))}
            </ol>
          </section>
        )}
        {external.map((c) => (
          <section key={`${c.system}-${c.identifier}`}>
            <h3 className="caption-heading">{c.system} - {c.identifier}</h3>
            {c.retrievedAt && <p className="caption-secondary">Retrieved {formatDateTime(c.retrievedAt)}</p>}
            {Object.keys(c.fields).length === 0 ? (
              <p className="muted-body">No data returned.</p>
            ) : (
              <dl>
                {Object.entries(c.fields).map(([k, v]) => (
                  <div key={k} className="split-top gap-4 py-1 row-rule">
                    <dt className="text-muted">{k}</dt>
                    <dd className="value-right">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        ))}
      </div>
    </Card>
  );
}
