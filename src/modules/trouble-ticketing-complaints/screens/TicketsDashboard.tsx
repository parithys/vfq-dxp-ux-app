import { useRestrictedCustomers } from '../../../hooks/useRestrictedCustomers';
import { badgeVariantFor, isSlaStopped } from '../../../lib/statusTone';
import { Badge, Button, Card, Checkbox, DataTable, ErrorBanner, PageHeader, SearchField, DateInput, Select, TabStrip, Tooltip } from '@vfq-it-stack/dxp-ui';
import { Pagination, usePagination } from '../../../capabilities';
import { useNavigate, useSearchParams } from '../../../lib/router';
import { useMemo, useState } from 'react';
import { notificationActions } from '../../../stores/notificationSlice';
import { downloadCsv } from '../../../engines/csvExport';
import { downloadPdf } from '../../../engines/pdfExport';
import { TicketExportMenu } from './TicketExportMenu';
import { TicketCreationModal } from '../../../components/patterns/TicketCreationModal';
import type { NewTicketValue } from '../../../components/patterns/TicketCreationModal';
import { TICKET_QUEUES, TICKET_STATUSES, buildNewTicketRecord } from '../../../data/reference/ticketReferenceData';
import { canReassignTicketQueue } from '../../../engines/agentPrivilegeEngine';
import { useTicketSlaEscalationSweep } from '../slaEscalationSweep';
import { ticketServiceIdentifiers } from '../networkDetailsModel';
import { callbackCounts, followUpRows } from '../ticketCallbackModel';
import { agentIndicators, canReassignTo, createdWithin, hasCriteria, matchesTicketNumber, createdByPeriod, matchesIndicator, type IndicatorKey, managementCounts, nextTicketFor, rankBy, slaRagOf, slaRemainingText, workloadByAgent } from '../ticketDashboardModel';
import { useAction, useAppSelector } from '../../../stores/hooks';
import { canPerformFeature } from '../../../engines/personaEngine';
import { currentAgentId } from '../../../stores/currentAgent';
import { useEntityError, useEntityOps, useEntityRecords, useKindPending } from '../../../services/entityHooks';

const CURRENT_AGENT = 'Current Agent';
/** How an assignee reads on this page: the signed-in agent's own tickets say "You" (the record, the filters and the CSV keep the stored name). */
const assigneeLabel = (a: string): string => (a === CURRENT_AGENT ? 'You' : a);
const TICKETS_PER_PAGE = 20;

interface Activity {
  type: 'Manual' | 'Auto';
  description: string;
  createdAt: string;
  createdBy: string;
  open: boolean;
  callback?: { at: string; status: 'Scheduled' | 'Done' | 'Attempted' | 'Missed' };
}
interface Ticket {
  ticketId: string;
  customerId: string;
  customerName?: string;
  status: string;
  category: string;
  actualIssue?: string;
  queue: string;
  priority: string;
  createdAt?: string;
  createdBy?: string;
  resolutionCode?: string | null;
  assignedTo?: string | null;
  assignedAt?: string | null;
  slaDueAt?: string;
  escalations?: { escalatedBy: string }[];
  activities?: Activity[];
  closedAt?: string | null;
  approvalDecision?: string | null;
  /** The numbers the ticket names (its MSISDNs, else its service details, else the customer's own), for the search. */
  numbers?: string[];
  msisdns?: string[];
  serviceDetails?: { msisdn: string }[];
  /** The approver who decided (set when a ticket is rejected). */
  approvalDecidedBy?: string | null;
}

/** The Priority LOV's own values ("1-ASAP" ... "4-Low"), each with a filled (tinted) tone; a value outside the list gets the neutral one and shows as written. */
const PRIORITY_TONE: Record<string, 'tag-red' | 'tag-amber' | 'tag-violet' | 'filled-neutral'> = { '1-ASAP': 'tag-red', '2-High': 'tag-amber', '3-Medium': 'tag-violet', '4-Low': 'filled-neutral' };

/** The priority as its number on a coloured badge, with the full value on hover (and for screen readers). */
function PriorityBadge({ priority }: { priority: string }) {
  const rank = /^(\d+)-/.exec(priority)?.[1];
  if (!rank) return <>{priority}</>;
  return (
    <Tooltip content={priority} placement="top">
      <Badge variant={PRIORITY_TONE[priority] ?? 'filled-neutral'}>
        <span aria-hidden="true">{rank}</span>
        <span className="sr-only">{priority}</span>
      </Badge>
    </Tooltip>
  );
}

