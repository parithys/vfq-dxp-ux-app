import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Checkbox, EmptyState, Select } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { listEntities } from '../../../services/entityOps';
import { useEntityRecords } from '../../../services/entityHooks';
import { useTicketRules } from '../../../workspace/support/ticketRules';
import { fetchCaptures, groupByService, ticketServiceIdentifiers } from '../networkDetailsModel';
import type { ExternalSystemRecord, NetworkCapture } from '../networkDetailsModel';
import type { Ticket } from './ticketDetailModel';

interface Props {
  ticket: Ticket;
  terminal: boolean;
  save: (captures: NetworkCapture[]) => Promise<unknown> | void;
}

function Capture({ c }: { c: NetworkCapture }) {
  const entries = Object.entries(c.fields);
  return (
    <div className="stack">
      <div className="row">
        <Badge variant="info">{c.system}</Badge>
        <span className="caption-muted">{c.mode} fetch · {formatDateTime(c.retrievedAt)}</span>
      </div>
      {entries.length === 0 ? (
        <p className="text-secondary">{c.system} returned no data for this service.</p>
      ) : (
        <dl className="pair-grid text-[length:var(--fs-body)]">
          {entries.map(([k, v]) => (
            <div key={k}>
              <dt className="text-[length:var(--fs-caption)] text-fg">{k}</dt>
              <dd className="text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

// BRSD TT-001-VEW-02 / CRE-09: fetch the network details of one of the ticket's services from the systems (AM, BNG, IN ...), see what came back, choose to
// save it or not, and keep every saved fetch against the ticket - a new fetch never replaces an earlier one.
export function TicketNetworkDetailsTab({ ticket, terminal, save }: Props) {
  const rules = useTicketRules();
  const systems = rules?.externalSystems ?? [];
  const customers = (useEntityRecords('customers') ?? []) as unknown as { customerId: string; phone?: string }[];
  const phone = customers.find((c) => c.customerId === ticket.customerId)?.phone;
  const services = useMemo(() => ticketServiceIdentifiers(ticket, phone), [ticket, phone]);
  const [service, setService] = useState('');
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [fetched, setFetched] = useState<NetworkCapture[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [records, setRecords] = useState<ExternalSystemRecord[]>([]);

  useEffect(() => {
    listEntities<ExternalSystemRecord>('external-system-data').then(setRecords);
  }, []);

  const identifier = service || services[0] || '';
  const picked = chosen ?? systems;
  const toggle = (s: string) => setChosen(picked.includes(s) ? picked.filter((x) => x !== s) : [...picked, s]);
  const groups = groupByService(ticket.networkDetails ?? []);

  const keep = async () => {
    if (!fetched) return;
    setBusy(true);
    try {
      await save(fetched);
      setFetched(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      {!terminal && (
        <div className="stack">
          <div className="wrap-loose gap-4 items-end">
            <div className="w-full">
              <Select label="Service" value={identifier} onChange={(e) => setService(e.target.value)} options={services.map((s) => ({ value: s, label: s }))} />
            </div>
            <fieldset className="row">
              <legend className="caption-heading">Systems</legend>
              {systems.map((s) => (
                <label key={s} className="row">
                  <Checkbox checked={picked.includes(s)} onCheckedChange={() => toggle(s)} />
                  <span>{s}</span>
                </label>
              ))}
            </fieldset>
            <Button variant="secondary" onClick={() => setFetched(fetchCaptures(records, identifier, picked))} disabled={!identifier || picked.length === 0}>
              Fetch Network Details
            </Button>
          </div>
          {services.length === 0 && <p className="text-secondary">This ticket has no service to fetch details for.</p>}
        </div>
      )}
      {fetched && (
        <div className="stack">
          <h3 className="caption-heading">Fetched for {fetched[0]?.identifier}</h3>
          {fetched.map((c) => (
            <Capture key={c.system} c={c} />
          ))}
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setFetched(null)}>Discard</Button>
            <Button onClick={() => void keep()} disabled={busy}>Save to Ticket</Button>
          </div>
        </div>
      )}
      {groups.length === 0 && !fetched && <EmptyState compact message="No network details saved on this ticket yet." />}
      {groups.map((g) => (
        <section key={g.identifier} className="stack">
          <h3 className="caption-heading">{g.identifier}</h3>
          {g.captures.map((c, i) => (
            <Capture key={`${c.system}-${c.retrievedAt}-${i}`} c={c} />
          ))}
        </section>
      ))}
    </div>
  );
}
