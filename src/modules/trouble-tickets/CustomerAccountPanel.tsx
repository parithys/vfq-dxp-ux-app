import { useState } from 'react';
import { Drawer } from '../../capabilities';
import type { Customer360Data } from '../../engines/customer360Engine';
import { canEditCustomerRecords } from '../../engines/agentPrivilegeEngine';
import { useVerificationGate } from '../../components/patterns/useVerificationGate';
import { useAppSelector } from '../../stores/hooks';
import { FieldAccessProvider } from '../../workspace/customer360/fieldAccess';
import { C360ProductsServices } from '../../workspace/customer360/sections/C360ProductsServices';
import { DemographicEditDrawer } from '../../workspace/customer360/DemographicEditDrawer';
import { C360ContactIdentity } from '../../workspace/customer360/sections/C360ContactIdentity';
import { BillingProfileCheck } from './BillingProfileCheck';
import { AccountFieldsCheck } from './AccountFieldsCheck';
import { accountCheckTargetFor, type AccountCheckTarget } from './customerAccountChecks';
import { useCustomerServices } from '../trouble-ticketing-complaints/screens/useCustomerMobileNumbers';

/**
 * Customer Account: the part of Customer 360 a guided action's Check, or a system check's link, is about, in a side drawer. It reads the same records, with the same
 * field access, and edits through the same drawers (account status and credit limit, primary contact), behind the same customer verification and edit permission as Customer 360
 * - all without leaving the guide. An edit is shown here at once. A check mapped to a narrower view (see customerAccountChecks.ts) shows only that part of Customer 360.
 */
export function CustomerAccountPanel({ initial, actionText, msisdn, onClose, target: forcedTarget }: { initial: Customer360Data; /** What the card was opened for: a guided action or a system check. */ actionText: string; /** What to show; by default what the action is mapped to. */ target?: AccountCheckTarget; /** The line chosen in Service Selection, selected when the lines are shown. */ msisdn?: string; onClose: () => void }) {
  const target = forcedTarget ?? accountCheckTargetFor(actionText);
  const view = target.view;
  const [edited, setEdited] = useState<Customer360Data | undefined>();
  const data = edited?.customer.customerId === initial.customer.customerId ? edited : initial;
  const setData = (change: (d: Customer360Data) => Customer360Data) => setEdited(change(data));
  const services = useCustomerServices(data.customer.customerId);
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const { requireVerification, gate } = useVerificationGate(data.customer.customerId, data.customer.name);
  const canEdit = canEditCustomerRecords(personaId);
  const [demoOpen, setDemoOpen] = useState(false);
  const addTicket = (ticket: Record<string, unknown>) => setData((d) => ({ ...d, tickets: [ticket, ...d.tickets] }));

  return (
    <>
      <Drawer open onClose={onClose} title="Customer Account" subtitle={`Checked for: ${actionText}`}>
        <div data-testid="customer-account">
        {view === 'billing-profile' ? (
          <FieldAccessProvider personaId={personaId} page="billing">
            <BillingProfileCheck
              data={data}
              selectedIdentifier={msisdn}
              onProfileSaved={(id, patch) => setData((d) => ({ ...d, billingProfiles: d.billingProfiles.map((bp) => (bp.billingProfileId === id ? { ...bp, ...patch } : bp)) }))}
            />
          </FieldAccessProvider>
        ) : view === 'contacts' || view === 'contact-information' ? (
          <FieldAccessProvider personaId={personaId} page="contact-identity">
            <C360ContactIdentity data={data} services={services} view={view === 'contacts' ? 'contacts' : 'contact-information'} onEdit={canEdit ? () => requireVerification(() => setDemoOpen(true)) : undefined} />
          </FieldAccessProvider>
        ) : view === 'line-items' ? (
          <FieldAccessProvider personaId={personaId} page="products-services">
            <C360ProductsServices key={msisdn ?? ''} data={data} services={services} view="line-items" initialIdentifier={msisdn} />
          </FieldAccessProvider>
        ) : (
          <AccountFieldsCheck targets={target.fields ?? []} data={data} services={services} service={services.find((x) => x.identifier === msisdn)} personaId={personaId} />
        )}
        </div>
      </Drawer>
      {gate}
      <DemographicEditDrawer
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        customer={data.customer}
        onSaved={(patch) => setData((d) => ({ ...d, customer: { ...d.customer, ...patch } }))}
        onTicketCreated={addTicket}
      />
    </>
  );
}
