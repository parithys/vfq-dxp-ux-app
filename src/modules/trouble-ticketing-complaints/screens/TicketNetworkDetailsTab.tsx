import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Checkbox, EmptyState, Select } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { listEntities } from '../../../services/entityOps';
import { useEntityRecords } from '../../../services/entityHooks';
import { useTicketRules } from '../../../workspace/support/ticketRules';
import { bngBeforeAfter, fetchCaptures, groupByService, snapshotsOf, ticketServiceIdentifiers } from '../networkDetailsModel';
import type { BngRow, ExternalSystemRecord, NetworkCapture, NetworkSnapshot } from '../networkDetailsModel';
import type { Ticket } from './ticketDetailModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

interface Props {
  ticket: Ticket;
  terminal: boolean;
  save: (captures: NetworkCapture[]) => Promise<unknown> | void;
}

/** What one system returned: its name and the fields, or that it returned nothing (unknown stays empty). */
function SystemData({ c }: { c: NetworkCapture }) {
  const entries = Object.entries(c.fields);
  return (
    <div className="stack">
      <Badge variant="info" className="self-start">{c.system}</Badge>
      {entries.length === 0 ? (
        <p className="text-secondary">{c.system} returned no data for this service.</p>
      ) : (
        <dl className="text-[length:var(--fs-body)]">
          {entries.map(([k, v]) => (
            <div key={k} className="detail-row">
              <dt className="detail-row-label">{k}</dt>
              <dd className="detail-row-value">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

/** One fetch as a card: Baseline (the first of the service, locked) or Comparison (a later one), its time and the systems asked, then what each system returned. The BNG data is left to the before / after block once there is one. */
function SnapshotCard({ snap, bngCompared, unsaved }: { snap: NetworkSnapshot; bngCompared: boolean; unsaved?: boolean }) {
  const shown = snap.captures.filter((c) => !(bngCompared && c.system === 'BNG' && Object.keys(c.fields).length > 0));
  return (
    <article className="snapshot-card" aria-label={snap.baseline ? 'Baseline snapshot' : 'Comparison snapshot'}>
      <div className="wrap-loose gap-2 items-center">
        <h4 className="font-semibold text-fg">{snap.baseline ? 'Baseline Snapshot' : 'Comparison Snapshot'}</h4>
        <Badge variant={snap.baseline ? 'info' : 'success'}>{snap.baseline ? `${snap.mode === 'Auto' ? 'Automatic' : 'Manual'} · Locked` : snap.mode === 'Auto' ? 'Automatic' : 'On Demand'}</Badge>
        {unsaved && <Badge variant="filled-neutral">Not Saved</Badge>}
      </div>
      <p className="caption-muted">{formatDateTime(snap.retrievedAt)} · {snap.captures.map((c) => c.system).join(' · ')}</p>
      {shown.map((c) => <SystemData key={c.system} c={c} />)}
    </article>
  );
}

/** The BNG session state of the baseline beside the latest comparison, field by field; a value that changed is bold. */
function BngBeforeAfter({ pair }: { pair: NonNullable<ReturnType<typeof bngBeforeAfter>> }) {
  const side = (title: string, at: string, pick: (r: BngRow) => string) => (
    <section className="compare-card" aria-label={`${title}, ${formatDateTime(at)}`}>
      <h5 className="caption-heading">{title} · {formatDateTime(at)}</h5>
      <dl className="compare-mono">
        {pair.rows.map((r) => (
          <div key={r.field} className="contents">
            <dt className="text-fg-2">{r.field}</dt>
            <dd className={r.changed ? 'font-bold text-fg' : 'text-fg'}>{pick(r)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
  return (
    <div className="stack">
      <h4 className="font-semibold text-fg">Before / After · BNG Session State</h4>
      <div className="compare-grid">
        {side('Baseline', pair.before.retrievedAt, (r) => r.before)}
        {side(pair.after.captures[0]?.mode === 'Auto' ? 'Automatic' : 'On Demand', pair.after.retrievedAt, (r) => r.after)}
      </div>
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
              <Select label="Service" value={identifier} onChange={(e) => setService(e.target.value)} options={services.map((s) => ({ value: s, label: toLocalMsisdn(s) }))} />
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
      {fetched && fetched.length > 0 && (() => {
        // The fetch is judged against what the ticket already holds for the service: with none, it becomes the baseline.
        const held = snapshotsOf(groups.find((g) => g.identifier === fetched[0].identifier)?.captures ?? []);
        const [fresh] = snapshotsOf(fetched, held.length);
        const pair = bngBeforeAfter([...held, fresh]);
        return (
          <div className="stack">
            <h3 className="caption-heading">Fetched for {toLocalMsisdn(fetched[0].identifier)}</h3>
            <SnapshotCard snap={fresh} bngCompared={!!pair} unsaved />
            {pair && <BngBeforeAfter pair={pair} />}
            <div className="actions-end">
              <Button variant="secondary" onClick={() => setFetched(null)}>Discard</Button>
              <Button onClick={() => void keep()} disabled={busy}>Save to Ticket</Button>
            </div>
          </div>
        );
      })()}
      {groups.length === 0 && !fetched && <EmptyState compact message="No network details saved on this ticket yet." />}
      {groups.map((g) => {
        const snaps = snapshotsOf(g.captures);
        const pair = bngBeforeAfter(snaps);
        return (
          <section key={g.identifier} className="stack">
            <h3 className="caption-heading">{toLocalMsisdn(g.identifier)}</h3>
            {snaps.map((snap) => <SnapshotCard key={snap.retrievedAt} snap={snap} bngCompared={!!pair} />)}
            {pair && <BngBeforeAfter pair={pair} />}
          </section>
        );
      })}
    </div>
  );
}
