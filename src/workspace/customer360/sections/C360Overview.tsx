import type { ReactNode } from 'react';
import { QueryFlowCard } from '../queryFlow/QueryFlowCard';
import type { Customer360Data } from '../../../engines/customer360Engine';
import type { CustomerService } from '../../../engines/customerServicesEngine';
import { Panel } from './C360Kit';
import { IC } from './c360KitModel';
import { RevealValue } from '../fieldAccess';
import { useFieldAccess } from '../fieldAccessContext';
import { useAppSelector } from '../../../stores/hooks';
import { canRaiseTickets } from '../../../engines/agentPrivilegeEngine';
import { Link } from '../../../lib/router';

/** A label / value row; the value cell wraps and aligns right. */
function Row({ label, children, top }: { label: string; children: ReactNode; top?: boolean }) {
  const mode = useFieldAccess()(label);
  if (mode === 'hidden') return null;
  return (
    <div className={`spread py-2 text-[length:var(--fs-body)] ${top ? 'items-start' : 'items-center'}`}>
      <span className="text-fg-2 shrink-0">{label}</span>
      <span className="value-end min-w-0">{mode === 'drill-down' ? <RevealValue>{children}</RevealValue> : children}</span>
    </div>
  );
}

/**
 * The Overview tab: "How can we help today?" (the query flow, for a role that can raise tickets) and, for a secondary contact, whose account they are on.
 * The summary tiles and cards that used to follow (connections, account, services, billing, offers, activity, lead, alerts) are not shown here; each of
 * those lives on its own tab.
 */
export function C360Overview({ data, services, goToTab, onTicketCreated, queryFocus, hasTab }: { data: Customer360Data; services: CustomerService[]; goToTab?: (key: string) => void; onTicketCreated?: (ticket: Record<string, unknown>) => void; queryFocus?: number; hasTab?: (key: string) => boolean }) {
  const canCreateTicket = canRaiseTickets(useAppSelector((s) => s.persona.activePersonaId));

  return (
    <div className="space-y-4">
      {canCreateTicket && <QueryFlowCard data={data} services={services} onTicketCreated={onTicketCreated} focusSignal={queryFocus} goToTab={goToTab} hasTab={hasTab} />}

      <div className="fields-sm @2xl:grid-cols-2 @4xl:grid-cols-3 items-stretch">
        {/* A secondary contact: whose account they are on. One block per link - the primary contact (opens their Customer 360), the account, the billing profile and the services. */}
        {data.secondaryContactLinks.length > 0 && (
          <Panel icon={IC.users} title="Secondary Contact Of">
            <div className="space-y-4">
              {data.secondaryContactLinks.map((l) => (
                <div key={`${l.primaryCustomerId}-${l.accountId}`} className="divide-y divide-border-soft">
                  <Row label="Primary Contact">
                    <Link to={`/customer/${l.primaryCustomerId}`} className="link font-medium">
                      {l.primaryName ?? l.primaryCustomerId}
                    </Link>
                  </Row>
                  <Row label="Account">{l.accountId}</Row>
                  <Row label="Billing Profile" top>
                    <span className="block">
                      {l.billingProfileName ?? l.billingProfileId}
                      {l.billingProfileName && <span className="block caption-secondary">{l.billingProfileId}</span>}
                    </span>
                  </Row>
                  <Row label="Services" top>
                    <span className="block">{l.serviceIds.length > 0 ? l.serviceIds.join(', ') : '-'}</span>
                  </Row>
                </div>
              ))}
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