const RAG_BADGE = { Red: 'danger', Amber: 'warning', Green: 'success' } as const;
const ragVariant = (t: Ticket): 'success' | 'warning' | 'danger' | 'filled-neutral' => {
  const rag = slaRagOf(t);
  return rag ? RAG_BADGE[rag] : 'filled-neutral';
};

// SCR-211: Tickets Dashboard. Extended per the Trouble Ticket BRSD gap
// analysis (2026-09-11) to close MPRA_001_VEW-01/02/03/06 (list filters,
// Excel export, My/All Trouble Tickets views, RAG status indicator) and
// ESC-09 ("escalated to me" filter) - "My Team's Trouble Tickets" is not
// modelled since no team-roster entity exists anywhere in this app to
// resolve it from; only the two views this schema can actually support
// (My / All) are built, rather than a fabricated team grouping.
interface TicketsDashboardProps {
  /** False when embedded in a parent that already provides padding
   * (SupportWorkspace's Tabs) - mirrors OrderApprovalQueue/MySalesOrders'
   * own `padded` prop convention. */
  /** False when embedded in a parent that already provides padding
   * (SupportWorkspace's Tabs) - mirrors OrderApprovalQueue/MySalesOrders'
   * own `padded` prop convention. */
  padded?: boolean;
}

/** Starts a new ticket (customer search first). Shown only to a role whose Tickets dashboard grant allows Create. */
export function NewTicketButton() {
  const navigate = useNavigate();
  const persona = useAppSelector((s) => s.persona.activePersonaId);
  if (!canPerformFeature(persona, 'tickets.dashboard', 'Create')) return null;
  // size="sm" (32px) fits inside the header's 36px title line; the default 42px button would make this band taller than every other title band.
  return <Button size="sm" onClick={() => navigate('/customer-search', { state: { newTicket: true } })}>Create New Ticket</Button>;
}

/**
 * "Assign Next Ticket to Me" (BRSD TT-001-ASG-03), in the page header: the highest-priority assignable ticket is assigned exactly as the single and bulk
 * assign do. Like the ungated single assign-to-me, any role that can raise a ticket (Create or above) has it.
 */
export function AssignNextButton() {
  const persona = useAppSelector((s) => s.persona.activePersonaId);
  const allTickets = (useEntityRecords('trouble-tickets') ?? []) as unknown as Ticket[];
  const guard = useRestrictedCustomers();
  const { visible: tickets } = guard.filter(allTickets, (t) => t.customerId);
  const updateRecord = useEntityOps().updateRecord;
  const pushToast = useAction(notificationActions.pushToast);
  if (!canPerformFeature(persona, 'tickets.dashboard', 'Create')) return null;
  const assignNext = async () => {
    const next = nextTicketFor(tickets);
    if (!next) {
      pushToast('info', 'No unassigned ticket is waiting.');
      return;
    }
    const t = tickets.find((x) => x.ticketId === next.ticketId) as Ticket;
    await updateRecord('trouble-tickets', 'ticketId', t.ticketId, {
      assignedTo: CURRENT_AGENT,
      assignedAt: new Date().toISOString(),
      status: t.status === 'Not Solved' ? 'Assigned' : t.status,
      activities: [...(t.activities ?? []), { type: 'Auto', description: `Ticket assigned to ${CURRENT_AGENT} (assign next ticket).`, createdAt: new Date().toISOString(), createdBy: CURRENT_AGENT, open: false }],
    });
    pushToast('success', `${t.ticketId} (${t.priority}) assigned to you.`);
  };
  return <Button size="sm" variant="secondary" onClick={assignNext}>Assign Next Ticket to Me</Button>;
}

const ALL = '__all__';
/** A filter Select's props: an explicit "All ..." option is the default (the design system's Select shows no placeholder), and picking it clears the filter. */
const filterProps = (value: string, set: (v: string) => void, allLabel: string, options: { value: string; label: string }[]) => ({
  value: value || ALL,
  onChange: (e: { target: { value: string } }) => set(e.target.value === ALL ? '' : e.target.value),
  options: [{ value: ALL, label: allLabel }, ...options],
});

type Scope = 'all' | 'queues' | 'created' | 'rejected' | 'escalated';
/** The page's tabs: My Tickets (all of mine) and its four parts, then every ticket last. The tab keys are the scope keys, with 'every' for the whole list and 'all' for all of mine. */
type PageTab = 'every' | Scope;
const SCOPES: { key: Scope; label: string }[] = [
  { key: 'all', label: 'My Tickets' },
  { key: 'queues', label: 'My Queues' },
  { key: 'created', label: 'Created by Me' },
  { key: 'rejected', label: 'Rejected by Me' },
  { key: 'escalated', label: 'Escalated to Me' },
];

