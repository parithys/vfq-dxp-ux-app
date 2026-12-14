import { badgeVariantFor } from '../../../lib/statusTone';
import { emptyListMessage, recordText, recordValue, useListFilters } from '../../shared/useListFilters';
import { useState } from 'react';
import { useNavigate } from '../../../lib/router';
import { DataTable, Badge, Button } from '@vfq-it-stack/dxp-ui';
import { TicketCreationModal, type NewTicketValue } from '../../../components/patterns/TicketCreationModal';
import { buildNewTicketRecord } from '../../../data/reference/ticketReferenceData';
import type { Customer360Data } from '../../../engines/customer360Engine';
import { currentAgentId } from '../../../stores/currentAgent';
import { useEntityOps } from '../../../services/entityHooks';

// Create Ticket and Track Ticket are the two real Support actions available
// from Customer 360 - both reuse the exact same TicketCreationModal/entity
// records the standalone Support workspace uses, just pre-scoped to this
// customer. Escalation/Complaints/Service Requests are ticket *categories*
// selected inside that same modal, not separate screens, so they aren't
// listed as distinct actions here.
export function TicketsSection({
  data,
  onTicketCreated,
}: {
  data: Customer360Data;
  /** Without this, a ticket created here would persist correctly but stay
   * invisible in this same table (and the header's Open Tickets count) until
   * the agent navigated away and back - data.tickets is Customer360Layout's
   * one-time fetch snapshot, not entityStore-reactive. */
  /** Without this, a ticket created here would persist correctly but stay
   * invisible in this same table (and the header's Open Tickets count) until
   * the agent navigated away and back - data.tickets is Customer360Layout's
   * one-time fetch snapshot, not entityStore-reactive. */
  onTicketCreated: (ticket: Record<string, unknown>) => void;
}) {
  const navigate = useNavigate();
  const createRecord = useEntityOps().createRecord;
  const [modalOpen, setModalOpen] = useState(false);
  const list = useListFilters(data.tickets as Record<string, unknown>[], {
    searchText: (r) => recordText(r, ['ticketId', 'category', 'actualIssue', 'priority', 'status']),
    placeholder: 'Search by ticket #, category or issue',
    filters: [
      { key: 'category', label: 'Category', value: (r) => recordValue(r, 'category') },
      { key: 'status', label: 'Status', value: (r) => recordValue(r, 'status') },
      { key: 'priority', label: 'Priority', value: (r) => recordValue(r, 'priority') },
    ],
  });

  const createTicket = async (value: NewTicketValue) => {
    const ticketId = `TT-${Date.now().toString().slice(-6)}`;
    const record = buildNewTicketRecord({ ticketId, ...value, createdBy: currentAgentId() });
    await createRecord('trouble-tickets', record);
    onTicketCreated(record);
    setModalOpen(false);
  };

  return (
    <div>
      <div className="row-between mb-3">
        <h3 className="caption-heading">Tickets</h3>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          Create Ticket
        </Button>
      </div>
      {list.toolbar}
      <DataTable
        rows={list.rows}
        rowKey={(r) => String(r.ticketId)}
        emptyMessage={emptyListMessage(list.narrowed, 'No tickets on file for this customer.')}
        onRowClick={(r) => navigate(`/trouble-ticketing-complaints/ticket-homepage?id=${r.ticketId}`)}
        columns={[
          { key: 'ticketId', header: 'Ticket #' },
          { key: 'category', header: 'Category' },
          { key: 'actualIssue', header: 'Issue' },
          { key: 'priority', header: 'Priority' },
          {
            key: 'status',
            header: 'Status',
            render: (r) => <Badge variant={badgeVariantFor(String(r.status))}>{String(r.status)}</Badge>,
          },
        ]}
      />
      <TicketCreationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={createTicket}
        initialCustomerId={data.customer.customerId}
      />
    </div>
  );
}
