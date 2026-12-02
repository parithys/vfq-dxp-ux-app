import { PageHeader, type TabItem, Tabs } from '@vfq-it-stack/dxp-ui';
import { canUseFeature } from '../../engines/personaEngine';
import { useAppSelector } from '../../stores/hooks';
import { TicketsDashboard } from '../../modules/trouble-ticketing-complaints/screens/TicketsDashboard';
import { TicketApprovalQueue } from '../../modules/trouble-ticketing-complaints/screens/TicketApprovalQueue';

// Cross-customer ticket queue - the standalone counterpart to Customer 360's
// Tickets tab (same `trouble-tickets` records, unfiltered here vs. filtered
// there). Converted to a Tabs host (Screen 16 - Approval Queue & Ticket
// Review, 2026-09-30) mirroring OrdersWorkspace.tsx's identical two-tab
// structure exactly (own submitted-items view vs. the approval queue).
const TICKETS_TAB: TabItem = { key: 'tickets', label: 'Tickets', content: <TicketsDashboard padded={false} /> };
const APPROVAL_TAB: TabItem = { key: 'approval', label: 'Approval Queue', content: <TicketApprovalQueue padded={false} /> };

export function SupportWorkspace() {
  // The Approval Queue is for the roles that hold it (`tickets.approval-queue`); any other sees the tickets only.
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const TABS = canUseFeature(personaId, 'tickets.approval-queue') ? [TICKETS_TAB, APPROVAL_TAB] : [TICKETS_TAB];
  return (
    <div className="p-8">
      <PageHeader title={<>Support</>} />
      <Tabs items={TABS} label="Support Views" />
    </div>
  );
}
