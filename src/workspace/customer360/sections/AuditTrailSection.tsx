import { DataTable } from '@vfq-it-stack/dxp-ui';
import { emptyListMessage, recordText, recordValue, useListFilters } from '../../shared/useListFilters';
import type { Customer360Data } from '../../../engines/customer360Engine';
import { OrdersSection } from './OrdersSection';
import { TicketsSection } from './TicketsSection';
import { InteractionsSection, CommunicationsSection, RecentActivitiesSection } from './MiscSections';

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="caption-heading mb-2">{children}</h3>;
}

/** Customer 360's "Audit Trail" tab. customer360-fields.json defines the
 * topic's one field as literally "Audit Trail (Orders, Contact, Account,
 * Activity, TT)" - so this tab is that combined drill-down: the field
 * change log (audit-trail.json, new) plus the former Orders, Tickets,
 * Interactions, Communications and Recent Activities tabs, each of which is
 * one of the five things that field names. */
export function AuditTrailSection({
  data,
  onTicketCreated,
  onInteractionLogged,
}: {
  data: Customer360Data;
  onTicketCreated: (ticket: Record<string, unknown>) => void;
  onInteractionLogged: (record: Record<string, unknown>) => void;
}) {
  const log = useListFilters(data.auditTrail as Record<string, unknown>[], {
    searchText: (r) => recordText(r, ['recordType', 'recordId', 'fieldModified', 'oldValue', 'newValue', 'changeBasis', 'employeeUser']),
    placeholder: 'Search the change log by record, field, value or user',
    filters: [
      { key: 'record', label: 'Record', value: (r) => recordValue(r, 'recordType') },
      { key: 'field', label: 'Field', value: (r) => recordValue(r, 'fieldModified') },
      { key: 'by', label: 'Changed By', value: (r) => recordValue(r, 'employeeUser') },
    ],
  });
  return (
    <div className="space-y-8">
      <section>
        <SectionTitle>Field Change Log</SectionTitle>
        {log.toolbar}
        <DataTable
          rows={log.rows}
          rowKey={(r) => String(r.auditId)}
          emptyMessage={emptyListMessage(log.narrowed, "No field changes on file for this customer's accounts or contacts.")}
          columns={[
            { key: 'timestamp', header: 'When' },
            { key: 'recordType', header: 'Record' },
            { key: 'recordId', header: 'Record ID' },
            { key: 'fieldModified', header: 'Field' },
            { key: 'oldValue', header: 'Old Value', render: (r) => <span>{r.oldValue ? String(r.oldValue) : '-'}</span> },
            { key: 'newValue', header: 'New Value' },
            { key: 'changeBasis', header: 'How', render: (r) => <span>{r.changeBasis ? String(r.changeBasis) : '-'}</span> },
            { key: 'employeeUser', header: 'Changed By' },
          ]}
        />
      </section>
      <section>
        <SectionTitle>Orders</SectionTitle>
        <OrdersSection data={data} />
      </section>
      <section>
        <TicketsSection data={data} onTicketCreated={onTicketCreated} />
      </section>
      <section>
        <InteractionsSection data={data} onLogged={onInteractionLogged} />
      </section>
      <section>
        <SectionTitle>Communications</SectionTitle>
        <CommunicationsSection data={data} />
      </section>
      <RecentActivitiesSection data={data} />
    </div>
  );
}
