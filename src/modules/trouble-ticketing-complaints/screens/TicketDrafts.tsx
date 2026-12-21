import { useState } from 'react';
import { Button, Card, Checkbox, DataTable, Modal, formatDateTime } from '@vfq-it-stack/dxp-ui';
import type { ComponentProps } from 'react';
import { Link } from '../../../lib/router';
import { useAction } from '../../../stores/hooks';
import { notificationActions } from '../../../stores/notificationSlice';
import { useEntityOps } from '../../../services/entityHooks';
import { storageKeyOfDraft } from '../../../workspace/support/ticketDraftModel';
import type { TicketDraftRecord } from '../../../workspace/support/ticketDraftModel';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

const DETAIL_PATH = '/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications';

type Columns = ComponentProps<typeof DataTable<TicketDraftRecord>>['columns'];

/**
 * Draft Tickets: the tickets the agent saved with Save and Exit and has not yet submitted. Continue reopens the Create Ticket page with every value as it was left (the
 * page reads the saved values as it opens); Discard removes the draft after asking.
 */
export function TicketDrafts({ drafts, loading }: { drafts: TicketDraftRecord[]; loading?: boolean }) {
  const ops = useEntityOps();
  const pushToast = useAction(notificationActions.pushToast);
  // Bulk selection, as on the tickets table: a box on each row, Select All in the header, and a bar with the count once any is chosen.
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  // A draft that no longer exists (saved over, submitted, discarded elsewhere) cannot stay selected.
  const chosen = drafts.filter((d) => selected.has(d.draftId));
  const allOn = drafts.length > 0 && chosen.length === drafts.length;
  const toggle = (id: string, on: boolean) => setSelected((cur) => { const next = new Set(cur); if (on) next.add(id); else next.delete(id); return next; });
  const toggleAll = (on: boolean) => setSelected(on ? new Set(drafts.map((d) => d.draftId)) : new Set());
  const discardSelected = async () => {
    const targets = chosen;
    await Promise.all(targets.map((d) => ops.removeRecord('ticket-drafts', 'draftId', d.draftId)));
    try {
      targets.forEach((d) => sessionStorage.removeItem(storageKeyOfDraft(d)));
    } catch {
      /* nothing kept */
    }
    setSelected(new Set());
    setBulkOpen(false);
    pushToast('info', `${targets.length} ${targets.length === 1 ? 'draft was' : 'drafts were'} discarded.`);
  };

  return (
    <div className="ticket-drafts">
      {chosen.length > 0 && (
        <Card className="row mb-3 p-3">
          <span className="body-text">{chosen.length} selected</span>
          <Button variant="secondary" size="sm" onClick={() => setBulkOpen(true)}>Discard Selected ({chosen.length})</Button>
        </Card>
      )}
      <DataTable<TicketDraftRecord>
        columns={([
          {
            key: 'select',
            // Select All sits in the column's own header cell (dxp-ui types `header` as a string but renders what it is given for a column that is not sortable, see LIBRARY_GAPS.md).
            header: (
              <Checkbox
                className="align-[1px]"
                aria-label="Select all draft tickets"
                checked={allOn ? true : chosen.length > 0 ? 'indeterminate' : false}
                disabled={drafts.length === 0}
                onCheckedChange={(c) => toggleAll(c === true)}
              />
            ) as unknown as string,
            sortable: false,
            cellClassName: '!pr-0 min-w-14 w-14',
            render: (d: TicketDraftRecord) => (
              <Checkbox className="align-[1px]" aria-label={`Select draft ${d.draftId}`} checked={selected.has(d.draftId)} onCheckedChange={(c) => toggle(d.draftId, c === true)} onClick={(e) => e.stopPropagation()} />
            ),
          },
          { key: 'draftId', header: 'Draft Number', render: (d: TicketDraftRecord) => <Link className="link-truncate font-semibold" to={`${DETAIL_PATH}?id=${encodeURIComponent(d.draftId)}`}>{d.draftId}</Link> },
          { key: 'customerName', header: 'Customer Name', render: (d: TicketDraftRecord) => <Link className="link-truncate" to={`/customer/${d.customerId}`}>{d.customerName}</Link> },
          { key: 'issueName', header: 'Issue' },
          { key: 'serviceType', header: 'Service Type' },
          {
            key: 'msisdns',
            header: 'MSISDNs',
            sortable: false,
            render: (d: TicketDraftRecord) => (d.msisdns.length ? d.msisdns.map((m) => <span key={m} className="block">{toLocalMsisdn(m)}</span>) : <span className="text-muted">None</span>),
          },
          { key: 'savedAt', header: 'Last Saved', sortValue: (d: TicketDraftRecord) => d.savedAt, render: (d: TicketDraftRecord) => formatDateTime(d.savedAt) },
        ] as Columns)}
        rows={drafts}
        rowKey={(d) => d.draftId}
        emptyMessage="No draft tickets."
        loading={loading}
      />
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Discard Selected Drafts"
        subtitle={`${chosen.length} ${chosen.length === 1 ? 'draft' : 'drafts'}`}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setBulkOpen(false)}>Keep Drafts</Button>
            <Button onClick={() => void discardSelected()}>Discard Selected ({chosen.length})</Button>
          </div>
        }
      >
        <div className="stack gap-3">
          <div className="notice-warning p-3">Discarding removes these drafts and everything entered on them. This cannot be undone.</div>
          <ul className="caption-secondary">
            {chosen.map((d) => (
              <li key={d.draftId}>{d.draftId} · {d.issueName}</li>
            ))}
          </ul>
        </div>
      </Modal>
    </div>
  );
}
