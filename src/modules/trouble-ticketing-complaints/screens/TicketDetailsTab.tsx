import { Fragment } from 'react';
import { formatDateTime } from '../../../lib/format';
import { Input } from '@vfq-it-stack/dxp-ui';
import type { EntityKind } from '../../../engines/mockDataEngine';
import { issueFieldGroupsOf, ticketInformationRows } from './ticketDetailModel';
import { isTicketOwner, useCanChangeTicket } from './ticketPermissions';
import type { Ticket } from './ticketDetailModel';

interface Props {
  ticket: Ticket;
  updateRecord: (kind: EntityKind, key: string, id: string, patch: Record<string, unknown>) => Promise<unknown> | unknown;
}

export function TicketDetailsTab({ ticket, updateRecord }: Props) {
  const information = ticketInformationRows(ticket);
  const issueGroups = issueFieldGroupsOf(ticket);
  // The L3 Reference is changed only while the ticket is Not Solved or Assigned, by a role that may change the ticket, and only by the ticket's current owner; the save itself checks all three, not just the box.
  const canChange = useCanChangeTicket();
  const l3Editable = canChange && isTicketOwner(ticket) && (ticket.status === 'Not Solved' || ticket.status === 'Assigned');
  const saveL3 = (value: string) => {
    if (!l3Editable) return;
    void updateRecord('trouble-tickets', 'ticketId', ticket.ticketId, { l3Reference: value });
  };
  return (
    <dl className="pair-grid text-[length:var(--fs-body)]">
      <div><dt className="text-[length:var(--fs-caption)] text-fg">Issue</dt><dd className="text-fg">{ticket.actualIssue ?? '-'}</dd></div>
      <div><dt className="text-[length:var(--fs-caption)] text-fg">Priority</dt><dd className="text-fg">{ticket.priority}</dd></div>
      <div><dt className="text-[length:var(--fs-caption)] text-fg">Resolution Code</dt><dd className="text-fg">{ticket.resolutionCode ?? '-'}</dd></div>
      <div><dt className="text-[length:var(--fs-caption)] text-fg">Hashtags</dt><dd className="text-fg">{(ticket.hashtags ?? []).join(', ') || '-'}</dd></div>
      <div><dt className="text-[length:var(--fs-caption)] text-fg">SLA Target</dt><dd className="text-fg">{ticket.slaTargetHours ? `${ticket.slaTargetHours}h, due ${ticket.slaDueAt ? formatDateTime(ticket.slaDueAt) : '-'}` : '-'}</dd></div>
      <div><dt className="text-[length:var(--fs-caption)] text-fg">Reopen Count</dt><dd className="text-fg">{ticket.reopenCount ?? 0}</dd></div>
      {information.map((r) => (
        <div key={r.label} className={r.label === 'Ticket Description' ? 'col-span-2' : undefined}>
          <dt className="text-[length:var(--fs-caption)] text-fg">{r.label}</dt>
          <dd className="text-fg whitespace-pre-line">{r.value}</dd>
        </div>
      ))}
      {issueGroups.map((g) => (
        <Fragment key={g.title}>
          <div className="col-span-2">
            <dt className="caption-heading">{g.title}</dt>
          </div>
          {g.rows.map((r) => (
            <div key={`${g.title}-${r.label}`} className={r.label === 'Comments' ? 'col-span-2' : undefined}>
              <dt className="text-[length:var(--fs-caption)] text-fg">{r.label}</dt>
              <dd className="text-fg whitespace-pre-line">{r.value}</dd>
            </div>
          ))}
        </Fragment>
      ))}
      {ticket.category === 'Disconnection' && (
        <div><dt className="text-[length:var(--fs-caption)] text-fg">Resolution Code (Retention)</dt><dd className="text-fg">{ticket.retentionResolutionCode ?? '-'}</dd></div>
      )}
      <div className="col-span-2">
        <dt className="text-[length:var(--fs-caption)] text-fg mb-1">L3 Reference (RES-07 - editable by the owner while Not Solved or Assigned)</dt>
        <Input
          aria-label="L3 Reference"
          placeholder="External L3 ticket reference"
          value={ticket.l3Reference ?? ''}
          disabled={!l3Editable}
          onChange={(e) => saveL3(e.target.value)}
        />
      </div>
      {(ticket.escalations ?? []).length > 0 && (
        <div className="col-span-2">
          <dt className="text-[length:var(--fs-caption)] text-fg mb-1">Escalation History</dt>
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
