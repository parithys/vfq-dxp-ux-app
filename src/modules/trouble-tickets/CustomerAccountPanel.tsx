import { useState } from 'react';
import { Drawer } from '../../capabilities';
import type { Customer360Data } from '../../engines/customer360Engine';
import { canEditCustomerRecords } from '../../engines/agentPrivilegeEngine';
import { useVerificationGate } from '../../components/patterns/useVerificationGate';
import { useAppSelector } from '../../stores/hooks';
import { AccountEditDrawer } from '../../workspace/customer360/AccountEditDrawer';
import { PrimaryContactDrawer } from '../../workspace/customer360/PrimaryContactDrawer';
import { FieldAccessProvider } from '../../workspace/customer360/fieldAccess';
import { primaryContactOf } from '../../workspace/customer360/primaryContactModel';
import { C360AccountInformation } from '../../workspace/customer360/sections/C360AccountInformation';
import { C360ProductsServices } from '../../workspace/customer360/sections/C360ProductsServices';
import { DemographicEditDrawer } from '../../workspace/customer360/DemographicEditDrawer';
import { C360ContactIdentity } from '../../workspace/customer360/sections/C360ContactIdentity';
import { BillingProfileCheck } from './BillingProfileCheck';
import { accountCheckViewFor } from './customerAccountChecks';
import { useCustomerServices } from '../trouble-ticketing-complaints/screens/useCustomerMobileNumbers';

/**
 * Customer Account: the customer's Customer 360 Account Information, opened from a guided action's Check, above the Customer Snapshot. It reads the same records, with the same
 * field access, and edits through the same drawers (account status and credit limit, primary contact), behind the same customer verification and edit permission as Customer 360
 * - all without leaving the guide. An edit is shown here at once. A check mapped to a narrower view (see customerAccountChecks.ts) shows only that part of Customer 360.
 */
export function CustomerAccountPanel({ initial, actionText, msisdn, onClose }: { initial: Customer360Data; actionText: string; /** The line chosen in Service Selection, selected when the lines are shown. */ msisdn?: string; onClose: () => void }) {
  const view = accountCheckViewFor(actionText);
  const [edited, setEdited] = useState<Customer360Data | undefined>();
  const data = edited?.customer.customerId === initial.customer.customerId ? edited : initial;
  const setData = (change: (d: Customer360Data) => Customer360Data) => setEdited(change(data));
  const services = useCustomerServices(data.customer.customerId);
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const { requireVerification, gate } = useVerificationGate(data.customer.customerId, data.customer.name);
  const canEdit = canEditCustomerRecords(personaId);
  const [accountOpen, setAccountOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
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
        ) : view === 'contacts' ? (
          <FieldAccessProvider personaId={personaId} page="contact-identity">
            <C360ContactIdentity data={data} services={services} view="contacts" onEdit={canEdit ? () => requireVerification(() => setDemoOpen(true)) : undefined} />
          </FieldAccessProvider>
        ) : view === 'line-items' ? (
          <FieldAccessProvider personaId={personaId} page="products-services">
            <C360ProductsServices key={msisdn ?? ''} data={data} services={services} view="line-items" initialIdentifier={msisdn} />
          </FieldAccessProvider>
        ) : (
          <FieldAccessProvider personaId={personaId} page="account-info">
            <C360AccountInformation
              data={data}
              services={services}
              onEdit={canEdit ? () => requireVerification(() => setAccountOpen(true)) : undefined}
              onChangePrimaryContact={canEdit ? () => requireVerification(() => setContactOpen(true)) : undefined}
            />
          </FieldAccessProvider>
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
      <PrimaryContactDrawer
        key={`pc-${data.customer.customerId}-${contactOpen}`}
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        customerId={data.customer.customerId}
        billingProfileId={data.billingProfiles[0]?.billingProfileId as string | undefined}
        contacts={data.contacts as unknown as { contactRecordId: string; firstName?: string; middleName?: string; lastName?: string }[]}
        currentId={primaryContactOf(data.contacts, data.billingProfiles[0]?.primaryContactId)?.contactRecordId as string | undefined}
        onSaved={(c) =>
          setData((d) => ({
            ...d,
            billingProfiles: d.billingProfiles.map((bp, i) =>
              i === 0 ? { ...bp, primaryContactId: c.contactRecordId, billingContactName: [c.firstName, c.middleName, c.lastName].filter(Boolean).join(' ') } : bp,
            ),
          }))
        }
        onTicketCreated={addTicket}
      />
      <AccountEditDrawer
        key={`${data.customer.customerId}-${accountOpen}`}
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        customer={data.customer}
        account={data.accounts[0]}
        creditLimit={data.creditLimits[0] as { id?: string; creditLimitQar?: number; creditControlLimitQar?: number | null } | undefined}
        onSaved={(p) =>
          setData((d) => ({
            ...d,
            accounts: p.accountStatus ? d.accounts.map((a, i) => (i === 0 ? { ...a, status: p.accountStatus ?? a.status } : a)) : d.accounts,
            creditLimits:
              p.creditLimitQar !== undefined
                ? d.creditLimits.length
                  ? d.creditLimits.map((c, i) => (i === 0 ? { ...c, creditLimitQar: p.creditLimitQar, selectedCreditLimitQar: p.selectedCreditLimitQar } : c))
                  : [{ creditLimitQar: p.creditLimitQar, selectedCreditLimitQar: p.selectedCreditLimitQar }]
                : d.creditLimits,
          }))
        }
        onTicketCreated={addTicket}
      />
    </>
  );
}
