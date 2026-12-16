import { Button, type TabItem, Tabs, WizardTitleBand } from '@vfq-it-stack/dxp-ui';
import { useNavigate } from '../../lib/router';
import { canUseFeature } from '../../engines/personaEngine';
import { useAppSelector } from '../../stores/hooks';
import { AssignNextButton, NewTicketButton, TicketsDashboard } from '../../modules/trouble-ticketing-complaints/screens/TicketsDashboard';
import { TicketApprovalQueue } from '../../modules/trouble-ticketing-complaints/screens/TicketApprovalQueue';

// Cross-customer ticket queue - the standalone counterpart to Customer 360's
// Tickets tab (same `trouble-tickets` records, unfiltered here vs. filtered
// there). Converted to a Tabs host (Screen 16 - Approval Queue & Ticket
// Review, 2026-09-30) mirroring OrdersWorkspace.tsx's identical two-tab
// structure exactly (own submitted-items view vs. the approval queue).
const TICKETS_TAB: TabItem = { key: 'tickets', label: 'Tickets', content: <TicketsDashboard padded={false} /> };
const APPROVAL_TAB: TabItem = { key: 'approval', label: 'Approval Queue', content: <TicketApprovalQueue padded={false} /> };

// The agent's own callbacks and to-dos (the Follow-Ups page), for the roles that may use the ticket dashboard it belongs to.
function FollowUpsButton() {
  const navigate = useNavigate();
  return <Button size="sm" variant="secondary" onClick={() => navigate('/trouble-ticketing-complaints/follow-ups')}>My Callback / Follow-Up</Button>;
}

export function SupportWorkspace() {
  // The Approval Queue is for the roles that hold it (`tickets.approval-queue`); any other sees the tickets only.
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const TABS = canUseFeature(personaId, 'tickets.approval-queue') ? [TICKETS_TAB, APPROVAL_TAB] : [TICKETS_TAB];
  return (
    <div className="p-8">
      {/* The same title band the guided journeys use (e.g. New Connection), so the two read as one height; page-bleed cancels this page's p-8. */}
      <div className="page-bleed mb-6">
        <WizardTitleBand title="Tickets & Support" titleAction={<>{canUseFeature(personaId, 'tickets.dashboard') && <FollowUpsButton />}<AssignNextButton /><NewTicketButton /></>} />
      </div>
      {/* A lone "Tickets" tab is not a choice, so the strip appears only for a role that also has the Approval Queue. */}
      {TABS.length > 1 ? <Tabs items={TABS} label="Support Views" /> : TICKETS_TAB.content}
    </div>
  );
}
