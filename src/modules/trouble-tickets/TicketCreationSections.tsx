import { useState } from 'react';
import { CHEVRON_DOWN, CHEVRON_RIGHT, Icon } from '@vfq-it-stack/dxp-ui';
import { formatTime } from '../../lib/format';
import { IC } from '../../workspace/customer360/sections/c360KitModel';
import { Badge, Button, Card, DateInput, DateTimeInput, Input, Modal, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import type { ActionState, DuplicateAction } from './duplicateActionsModel';
import type { DuplicateResult } from '../../workspace/support/createTicketModel';
import type { TicketField, TroubleshootingEvidence } from './troubleshootingTypes';
import { isCallbackTimeField } from './ticketCreationModel';

/**
 * The duplicate check's result on the ticket creation screen (BRSD CRE-03.2, ASC-01): an open matching ticket stops the submit and is linked to its detail view, where it can be escalated with a
 * reason; one closed within the reopen window is pointed to for reopening.
 */
export function DuplicateNotices({ duplicates, reopenWindowDays, onView }: { duplicates: DuplicateResult; reopenWindowDays: number; onView: (ticketId: string) => void }) {
  return (
    <>
      {duplicates.open.length > 0 && (
        <div className="notice-warning p-3" role="alert">
          <p className="feature-line">A matching ticket already exists for this customer, so another cannot be created.</p>
          <ul className="stack">
            {duplicates.open.map((d) => (
              <li key={d.ticketId} className="row gap-3">
                <span className="font-semibold">{d.ticketId}</span>
                <Badge variant="filled-neutral">{d.status}</Badge>
                <Button variant="secondary" size="sm" onClick={() => onView(d.ticketId)}>
                  View Ticket
                </Button>
              </li>
            ))}
          </ul>
          <p className="caption-secondary mt-2">Open the ticket to escalate it with a reason.</p>
        </div>
      )}
      {duplicates.reopenable.length > 0 && duplicates.open.length === 0 && (
        <div className="notice-info p-3" role="status">
          <p className="feature-line">A matching ticket was closed in the last {reopenWindowDays} days. It can be reopened from the ticket.</p>
          <ul className="stack">
            {duplicates.reopenable.map((d) => (
              <li key={d.ticketId} className="row gap-3">
                <span className="font-semibold">{d.ticketId}</span>
                <Button variant="secondary" size="sm" onClick={() => onView(d.ticketId)}>
                  View Ticket
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

/**
 * What the ticket takes from the interaction (BRSD CRE-03.3 / 03.6): the probing questions and answers, the system checks, the guided actions and their outcomes, and the details fetched from the
 * external systems. It is read-only here and goes to the ticket as it is.
 */
export function TroubleshootingCaptured({ evidence }: { evidence: TroubleshootingEvidence }) {
  const checks = evidence.diagnostics?.results ?? [];
  const [shown, setShown] = useState<Record<string, boolean>>({});
  // Each part is a row like the customer snapshot's: its icon, its title and a chevron that opens it on its own.
  const row = (key: string, title: string, icon: string, count: number, empty: string, items: { q: string; a: string; tag?: string; at?: string; tone?: 'pass' | 'fail' }[]) => (
    <section key={key} className="divider-bottom">
      <div className="snapshot-row px-0">
        <button type="button" className="row gap-3 text-left focus-ring snapshot-row-button" aria-expanded={!!shown[key]} aria-controls={`ticket-evidence-${key}`} onClick={() => setShown({ ...shown, [key]: !shown[key] })}>
          <Icon path={icon} className="icon-md text-secondary" />
          <span className="title title-sm">{title} ({count})</span>
          <Icon path={shown[key] ? CHEVRON_DOWN : CHEVRON_RIGHT} className="icon-sm" />
        </button>
      </div>
      {/* The details start under the row's title: the icon (5 space units) and the gap (3) are skipped. */}
      <div id={`ticket-evidence-${key}`} className="snapshot-body px-0" hidden={!shown[key]}>
        {items.length === 0 ? (
          <p className="muted-body pl-8">{empty}</p>
        ) : items.some((i) => i.at) ? (
            <ol className="timeline timeline-under-icon mt-3" aria-label={title}>
              {items.map((i) => (
                <li key={i.q} className="timeline-item">
                  <span className={`timeline-dot timeline-dot-${i.tone ?? 'pass'}`} aria-hidden="true" />
                  <div className="timeline-body">
                    <span className="title title-sm">{i.q}</span>
                    <span className="row gap-2 mt-1">
                      {i.tag && <Badge variant="filled-neutral">{i.tag}</Badge>}
                      <span className="caption-secondary">{i.a}</span>
                    </span>
                  </div>
                  {i.at && <span className="caption-secondary shrink-0">{formatTime(i.at)}</span>}
                </li>
              ))}
            </ol>
          ) : (
            <dl className="detail-list pl-8">
              {items.map((i) => (
                <div key={i.q} className="detail-row flex-col gap-1">
                  <dt className="detail-row-label font-semibold text-fg">{i.q}</dt>
                  <dd className="detail-row-value font-normal text-left">{i.tag ? `${i.tag}: ${i.a}` : i.a}</dd>
                </div>
              ))}
            </dl>
        )}
      </div>
    </section>
  );
  return (
    <Card className="ticket-section p-5" aria-label="Troubleshooting Information">
      <h2 className="ticket-section-title">Troubleshooting Information</h2>
      <div>
        {row('probing', 'Customer Probing', IC.clipboard, evidence.probes.length, 'No probing answers were recorded.', evidence.probes.map((p) => ({ q: p.question, a: p.answer })))}
        {row('checks', 'System Checks', IC.shieldCheck, checks.length, 'No system checks were run.', checks.map((c) => ({ q: c.check, a: c.result, tag: c.status, at: evidence.diagnostics?.ranAt, tone: c.status === 'Fail' ? 'fail' : 'pass' })))}
        {row('guided', 'Guided Troubleshooting', IC.target, evidence.actions.length, 'No guided actions were recorded.', evidence.actions.map((a) => ({ q: a.action, a: a.reason ? (a.status === 'Completed' ? a.reason : `${a.status}: ${a.reason}`) : a.status })))}
      </div>
    </Card>
  );
}

/**
 * The details the issue's template asks for that the customer's records do not answer, and the customer's preferred callback time, each as its own entry. They are the lines of the Description:
 * what is typed here is written into it, and what is typed in it shows here. A mandatory one is marked; it is reported once the agent tries to submit.
 */
export function IssueSpecificDetails({ fields, values, errorOf, onChange, actualIssue }: { fields: TicketField[]; values: Record<string, string>; errorOf: (field: TicketField) => string | undefined; onChange: (id: string, value: string) => void; actualIssue?: string }) {
  if (fields.length === 0 && !actualIssue) return null;
  const control = (f: TicketField) => {
    const value = values[f.id] ?? '';
    const error = errorOf(f);
    // A date and a time (24-hour) chosen from the app's own pickers; kept as "2026-12-23 14:30" in the Description.
    if (f.type === 'datetime-local' || isCallbackTimeField(f)) {
      return <DateTimeInput label={f.label} required={f.required} error={error} value={value} onChange={(e) => onChange(f.id, e.target.value)} />;
    }
    if (f.type === 'textarea') return <Textarea label={f.label} required={f.required} rows={3} error={error} value={value} onChange={(e) => onChange(f.id, e.target.value)} />;
    if (f.type === 'yesno') return <Select label={f.label} required={f.required} error={error} value={value} placeholder="Select" onChange={(e) => onChange(f.id, e.target.value)} options={['Yes', 'No'].map((v) => ({ value: v, label: v }))} />;
    if (f.type === 'date') return <DateInput label={f.label} format="iso" required={f.required} error={error} value={value} onChange={(e) => onChange(f.id, e.target.value)} />;
    return <Input label={f.label} required={f.required} error={error} helperText={f.hint} value={value} onChange={(e) => onChange(f.id, e.target.value)} />;
  };
  return (
    <Card className="ticket-section p-5" aria-label="Issue-Specific Details">
      <h2 className="ticket-section-title">Issue-Specific Details</h2>
      {actualIssue && (
        <p className="body-text mb-4" data-testid="selected-actual-issue">
          <span className="text-muted">Actual Issue: </span>
          <strong>{actualIssue}</strong>
        </p>
      )}
      <div className="fields-2">
        {fields.map((f) => (
          <div key={f.id} className={f.type === 'textarea' ? 'col-span-full' : undefined}>
            {control(f)}
          </div>
        ))}
      </div>
      {fields.length === 0 && <p className="body-text text-muted">No issue-specific details are defined for this issue.</p>}
    </Card>
  );
}

export interface DuplicateRow {
  ticketId: string;
  status: string;
  msisdns?: string[];
  area?: string;
  category?: string;
  createdAt?: string;
  actions: Record<DuplicateAction, ActionState>;
}

const ACTIONS: { key: Exclude<DuplicateAction, 'open'>; label: string }[] = [
  { key: 'reopen', label: 'Reopen' },
  { key: 'edit', label: 'Edit' },
  { key: 'escalate', label: 'Escalate' },
];

/**
 * The duplicate-found dialog (P3 section 11): every matching ticket with what matched, and what may be done with it. Open, Reopen, Edit and Escalate take the agent to that ticket's own page, which runs
 * the action; an action that is not on offer is disabled and says why. Cancel Creation ends the new ticket; the existing one is not touched.
 */
export function DuplicateDialog({ open, blocking, rows, ageOf, onAct, onCancelCreation, onClose }: { open: boolean; blocking: boolean; rows: DuplicateRow[]; ageOf: (row: DuplicateRow) => string; onAct: (ticketId: string, action: DuplicateAction) => void; onCancelCreation: () => void; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={blocking ? 'A Matching Ticket Already Exists' : 'A Matching Ticket Was Closed Recently'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {blocking ? 'Review the Form' : 'Continue Creating'}
          </Button>
          <Button variant="secondary" onClick={onCancelCreation}>
            Cancel Creation
          </Button>
        </>
      }
    >
      <div className="stack">
        <p className="body-text">
          {blocking ? 'A new ticket cannot be created while one of these is open for the same customer, service and issue. Use the existing ticket instead.' : 'It can be reopened instead of raising a new ticket, or you can continue creating a new one.'}
        </p>
        {rows.map((r) => (
          <div key={r.ticketId} className="stack" role="group" aria-label={`Ticket ${r.ticketId}`}>
            <div className="row gap-3">
              <span className="font-semibold">{r.ticketId}</span>
              <Badge variant="filled-neutral">{r.status}</Badge>
              <span className="caption-secondary">{ageOf(r)}</span>
            </div>
            <p className="caption-secondary">{[r.category, r.area, r.msisdns?.length ? `MSISDN ${r.msisdns.join(', ')}` : undefined].filter(Boolean).join(' - ')}</p>
            <div className="cluster">
              <Button size="sm" onClick={() => onAct(r.ticketId, 'open')}>
                Open Existing Ticket
              </Button>
              {ACTIONS.map((a) => (
                <Button key={a.key} size="sm" variant="secondary" disabled={!r.actions[a.key].available} title={r.actions[a.key].reason} onClick={() => onAct(r.ticketId, a.key)}>
                  {a.label}
                </Button>
              ))}
            </div>
            {ACTIONS.filter((a) => !r.actions[a.key].available).map((a) => (
              <p key={a.key} className="caption-muted">{a.label} unavailable: {r.actions[a.key].reason}</p>
            ))}
          </div>
        ))}
      </div>
    </Modal>
  );
}
