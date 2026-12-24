import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { Ref } from 'react';
import { Badge, Button, Checkbox, EmptyState, Select } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { listEntities } from '../../../services/entityOps';
import { useSubmit } from '../../../hooks/useSubmit';
import { useEntityRecords } from '../../../services/entityHooks';
import { useTicketRules } from '../../../workspace/support/ticketRules';
import { bngBeforeAfter, fetchCaptures, groupByService, snapshotsOf, ticketServiceIdentifiers } from '../networkDetailsModel';
import type { BngRow, ExternalSystemRecord, NetworkCapture, NetworkSnapshot } from '../networkDetailsModel';
import type { Ticket } from './ticketDetailModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

interface Props {
  ticket: Ticket;
  terminal: boolean;
  /** Resolves to false when nothing was saved: what was fetched then stays, to be saved again. */
  save: (captures: NetworkCapture[]) => Promise<unknown> | void;
  fetchLabel?: string;
  ref?: Ref<NetworkDetailsHandle>;
}

export interface NetworkDetailsHandle {
  /** Brings the card into view and fetches for the ticket's service; with several, the agent chooses which first. */
  refetch: () => void;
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
export function TicketNetworkDetailsTab({ ticket, terminal, save, fetchLabel = 'Fetch Network Details', ref }: Props) {
  const rules = useTicketRules();
  const systems = rules?.externalSystems ?? [];
  const customers = (useEntityRecords('customers') ?? []) as unknown as { customerId: string; phone?: string }[];
  const phone = customers.find((c) => c.customerId === ticket.customerId)?.phone;
  const services = useMemo(() => ticketServiceIdentifiers(ticket, phone), [ticket, phone]);
  const [service, setService] = useState('');
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [fetched, setFetched] = useState<NetworkCapture[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [askService, setAskService] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // With several services none is chosen for the agent.
  const identifier = service || (services.length === 1 ? services[0] : '');
  const picked = chosen ?? systems;
  const toggle = (s: string) => setChosen(picked.includes(s) ? picked.filter((x) => x !== s) : [...picked, s]);
  const hasInteractionDetails = ((ticket as { externalSystemDetails?: unknown[] }).externalSystemDetails ?? []).length > 0;
  const groups = groupByService(ticket.networkDetails ?? []);

  // The systems are read again on every fetch. One that fails leaves what is on screen and what is saved as they were.
  const { run: runFetch, pending: fetching } = useSubmit(async () => {
    const records = await listEntities<ExternalSystemRecord>('external-system-data', { fresh: true });
    setFetched(fetchCaptures(records, identifier, picked));
  }, 'The network details could not be fetched. Please try again.');
  const fetchNow = async () => {
    setFailed(false);
    setFailed(!(await runFetch()));
  };
  const refetch = () => {
    root.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (fetching) return;
    if (identifier && picked.length > 0) {
      void fetchNow();
      return;
    }
    setAskService(true);
    root.current?.querySelector<HTMLElement>('[role="combobox"], input')?.focus({ preventScroll: true });
  };
  // Asked for as this section opens, before the list of systems has loaded: the request waits for it.
  const queued = useRef(false);
  useImperativeHandle(ref, () => ({
    refetch: () => {
      if (rules) refetch();
      else queued.current = true;
    },
  }));
  useEffect(() => {
    if (!rules || !queued.current) return;
    queued.current = false;
    refetch();
  });

  const keep = async () => {
    if (!fetched) return;
    setBusy(true);
    try {
      if ((await save(fetched)) !== false) setFetched(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack" ref={root}>
      {!terminal && (
        <div className="stack">
          <div className="wrap-loose gap-4 items-end">
            <div className="w-full">
              <Select label="Service" placeholder="Choose the MSISDN" error={askService && !identifier && services.length > 0 ? 'Choose the MSISDN to fetch for.' : undefined} value={identifier} onChange={(e) => setService(e.target.value)} options={services.map((s) => ({ value: s, label: toLocalMsisdn(s) }))} />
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
            <Button variant="secondary" onClick={() => void fetchNow()} disabled={fetching || !identifier || picked.length === 0}>
              {fetching ? 'Fetching…' : fetchLabel}
            </Button>
          </div>
          {services.length === 0 && <p className="text-secondary">This ticket has no service to fetch details for.</p>}
        </div>
      )}
      {failed && (
        <p role="alert" className="notice-danger p-3">
          The network details could not be fetched. Nothing on the ticket was changed: you can try again.
        </p>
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
      {groups.length === 0 && !fetched && <EmptyState compact message={hasInteractionDetails ? 'Nothing re-fetched yet. What was captured before the ticket is under Interaction Details.' : 'No network details saved on this ticket yet.'} />}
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
