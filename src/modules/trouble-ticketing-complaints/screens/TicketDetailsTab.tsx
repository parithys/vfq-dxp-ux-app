import { Fragment } from 'react';
import type { ReactNode } from 'react';
import { formatDateTime } from '../../../lib/format';
import { Input } from '@vfq-it-stack/dxp-ui';
import type { EntityKind } from '../../../engines/mockDataEngine';
import { SHOWN_ELSEWHERE, formatSpan, issueClassificationRows, issueFieldGroupsOf, slaPosition, ticketInformationRows } from './ticketDetailModel';
import { isTicketOwner, useCanChangeTicket } from './ticketPermissions';
import type { Ticket } from './ticketDetailModel';

interface Props {
  ticket: Ticket;
  /** Leads with the submitted classification, and leaves out what the page's other cards show and the query fields the ticket never had. */
  issueFirst?: boolean;
  /** The current time, for the SLA position. */
  now: number;
  updateRecord: (kind: EntityKind, key: string, id: string, patch: Record<string, unknown>) => Promise<unknown> | unknown;
}

// One list in the Overview card's style: the label at the left in the muted colour, the value at the right, a rule between rows. A long text (the description, comments) has its
// label above it instead, so a paragraph is not right-aligned.
const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="detail-row">
    <dt className="detail-row-label">{label}</dt>
    <dd className="detail-row-value">{children}</dd>
  </div>
);
const LongRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="detail-row-long">
    <dt className="detail-row-label detail-row-label-above">{label}</dt>
    <dd className="detail-row-text">{children}</dd>
  </div>
);

export function TicketDetailsTab({ ticket, issueFirst = false, now, updateRecord }: Props) {
  const sla = slaPosition(ticket, now);
  const information = ticketInformationRows(ticket).filter((r) => !issueFirst || (!SHOWN_ELSEWHERE.has(r.label) && (r.value !== '-' || r.label === 'Ticket Description')));
  const issueGroups = issueFieldGroupsOf(ticket);
  // The L3 Reference is changed only while the ticket is Not Solved or Assigned, by a role that may change the ticket, and only by the ticket's current owner; the save itself checks all three, not just the box.
  const canChange = useCanChangeTicket();
  const l3Editable = canChange && isTicketOwner(ticket) && (ticket.status === 'Not Solved' || ticket.status === 'Assigned');
  const saveL3 = (value: string) => {
    if (!l3Editable) return;
    void updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { l3Reference: value });
  };
  const isLong = (label: string) => label === 'Ticket Description' || label === 'Comments';
  return (
    <dl className="detail-grid text-[length:var(--fs-body)]">
      {issueFirst ? (
        issueClassificationRows(ticket).map((r) => <Row key={r.label} label={r.label}>{r.value}</Row>)
      ) : (
        <>
          <Row label="Issue">{ticket.actualIssue ?? '-'}</Row>
          <Row label="Priority">{ticket.priority}</Row>
        </>
      )}
      <Row label="Resolution Code">{ticket.resolutionCode ?? '-'}</Row>
      <Row label="Hashtags">{(ticket.hashtags ?? []).join(', ') || '-'}</Row>
      <Row label="SLA Duration">{sla.durationHours ? `${sla.durationHours}h` : '-'}</Row>
      <Row label="Target Due">{sla.dueAt ? formatDateTime(sla.dueAt) : '-'}</Row>
      <Row label={sla.finished ? 'Time Taken' : 'Elapsed Time / Ticket Age'}>{sla.elapsedMs === undefined ? '-' : formatSpan(sla.elapsedMs)}</Row>
      {!sla.finished && <Row label={sla.breached ? 'SLA Breach' : 'Remaining Time'}>{sla.remainingMs === undefined ? '-' : sla.breached ? `Breached ${formatSpan(-sla.remainingMs)} ago` : formatSpan(sla.remainingMs)}</Row>}
      <Row label="Reopen Count">{ticket.reopenCount ?? 0}</Row>
      {information.map((r) => (isLong(r.label) ? <LongRow key={r.label} label={r.label}>{r.value}</LongRow> : <Row key={r.label} label={r.label}>{r.value}</Row>))}
      {issueGroups.map((g) => (
        <Fragment key={g.title}>
          <div className="detail-group-head">
            <dt className="caption-heading">{g.title}</dt>
          </div>
          {g.rows.map((r) => (isLong(r.label) ? <LongRow key={`${g.title}-${r.label}`} label={r.label}>{r.value}</LongRow> : <Row key={`${g.title}-${r.label}`} label={r.label}>{r.value}</Row>))}
        </Fragment>
      ))}
      {ticket.category === 'Disconnection' && <Row label="Resolution Code (Retention)">{ticket.retentionResolutionCode ?? '-'}</Row>}
      <div className="detail-row-long">
        <dt className="detail-row-label detail-row-label-above">L3 Reference (RES-07 - editable by the owner while Not Solved or Assigned)</dt>
        <Input
          aria-label="L3 Reference"
          placeholder="External L3 ticket reference"
          value={ticket.l3Reference ?? ''}
          disabled={!l3Editable}
          onChange={(e) => saveL3(e.target.value)}
        />
      </div>
      {(ticket.escalations ?? []).length > 0 && (
        <div className="detail-row-long">
          <dt className="detail-row-label detail-row-label-above">Escalation History</dt>
          <ul className="bullet-list">
            {(ticket.escalations ?? []).map((e, i) => (
              <li key={i}>{e.reason} - {formatDateTime(e.escalatedAt)} by {e.escalatedBy}</li>
            ))}
          </ul>
        </div>
      )}
    </dl>
  );
}