/** What each tab lists. My Tickets is what I created or am responsible for (assigned to me), each ticket once. My Queues is what is assigned to me, Created by Me what I raised (whoever owns it now), Rejected by Me what I rejected as approver, Escalated to Me every escalated ticket. */
function inScope(t: { assignedTo?: string | null; createdBy?: string; status: string; approvalDecision?: string | null; approvalDecidedBy?: string | null }, scope: Scope, me: string | undefined): boolean {
  const owned = t.assignedTo === CURRENT_AGENT;
  const created = !!me && t.createdBy === me;
  const escalated = t.status === 'Escalate';
  const rejected = !!me && t.approvalDecision === 'Rejected' && t.approvalDecidedBy === me;
  return scope === 'queues' ? owned : scope === 'created' ? created : scope === 'rejected' ? rejected : scope === 'escalated' ? escalated : owned || created;
}

export function TicketsDashboard({ padded = true }: TicketsDashboardProps) {
  const navigate = useNavigate();
  const allTickets = (useEntityRecords('trouble-tickets') ?? []) as unknown as Ticket[];
  // Tickets of a protected-segment customer this role may not see are left out (and counted), never drawn; nothing is listed until customers are known.
  const guard = useRestrictedCustomers();
  const customers = (useEntityRecords('customers') ?? []) as unknown as { customerId: string; name?: string; phone?: string }[];
  const nameOf = new Map(customers.map((c) => [c.customerId, c.name]));
  const phoneOf = new Map(customers.map((c) => [c.customerId, c.phone]));
  const tickets = guard.filter(allTickets, (t) => t.customerId).visible.map((t) => ({ ...t, customerName: nameOf.get(t.customerId) ?? t.customerId, numbers: ticketServiceIdentifiers(t, phoneOf.get(t.customerId)) }));
  const loading = useKindPending('trouble-tickets'); // true until the list has arrived, so the table never flashes "empty" first
  const loadError = useEntityError('trouble-tickets');
  const createRecord = useEntityOps().createRecord;
  const updateRecord = useEntityOps().updateRecord;
  const pushToast = useAction(notificationActions.pushToast);
  // Opened from a customer (Customer 360 actions): the creation form is already open for that customer.
  const [params] = useSearchParams();
  const [modalOpen, setModalOpen] = useState(params.get('create') === '1');
  const createForCustomer = params.get('customerId') ?? undefined;
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [tab, setTab] = useState<PageTab>('all');
  // Within My Tickets: all of mine, the ones in my queue (assigned to me), the ones I created, the escalated ones.
  const [typeFilter, setTypeFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [slaFilter, setSlaFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  // A headline card chosen as the filter (its count is the list it opens).
  const [indicator, setIndicator] = useState<IndicatorKey | ''>('');
  const me = useAppSelector((s) => s.auth.profile?.userId); // the signed-in agent, read reactively (a createdBy match needs a real id)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkQueue, setBulkQueue] = useState('');
  // What the role's Tickets dashboard grant allows: a ticket is raised at Create, changed in bulk at Edit; below that the lists are read-only.
  const dashboardPersona = useAppSelector((s) => s.persona.activePersonaId);
  const canBulkChange = canPerformFeature(dashboardPersona, 'tickets.dashboard', 'Edit');
  // The management view (BRSD VEW-07) is for the roles holding the dashboard at Full (Supervisor, Manager/Approver, Complaints); agents never see it.
  const isManagement = canPerformFeature(dashboardPersona, 'tickets.dashboard', 'Full');
  useTicketSlaEscalationSweep();

  const counts = tickets.reduce<Record<string, number>>((acc, t) => {
    acc[t.status] = (acc[t.status] ?? 0) + 1;
    return acc;
  }, {});

  // What each My Tickets filter holds (before the search and the other filters), so the tab shows how many it would list.
  const scopeCounts = SCOPES.reduce((acc, o) => ({ ...acc, [o.key]: tickets.filter((t) => inScope(t, o.key, me)).length }), {} as Record<Scope, number>);

  // Tickets this agent created, whoever owns them now: creator and owner are separate fields, so a ticket handed to another agent stays here.
  const matching = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (tab !== 'every' && !inScope(t, tab, me)) return false;
      if (typeFilter && t.category !== typeFilter) return false;
      if (assigneeFilter && t.assignedTo !== assigneeFilter) return false;
      if (statusFilter && t.status !== statusFilter) return false;
      if (priorityFilter && t.priority !== priorityFilter) return false;
      if (!createdWithin(t.createdAt, dateFrom, dateTo)) return false;
      if (q && !(t.ticketId.toLowerCase().includes(q) || (t.customerName ?? '').toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || (t.actualIssue ?? '').toLowerCase().includes(q) || matchesTicketNumber(t.numbers ?? [], q))) {
        return false;
      }
      return true;
    });
  }, [tickets, search, statusFilter, priorityFilter, typeFilter, assigneeFilter, dateFrom, dateTo, tab, me]);
  // The SLA position reads the clock (BR-349), so it is applied outside the memo above.
  const bySla = slaFilter ? matching.filter((t) => slaRagOf(t) === slaFilter) : matching;
  const retrieved = indicator ? bySla.filter((t) => matchesIndicator(t, indicator, CURRENT_AGENT)) : bySla;
  // All Tickets is an on-demand search: nothing is listed (or exported) until the agent searches or applies a filter. The other tabs list their own tickets as before.
  const searched = hasCriteria({ search, from: dateFrom, to: dateTo, status: statusFilter, priority: priorityFilter, category: typeFilter, sla: slaFilter, assignee: assigneeFilter, indicator });
  const filtered = tab === 'every' && !searched ? [] : retrieved;
  const paging = usePagination(filtered, TICKETS_PER_PAGE);
  const indicators = agentIndicators(tickets, CURRENT_AGENT);
  // Choosing a card lists exactly the tickets it counts: the other filters are cleared so the list and the count agree; choosing it again clears it.
  const pickIndicator = (key: IndicatorKey) => {
    const next = indicator === key ? '' : key;
    setIndicator(next);
    if (next) {
      setTab('every');
      setSearch('');
      setStatusFilter('');
      setPriorityFilter('');
      setTypeFilter('');
      setAssigneeFilter('');
      setSlaFilter('');
      setDateFrom('');
      setDateTo('');
      requestAnimationFrame(() => document.querySelector('[aria-label="Ticket Views"]')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    }
  };
  const callbacks = callbackCounts(tickets.filter((t) => t.assignedTo === CURRENT_AGENT));
  const todoCount = followUpRows(tickets.filter((t) => t.assignedTo === CURRENT_AGENT)).filter((r) => r.view === 'todo').length;
  const mgmt = managementCounts(tickets);
  const trend = createdByPeriod(tickets);
  const byAgent = workloadByAgent(tickets);
  const topIssues = rankBy(tickets, (t) => t.actualIssue);
  const topResolutions = rankBy(tickets, (t) => t.resolutionCode);
  // Issue trends grouped by Trouble Ticket category: every category that has tickets, the busiest first.
  const byCategory = rankBy(tickets, (t) => t.category, Infinity);

  // Drops selections that scrolled out of the current filter/search rather
  // than carrying them along invisibly - there's no existing selection
  // precedent anywhere else in this codebase to follow here (research
  // confirmed this is the first row-selection UI in the app).
  const filteredIds = filtered.map((t) => t.ticketId).join(',');
  const [prevFilteredIds, setPrevFilteredIds] = useState(filteredIds);
  if (prevFilteredIds !== filteredIds) {
    setPrevFilteredIds(filteredIds);
    const visible = new Set(filteredIds ? filteredIds.split(',') : []);
    setSelectedIds((prev) => {
      const next = new Set([...prev].filter((id) => visible.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }

  // Select All (in the table header) covers the tickets on the page being shown; the box is partly ticked when only some of them are selected.
  const pageIds = paging.slice.map((t) => t.ticketId);
  const pageSelected = pageIds.filter((id) => selectedIds.has(id)).length;
  const toggleAllOnPage = (checked: boolean) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of pageIds) {
        if (checked) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  const toggleSelected = (ticketId: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(ticketId);
      else next.delete(ticketId);
      return next;
    });
  };

  const addBulkActivity = (ticket: Ticket, description: string): Activity[] => [
    ...(ticket.activities ?? []),
    { type: 'Auto', description, createdAt: new Date().toISOString(), createdBy: CURRENT_AGENT, open: false },
  ];

  // Reuses assignToMe's exact rule from TicketDetail.tsx (unassigned + not
  // terminal -> assign to CURRENT_AGENT, Not Solved -> Assigned) and its
  // ungated-ness - single-ticket assign has no capability gate today, so
  // bulk stays consistent rather than introducing a new, unevidenced one.
  const bulkAssign = async () => {
    const targets = filtered.filter((t) => selectedIds.has(t.ticketId));
    const terminal = (t: Ticket) => isSlaStopped(t.status);
    const eligible = targets.filter((t) => !t.assignedTo && !terminal(t));
    await Promise.all(
      eligible.map((t) =>
        updateRecord('trouble-tickets', 'ticketId', t.ticketId, {
          assignedTo: CURRENT_AGENT,
          assignedAt: new Date().toISOString(),
          status: t.status === 'Not Solved' ? 'Assigned' : t.status,
          activities: addBulkActivity(t, `Ticket assigned to ${CURRENT_AGENT} (bulk action).`),
        })
      )
    );
    const skipped = targets.length - eligible.length;
    pushToast('success', `Assigned ${eligible.length} of ${targets.length} selected ticket(s)${skipped ? ` (${skipped} skipped - already assigned or terminal)` : ''}.`);
  };

  // Bulk Reassign Queue: the single ticket's Reassign Queue (same capability, same queues, same activity and audit record) for every selected ticket it applies to.
  const canReassignQueue = canReassignTicketQueue(dashboardPersona);
  const bulkReassign = async () => {
    if (!bulkQueue || !canReassignQueue) return;
    const targets = filtered.filter((t) => selectedIds.has(t.ticketId));
    const eligible = targets.filter((t) => canReassignTo(t, bulkQueue));
    await Promise.all(
      eligible.map(async (t, i) => {
        await updateRecord('trouble-tickets', 'ticketId', t.ticketId, {
          queue: bulkQueue,
          activities: addBulkActivity(t, `Reassigned from ${t.queue} to ${bulkQueue} by supervisor (bulk action).`),
        });
        await createRecord('audit-trail', {
          auditId: `AUD-TT-${Date.now().toString().slice(-6)}-${i + 1}`,
          recordType: 'Ticket',
          recordId: t.ticketId,
          employeeUser: CURRENT_AGENT,
          fieldModified: 'Queue',
          newValue: bulkQueue,
          timestamp: new Date().toISOString(),
        });
      })
    );
    const skipped = targets.length - eligible.length;
    pushToast('success', `Moved ${eligible.length} of ${targets.length} selected ticket(s) to ${bulkQueue}${skipped ? ` (${skipped} skipped - closed, cancelled, awaiting approval or already there)` : ''}.`);
    setBulkQueue('');
  };

  // Reuses closeTicket's exact precondition (status === 'Completed' only)
  // for the same consistency reason as bulkAssign above.
  const bulkClose = async () => {
    const targets = filtered.filter((t) => selectedIds.has(t.ticketId));
    const eligible = targets.filter((t) => t.status === 'Completed');
    const closedAt = new Date().toISOString();
    await Promise.all(
      eligible.map((t) =>
        updateRecord('trouble-tickets', 'ticketId', t.ticketId, {
          status: 'Closed',
          closedAt,
          activities: addBulkActivity(t, 'Ticket closed (bulk action) - all activities closed.').map((a) => ({ ...a, open: false })),
        })
      )
    );
    const skipped = targets.length - eligible.length;
    pushToast('success', `Closed ${eligible.length} of ${targets.length} selected ticket(s)${skipped ? ` (${skipped} skipped - not yet Completed)` : ''}.`);
  };

  const createTicket = async (value: NewTicketValue) => {
    const ticketId = `TT-${Date.now().toString().slice(-6)}`;
    await createRecord('trouble-tickets', buildNewTicketRecord({ ticketId, ...value, createdBy: currentAgentId() }));
    pushToast('success', `Ticket ${ticketId} submitted to ${value.queue}.`);
    setModalOpen(false);
  };

  // What both exports carry: the tickets the current search and filters list.
  const exportRows = () =>
    filtered.map((t) => ({
      'Ticket #': t.ticketId,
      Customer: t.customerName ?? t.customerId,
      Category: t.category,
      Queue: t.queue,
      Priority: t.priority,
      Status: t.status,
      'Assigned To': t.assignedTo ?? '',
    }));
  const exportStamp = () => new Date().toISOString().slice(0, 10);
  const exportCsv = () => downloadCsv(`trouble-tickets-${exportStamp()}.csv`, exportRows());
  const exportPdf = () => {
    const rows = exportRows();
    downloadPdf(`trouble-tickets-${exportStamp()}.pdf`, {
      title: 'Trouble Tickets',
      subtitle: `${rows.length} ticket${rows.length === 1 ? '' : 's'} - exported ${exportStamp()}`,
      columns: Object.keys(rows[0] ?? {}),
      rows: rows.map((r) => Object.values(r)),
    });
  };

  return (
    <div className={padded ? 'p-8' : ''}>
      {/* Embedded in the Support workspace, that page's own header carries the title and the New Ticket button. */}
      {padded && <PageHeader bleed level={1} title="Tickets Dashboard" description="Trouble tickets and complaints across all queues." actions={<NewTicketButton />} />}

      {/* Summary: one card per headline count, with the remaining statuses beneath. */}
      <Card className="summary-panel mb-6" aria-label="Ticket summary">
        {(() => {
          const risk = { key: 'atRisk', label: 'At Risk / Breached SLA', value: indicators.atRisk } as const;
          return (
            <button
              type="button"
              className="summary-risk"
              aria-pressed={indicator === risk.key}
              aria-label={`${indicator === risk.key ? 'Clear filter' : 'List'} ${risk.label}, ${risk.value} tickets`}
              onClick={() => pickIndicator(risk.key)}
            >
              <div className="title title-inherit">{risk.label}</div>
              <div className="text-[length:var(--fs-h2)] font-bold">{risk.value}</div>
              {risk.value > 0 && <div className="caption-secondary">Requires Attention</div>}
            </button>
          );
        })()}
        {/* The KPIs sit beside the risk tile (row one); Ticket Status and the callbacks run full width under both. */}
        <div className="summary-body">
          <div className="summary-kpis" aria-label="My work">
            {([
              { key: 'open', label: 'My Open Tickets', value: indicators.open, sub: 'Follow-up Required', subValue: indicators.followUp },
              { key: 'escalated', label: 'Escalated', value: indicators.escalated, sub: 'Escalate', subValue: counts.Escalate ?? 0 },
              { key: 'returned', label: 'Waiting for Customer Response (Returned)', value: tickets.filter((t) => matchesIndicator(t, 'returned', CURRENT_AGENT)).length, sub: 'Closed', subValue: counts.Closed ?? 0 },
            ] as const).map((k) => (
              <button
                key={k.key}
                type="button"
                className="summary-kpi"
                aria-pressed={indicator === k.key}
                aria-label={`${indicator === k.key ? 'Clear filter' : 'List'} ${k.label}, ${k.value} tickets`}
                onClick={() => pickIndicator(k.key)}
              >
                <div className="caption-muted">{k.label}</div>
                <div className="text-[length:var(--fs-h3)] font-bold text-fg">{k.value}</div>
                <div className="caption-secondary">{k.sub} <b>{k.subValue}</b></div>
              </button>
            ))}
          </div>
          <div className="summary-rows">
            <div className="summary-row">
            <h2 className="summary-label">Ticket Status</h2>
            <div className="summary-chips">
                {TICKET_STATUSES.filter((st) => st !== 'Closed').map((st) => (
                  <button
                      key={st}
                      type="button"
                      className="chip-soft chip-action font-normal"
                      aria-pressed={statusFilter === st}
                      aria-label={`${statusFilter === st ? 'Clear filter' : 'Filter tickets by status'} ${st}, ${counts[st] ?? 0} tickets`}
                      onClick={() => setStatusFilter(statusFilter === st ? '' : st)}
                    >
                      {st}: <b>{counts[st] ?? 0}</b>
                    </button>
                ))}
            </div>
            </div>
            <div className="summary-row">
            <h2 className="summary-label">My Callback / Follow-Up</h2>
            <div className="summary-chips">
              {([['todo', 'To Do', todoCount], ['done', 'Done', callbacks.done], ['pending', 'Pending', callbacks.pending], ['missed', 'Missed', callbacks.missed]] as const).map(([key, label, n]) => (
                <button key={key} type="button" className="chip-soft chip-action font-normal" aria-label={`Open ${label} follow-ups, ${n}`} onClick={() => navigate(`/trouble-ticketing-complaints/follow-ups?view=${key}`)}>
                  {label} <b>{n}</b>
                </button>
              ))}
            </div>
            </div>
          </div>
        </div>
      </Card>

      {isManagement && (
        <Card className="p-3 mb-6" aria-label="Management view">
          <h2 className="title title-md font-semibold mb-2">Management View</h2>
          <div className="wrap-loose gap-x-8 gap-y-2 body-text">
            {[
              ['Newly Opened', mgmt.newlyOpened],
              ['In Progress', mgmt.inProgress],
              ['Waiting for Closure', mgmt.waitingForClosure],
              ['Closed', mgmt.closed],
              ['At Risk of SLA Breach', mgmt.atRisk],
              ['SLA Breached', mgmt.breached],
            ].map(([label, n]) => (
              <span key={label}>
                {label} <b>{n}</b>
              </span>
            ))}
          </div>
          <div className="wrap-loose gap-x-8 gap-y-2 body-text mt-2">
            <span className="caption-muted">Tickets created:</span>
            <span>Today <b>{trend.day}</b></span>
            <span>This Week <b>{trend.week}</b></span>
            <span>This Month <b>{trend.month}</b></span>
          </div>
          <div className="wrap-loose gap-x-4 gap-y-2 body-text mt-2">
            <span className="caption-muted">Open by agent (select to list):</span>
            {byAgent.length === 0 ? <span className="text-muted">None</span> : byAgent.map((a) => (
              <Button key={a.agent} size="sm" variant={assigneeFilter === a.agent ? 'default' : 'secondary'} onClick={() => setAssigneeFilter(assigneeFilter === a.agent ? '' : a.agent)}>
                {assigneeLabel(a.agent)} {a.open}
              </Button>
            ))}
          </div>
          <div className="wrap-loose gap-x-8 gap-y-2 body-text mt-2">
            <span className="caption-muted">Top issues:</span>
            {topIssues.length === 0 ? <span className="text-muted">None</span> : topIssues.map((i) => <span key={i.name}>{i.name} <b>{i.count}</b></span>)}
          </div>
          <div className="wrap-loose gap-x-8 gap-y-2 body-text mt-2">
            <span className="caption-muted">Tickets by category:</span>
            {byCategory.length === 0 ? <span className="text-muted">None</span> : byCategory.map((c) => <span key={c.name}>{c.name} <b>{c.count}</b></span>)}
          </div>
          <div className="wrap-loose gap-x-8 gap-y-2 body-text mt-1">
            <span className="caption-muted">Commonly used resolutions:</span>
            {topResolutions.length === 0 ? <span className="text-muted">None Recorded</span> : topResolutions.map((i) => <span key={i.name}>{i.name} <b>{i.count}</b></span>)}
          </div>
        </Card>
      )}

      <TabStrip
        label="Ticket Views"
        items={[...SCOPES.map((o) => ({ key: o.key, label: `${o.label} (${scopeCounts[o.key]})` })), { key: 'every', label: `All Tickets (${tickets.length})` }]}
        active={tab}
        onChange={(k) => setTab(k as PageTab)}
      />
      <div className="wrap-loose items-end mb-4">
        <SearchField
          aria-label="Search ticket #, customer, MSISDN, category, issue"
          placeholder="Search ticket #, customer, MSISDN, category, issue…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          wrapperClassName="w-80"
        />
        <div className="ml-auto wrap-loose gap-2 items-end">
          <div className="w-44">
            <Select aria-label="Filter by category" {...filterProps(typeFilter, setTypeFilter, 'All Categories', [...new Set(tickets.map((t) => t.category))].sort().map((c) => ({ value: c, label: c })))} />
          </div>
          <div className="w-44">
            <Select aria-label="Filter by status" {...filterProps(statusFilter, setStatusFilter, 'All Statuses', TICKET_STATUSES.map((st) => ({ value: st, label: st })))} />
          </div>
          <div className="w-44">
            <Select aria-label="Filter by priority" {...filterProps(priorityFilter, setPriorityFilter, 'All Priorities', ['1-ASAP', '2-High', '3-Medium', '4-Low'].map((p) => ({ value: p, label: p })))} />
          </div>
          <div className="w-44">
            <DateInput aria-label="Created from" format="iso" value={dateFrom} max={dateTo || undefined} onChange={(e) => setDateFrom(e.target.value)} />
          </div>
          <div className="w-44">
            <DateInput aria-label="Created to" format="iso" value={dateTo} min={dateFrom || undefined} onChange={(e) => setDateTo(e.target.value)} />
          </div>
          <div className="w-44">
            <Select aria-label="Filter by SLA status" {...filterProps(slaFilter, setSlaFilter, 'All SLA Statuses', ['Red', 'Amber', 'Green'].map((c) => ({ value: c, label: c })))} />
          </div>
          {(search || statusFilter || priorityFilter || typeFilter || slaFilter || assigneeFilter || dateFrom || dateTo) && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setPriorityFilter('');
                setTypeFilter('');
                setAssigneeFilter('');
                setSlaFilter('');
                setDateFrom('');
                setDateTo('');
              }}
            >
              Reset filters
            </Button>
          )}
          <TicketExportMenu disabled={filtered.length === 0} onCsv={exportCsv} onPdf={exportPdf} />
        </div>
      </div>

      {canBulkChange && selectedIds.size > 0 && (
        <Card className="row mb-3 p-3">
          <span className="body-text">{selectedIds.size} selected</span>
          <Button variant="secondary" size="sm" onClick={bulkAssign}>Bulk Assign to Me</Button>
          <Button variant="secondary" size="sm" onClick={bulkClose}>Bulk Close</Button>
          {canReassignQueue && (
            <>
              <div className="w-48">
                <Select aria-label="Reassign selected tickets to queue" value={bulkQueue} onChange={(e) => setBulkQueue(e.target.value)} placeholder="Reassign queue…" options={TICKET_QUEUES.map((q) => ({ value: q, label: q }))} />
              </div>
              <Button variant="secondary" size="sm" onClick={bulkReassign} disabled={!bulkQueue}>Reassign</Button>
            </>
          )}
          <Button variant="secondary" size="sm" className="ml-auto" onClick={() => setSelectedIds(new Set())}>Clear selection</Button>
        </Card>
      )}

      <ErrorBanner message={loadError} />
      <DataTable<Ticket>
        columns={[
          {
            key: 'select',
            // Select All sits in the column's own header cell. dxp-ui types `header` as a string but renders what it is given for a column that is not sortable
            // (see LIBRARY_GAPS.md), hence the cast; the box carries its own accessible name.
            header: (
              <Checkbox
                className="align-[1px]"
                aria-label="Select all tickets on this page"
                checked={pageIds.length > 0 && pageSelected === pageIds.length ? true : pageSelected > 0 ? 'indeterminate' : false}
                disabled={pageIds.length === 0}
                onCheckedChange={(checked) => toggleAllOnPage(checked === true)}
              />
            ) as unknown as string,
            sortable: false,
            cellClassName: '!pr-0 min-w-14 w-14',
            render: (r) => (
              <Checkbox
                className="align-[1px]" // sits where the old inline wrapper did: a button's baseline is 1px lower in a table cell
                aria-label={`Select ticket ${r.ticketId}`}
                checked={selectedIds.has(r.ticketId)}
                onCheckedChange={(checked) => toggleSelected(r.ticketId, (checked === true))}
                onClick={(e) => e.stopPropagation()}
              />
            ),
          },
          {
            key: 'ticketId',
            header: 'Ticket #',
            cellClassName: '!pl-1', // sits right after the checkbox column
            linkTo: (r) => `/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications?id=${r.ticketId}`,
          },
          { key: 'customerName', header: 'Customer Name', linkTo: (r) => (r.customerId ? `/customer/${r.customerId}` : undefined) },
          { key: 'category', header: 'Category' },
          { key: 'queue', header: 'Queue' },
          { key: 'priority', header: 'Priority', cellClassName: 'text-center', render: (r) => <PriorityBadge priority={r.priority} /> },
          {
            key: 'assignedTo',
            header: 'Assigned To',
            // A ticket I raised stays identifiable when it now sits with another agent (or with no one yet).
            render: (r) => (
              <span className="cluster gap-2">
                {r.assignedTo ? assigneeLabel(r.assignedTo) : '-'}
                {!!me && r.createdBy === me && r.assignedTo !== CURRENT_AGENT && <Badge variant="tag-blue">Created by You</Badge>}
              </span>
            ),
          },
          { key: 'status', header: 'Status', render: (r) => <Badge variant={badgeVariantFor(r.status)}>{r.status}</Badge> },
          {
            key: 'slaDueAt',
            header: 'Target Due',
            render: (r) => (r.slaDueAt && slaRemainingText(r) ? new Date(r.slaDueAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : '-'),
            sortValue: (r) => r.slaDueAt ?? '',
          },
          { key: 'remaining', header: 'Time Left', render: (r) => slaRemainingText(r) ?? '-', sortable: false },
          {
            key: 'rag',
            header: 'SLA',
            render: (r) => <Badge variant={ragVariant(r)}>{ragVariant(r) === 'danger' ? 'Red' : ragVariant(r) === 'warning' ? 'Amber' : ragVariant(r) === 'success' ? 'Green' : '-'}</Badge>,
            sortValue: (r) => ({ danger: 0, warning: 1, success: 2, 'filled-neutral': 3 }[ragVariant(r)]),
          },
        ]}
        rows={paging.slice}
        rowKey={(r) => r.ticketId}
        emptyMessage={tab === 'every' && !searched ? 'Apply filters or search by Ticket ID to view tickets.' : tab === 'every' ? 'No tickets found matching your search criteria.' : 'No trouble tickets match the current filters.'}
        loading={loading || !guard.ready}
      />
      <div className="relative">
        <Pagination page={paging.page} total={paging.total} pageSize={paging.pageSize} onPage={paging.setPage} />
        <p className={paging.total > paging.pageSize ? 'caption-secondary pager-count' : 'caption-secondary pt-6'} role="status">
          {filtered.length} {filtered.length === 1 ? 'ticket' : 'tickets'}
        </p>
      </div>

      <TicketCreationModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={createTicket} initialCustomerId={createForCustomer} />
    </div>
  );
}
