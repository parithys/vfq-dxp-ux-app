import { useRestrictedCustomers } from '../../../hooks/useRestrictedCustomers';
import { badgeVariantFor, isSlaStopped } from '../../../lib/statusTone';
import { Badge, Button, Card, Checkbox, DataTable, ErrorBanner, PageHeader, SearchField, DateInput, Select, TabStrip, Tooltip, GRID, MENU } from '@vfq-it-stack/dxp-ui';
import { Pagination, usePagination } from '../../../capabilities';
import { TicketsGlance } from './TicketsGlance';
import { TicketDrafts } from './TicketDrafts';
import { draftsOfAgent } from '../../../workspace/support/ticketDraftModel';
import type { TicketDraftRecord } from '../../../workspace/support/ticketDraftModel';
import { ViewSwitch } from './ViewSwitch';
import { Link, useNavigate, useSearchParams } from '../../../lib/router';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { notificationActions } from '../../../stores/notificationSlice';
import { downloadCsv } from '../../../engines/csvExport';
import { downloadPdf } from '../../../engines/pdfExport';
import { TicketExportMenu } from './TicketExportMenu';
import { TicketCreationModal } from '../../../components/patterns/TicketCreationModal';
import type { NewTicketValue } from '../../../components/patterns/TicketCreationModal';
import { TICKET_QUEUES, TICKET_STATUSES, buildNewTicketRecord } from '../../../data/reference/ticketReferenceData';
import { canReassignTicketQueue } from '../../../engines/agentPrivilegeEngine';
import { useTicketSlaEscalationSweep } from '../slaEscalationSweep';
import { QUERY_SERVICE_TYPES } from '../../../workspace/customer360/queryFlow/queryFlowModel';
import { ticketServiceIdentifiers } from '../networkDetailsModel';
import { loadConfigFile } from '../../../engines/configEngine';
import type { DateView, GlanceKey } from '../ticketDashboardModel';
import { canReassignTo, ticketGlance, glanceMembers, myQueuesTop, DATE_VIEWS, periodOfRange, periodRange, activationLabel, createdWithin, hasCriteria, lastAction, nextCallback, segmentLabel, slaCell, tnpsClass, tnpsLabel, inAgentQueues, queuesOfAgent, matchesIdentifier, matchesTicketNumber, optionsOf, parseTicketView, EMPTY_VIEW, MIN_TICKET_SEARCH, TICKET_VIEW_KEY, UNASSIGNED, createdByPeriod, managementCounts, nextTicketFor, rankBy, slaRagOf, workloadByAgent } from '../ticketDashboardModel';
import { useAction, useAppSelector } from '../../../stores/hooks';
import { canPerformFeature } from '../../../engines/personaEngine';
import { currentAgentId } from '../../../stores/currentAgent';
import { useEntityError, useEntityOps, useEntityRecords, useKindPending } from '../../../services/entityHooks';

const CURRENT_AGENT = 'Current Agent';
const TABLE_VIEW_KEY = 'dxp.ticketTableView';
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
  escalations?: { escalatedBy: string; team?: string }[];
  activities?: Activity[];
  closedAt?: string | null;
  approvalDecision?: string | null;
  /** The numbers the ticket names (its MSISDNs, else its service details, else the customer's own), for the search. */
  numbers?: string[];
  /** The words the search box looks in, lower-cased: ticket #, category, issue, queue, assignee, creator. */
  searchText?: string;
  /** The identifiers the search matches from their start: customer ID, account numbers, QID. */
  identifiers?: (string | null | undefined)[];
  ticketType?: string | null;
  segmentText?: string;
  reopenCount?: number;
  tnps?: number | null;
  pendingWith?: string;
  fieldVendor?: string | null;
  activationDays?: number | null;
  source?: string | null;
  ttCategory?: string | null;
  area?: string | null;
  subArea?: string | null;
  severity?: string | null;
  msisdns?: string[];
  serviceDetails?: { msisdn: string }[];
  /** The approver who decided (set when a ticket is rejected). */
  approvalDecidedBy?: string | null;
}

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

type Scope = 'all' | 'queues' | 'assigned' | 'created' | 'rejected' | 'escalated';
/** The page's tabs: My Tickets (with its parts as filter tabs: all of mine, created, assigned, rejected, escalated), My Queues, then All Tickets. The tab keys are the scope keys, with 'every' for the whole list and 'all' for all of mine. */
type PageTab = 'every' | 'drafts' | Scope;
const TAB_KEYS = ['every', 'all', 'queues', 'drafts', 'assigned', 'created', 'rejected', 'escalated'];
/** The scopes shown as filter tabs under My Tickets; My Queues is a page tab of its own. */
type TicketColumns = ComponentProps<typeof DataTable<Ticket>>['columns'];
const MINE_SCOPES: Scope[] = ['all', 'created', 'assigned', 'rejected', 'escalated'];
/** The filters of the More Filters panel that match one stored value of the ticket. */
const MORE_SELECTS: { key: string; label: string; all: string; pick: (t: Ticket) => string | null | undefined }[] = [
  { key: 'queue', label: 'Queue', all: 'All Queues', pick: (t) => t.queue },
  { key: 'ticketType', label: 'Ticket Type', all: 'All Ticket Types', pick: (t) => t.ticketType },
  { key: 'source', label: 'Source', all: 'All Sources', pick: (t) => t.source },
  { key: 'ttCategory', label: 'TT Category', all: 'All TT Categories', pick: (t) => t.ttCategory },
  { key: 'area', label: 'Area', all: 'All Areas', pick: (t) => t.area },
  { key: 'subArea', label: 'Sub Area', all: 'All Sub Areas', pick: (t) => t.subArea },
  { key: 'severity', label: 'Severity', all: 'All Severities', pick: (t) => t.severity },
  { key: 'createdBy', label: 'Created By', all: 'All Creators', pick: (t) => t.createdBy },
];
/** The Category filter lists the workbook's Query Service Types first, then any other category the tickets carry. */
const KNOWN_CATEGORIES = QUERY_SERVICE_TYPES.filter((t) => t !== 'Any');
const SCOPES: { key: Scope; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'created', label: 'Created by Me' },
  { key: 'assigned', label: 'Assigned to Me' },
  { key: 'rejected', label: 'Rejected' },
  { key: 'escalated', label: 'Escalated' },
];

/** What each tab lists. My Tickets is what I created or am responsible for (assigned to me), each ticket once. My Queues is what is assigned to me, Created by Me what I raised (whoever owns it now), Rejected by Me what I rejected as approver, Escalated to Me every escalated ticket. */
function inScope(t: { queue?: string; assignedTo?: string | null; createdBy?: string; status: string; approvalDecision?: string | null; approvalDecidedBy?: string | null }, scope: Scope, me: string | undefined, myQueues: string[]): boolean {
  const owned = t.assignedTo === CURRENT_AGENT;
  const created = !!me && t.createdBy === me;
  const escalated = t.status === 'Escalate';
  const rejected = !!me && t.approvalDecision === 'Rejected' && t.approvalDecidedBy === me;
  return scope === 'queues' ? inAgentQueues(t, myQueues) : scope === 'assigned' ? owned : scope === 'created' ? created : scope === 'rejected' ? rejected : scope === 'escalated' ? escalated : owned || created;
}

export function TicketsDashboard({ padded = true }: TicketsDashboardProps) {
  const allTickets = (useEntityRecords('trouble-tickets') ?? []) as unknown as Ticket[];
  // The drafts this agent saved with Save and Exit (the Draft Tickets tab).
  const myDrafts = draftsOfAgent((useEntityRecords('ticket-drafts') ?? []) as unknown as TicketDraftRecord[], currentAgentId());
  // Tickets of a protected-segment customer this role may not see are left out (and counted), never drawn; nothing is listed until customers are known.
  const guard = useRestrictedCustomers();
  const customers = (useEntityRecords('customers') ?? []) as unknown as { customerId: string; name?: string; phone?: string; qid?: string; segment?: string; nationality?: string; customerSubType?: string }[];
  const accounts = (useEntityRecords('accounts') ?? []) as unknown as { customerId?: string; accountId?: string }[];
  const nameOf = new Map(customers.map((c) => [c.customerId, c.name]));
  const phoneOf = new Map(customers.map((c) => [c.customerId, c.phone]));
  const qidOf = new Map(customers.map((c) => [c.customerId, c.qid]));
  const segmentOf = new Map(customers.map((c) => [c.customerId, segmentLabel(c.segment, c.nationality, c.customerSubType)]));
  const accountsOf = new Map<string, string[]>();
  for (const a of accounts) if (a.customerId && a.accountId) accountsOf.set(a.customerId, [...(accountsOf.get(a.customerId) ?? []), a.accountId]);
  const tickets = guard.filter(allTickets, (t) => t.customerId).visible.map((t) => ({ ...t, customerName: nameOf.get(t.customerId) ?? t.customerId, segmentText: segmentOf.get(t.customerId), numbers: ticketServiceIdentifiers(t, phoneOf.get(t.customerId)), searchText: [t.ticketId, nameOf.get(t.customerId), t.category, t.actualIssue, t.queue, t.assignedTo, t.createdBy].filter(Boolean).join(' ').toLowerCase(), identifiers: [t.customerId, ...(accountsOf.get(t.customerId) ?? []), qidOf.get(t.customerId)] }));
  const loading = useKindPending('trouble-tickets'); // true until the list has arrived, so the table never flashes "empty" first
  const loadError = useEntityError('trouble-tickets');
  const createRecord = useEntityOps().createRecord;
  const updateRecord = useEntityOps().updateRecord;
  const pushToast = useAction(notificationActions.pushToast);
  // Opened from a customer (Customer 360 actions): the creation form is already open for that customer.
  const [params] = useSearchParams();
  const [modalOpen, setModalOpen] = useState(params.get('create') === '1');
  const createForCustomer = params.get('customerId') ?? undefined;
  // The agent's view (search, filters, tab) is kept while they open a ticket and come back.
  const [saved] = useState(() => {
    try {
      return parseTicketView(sessionStorage.getItem(TICKET_VIEW_KEY), TAB_KEYS);
    } catch {
      return EMPTY_VIEW;
    }
  });
  const [search, setSearch] = useState(saved.search);
  const [statusFilter, setStatusFilter] = useState(saved.status);
  const [priorityFilter, setPriorityFilter] = useState(saved.priority);
  const [tab, setTab] = useState<PageTab>(saved.tab as PageTab);
  // Within My Tickets: all of mine, the ones in my queue (assigned to me), the ones I created, the escalated ones.
  const [typeFilter, setTypeFilter] = useState(saved.category);
  const [slaFilter, setSlaFilter] = useState(saved.sla);
  // The Date filter: a View (Daily, Monthly, Yearly or a Custom Date Range) and what that view asks for. Together they give the created-date range (dateFrom .. dateTo) that is applied.
  const [period, setPeriod] = useState(() => periodOfRange(saved.from, saved.to));
  const { from: dateFrom, to: dateTo } = periodRange(period);
  const setEntry = (changes: Partial<typeof period>) => setPeriod((p) => ({ ...p, ...changes }));
  // The last twelve months, this month first.
  const yearOptions = useMemo(() => Array.from({ length: 6 }, (_, i) => String(new Date().getFullYear() - i)).map((y) => ({ value: y, label: y })), []);
  const monthOptions = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      return { value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('en-GB', { month: 'long', year: 'numeric' }) };
    });
  }, []);
  // The More Filters: assignee, queue, ticket type, source, TT category, area, sub area, severity, creator, and the closed and updated dates, by key.
  const [more, setMoreState] = useState<Record<string, string>>(saved.more);
  const setMore = (key: string, value: string) => setMoreState((m) => { const n = { ...m }; if (value) n[key] = value; else delete n[key]; return n; });
  const [moreOpen, setMoreOpen] = useState(Object.keys(saved.more).length > 0);
  const anyMore = Object.values(more).some(Boolean);
  // What the list is built from. The controls above only edit a draft; nothing is retrieved until the agent applies it (Apply Filters / Search, or Enter in the search box).
  const [applied, setApplied] = useState({ search: saved.search, status: saved.status, priority: saved.priority, category: saved.category, sla: saved.sla, from: saved.from, to: saved.to, more: saved.more });
  const draft = { search, status: statusFilter, priority: priorityFilter, category: typeFilter, sla: slaFilter, from: dateFrom, to: dateTo, more };
  const applyNow = () => setApplied(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(applied);
  // A headline card chosen as the filter (its count is the list it opens).
  const me = useAppSelector((s) => s.auth.profile?.userId);
  // The queues the signed-in agent belongs to (local mock data): My Queues lists the tickets in them.
  const [membership, setMembership] = useState<{ byUserId?: Record<string, string[]> } | undefined>();
  useEffect(() => {
    void loadConfigFile<{ byUserId?: Record<string, string[]> }>('ticket-queue-membership.json').then(setMembership, () => undefined);
  }, []);
  const myQueues = useMemo(() => queuesOfAgent(membership, me), [membership, me]); // the signed-in agent, read reactively (a createdBy match needs a real id)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  // The At a Glance figure whose tickets the list shows (none: the list is as the tabs and filters make it).
  const [glanceKey, setGlanceKey] = useState<GlanceKey | ''>('');
  // Full or Wrapped table view: only the layout changes; the filters, search results, page and selection stay as they are. Wrapped by default; the choice is remembered for the session.
  const [viewMode, setViewMode] = useState<'full' | 'wrapped'>(() => {
    try {
      return sessionStorage.getItem(TABLE_VIEW_KEY) === 'full' ? 'full' : 'wrapped';
    } catch {
      return 'wrapped';
    }
  });
  const chooseView = (mode: 'full' | 'wrapped') => {
    setViewMode(mode);
    try {
      sessionStorage.setItem(TABLE_VIEW_KEY, mode);
    } catch {
      /* storage unavailable: the view just is not remembered */
    }
  };
  const [bulkQueue, setBulkQueue] = useState('');
  // What the role's Tickets dashboard grant allows: a ticket is raised at Create, changed in bulk at Edit; below that the lists are read-only.
  const dashboardPersona = useAppSelector((s) => s.persona.activePersonaId);
  const canBulkChange = canPerformFeature(dashboardPersona, 'tickets.dashboard', 'Edit');
  // The management view (BRSD VEW-07) is for the roles holding the dashboard at Full (Supervisor, Manager/Approver, Complaints); agents never see it.
  const isManagement = canPerformFeature(dashboardPersona, 'tickets.dashboard', 'Full');
  useTicketSlaEscalationSweep();

  // What each My Tickets filter holds (before the search and the other filters), so the tab shows how many it would list.
  // My Queues lists only the most urgent few of the tickets in the agent's queues (MY_QUEUES_LIMIT); the other tabs list all of theirs.
  const queueTop = useMemo(() => new Set(myQueuesTop(tickets.filter((t) => inScope(t, 'queues', me, myQueues))).map((t) => t.ticketId)), [tickets, me, myQueues]);
  const inTab = (t: Ticket, k: Scope) => (k === 'queues' ? queueTop.has(t.ticketId) : inScope(t, k, me, myQueues));
  const scopeCounts = ([...MINE_SCOPES, 'queues'] as Scope[]).reduce((acc, k) => ({ ...acc, [k]: tickets.filter((t) => inTab(t, k)).length }), {} as Record<Scope, number>);

  // Tickets this agent created, whoever owns them now: creator and owner are separate fields, so a ticket handed to another agent stays here.
  // The tickets of a tab that pass the applied filters (the SLA position reads the clock, BR-349, so it is applied with them).
  const passing = (scope: PageTab) => {
    const q = applied.search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (scope !== 'every' && scope !== 'drafts' && !inTab(t, scope)) return false;
      if (applied.category && t.category !== applied.category) return false;
      if (applied.more.assignee && (applied.more.assignee === UNASSIGNED ? !!t.assignedTo : t.assignedTo !== applied.more.assignee)) return false;
      for (const f of MORE_SELECTS) if (applied.more[f.key] && f.pick(t) !== applied.more[f.key]) return false;
      if (applied.status && t.status !== applied.status) return false;
      if (applied.priority && t.priority !== applied.priority) return false;
      if (!createdWithin(t.createdAt, applied.from, applied.to)) return false;
      if (q && !((t.searchText ?? '').includes(q) || matchesIdentifier(t.identifiers ?? [], q) || matchesTicketNumber(t.numbers ?? [], q))) return false;
      if (applied.sla && slaRagOf(t) !== applied.sla) return false;
      return true;
    });
  };
  const bySla = passing(tab);
  // The At a Glance figures read only My Tickets (what the agent created or owns, each once) after the applied filters, so a figure, the My Tickets list it opens and the filters always agree.
  // All Tickets and My Queues are not touched by them.
  const kpiTickets = passing('all');
  // All Tickets is an on-demand search: nothing is listed (or exported) until the agent searches or applies a filter. The other tabs list their own tickets as before.
  const searched = hasCriteria({ search: applied.search, from: applied.from, to: applied.to, status: applied.status, priority: applied.priority, category: applied.category, sla: applied.sla, assignee: '', more: applied.more });
  const glanceIds = glanceKey ? new Set(glanceMembers(kpiTickets, Date.now(), glanceKey).map((t) => t.ticketId)) : undefined;
  // A chosen figure narrows only the My Tickets list.
  const retrieved = glanceIds && MINE_SCOPES.includes(tab as Scope) ? bySla.filter((t) => glanceIds.has(t.ticketId)) : bySla;
  const filtered = tab === 'every' && !searched ? [] : retrieved;
  useEffect(() => {
    try {
      sessionStorage.setItem(TICKET_VIEW_KEY, JSON.stringify({ tab, ...applied }));
    } catch {
      /* storage blocked: the view simply is not remembered */
    }
  }, [tab, applied]);
  const paging = usePagination(filtered, TICKETS_PER_PAGE);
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
  // Choosing a figure lists the My Tickets it counts, with the filters left as they are (the figure already reads them); choosing it again clears it.
  const pickGlance = (key: GlanceKey) => {
    const next = glanceKey === key ? '' : key;
    setGlanceKey(next);
    if (next) {
      setTab('all');
      requestAnimationFrame(() => document.querySelector('[aria-label="Ticket Views"]')?.scrollIntoView({ block: 'start', behavior: 'smooth' }));
    }
  };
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

  // What both exports carry: the tickets ticked in the table when any are, else the tickets the current search and filters list.
  const exportTickets = selectedIds.size > 0 ? filtered.filter((t) => selectedIds.has(t.ticketId)) : filtered;
  const exportRows = () =>
    exportTickets.map((t) => ({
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

  // Full View: one column per data point.
  const fullColumns = [
      {
        key: 'select',
        // Select All sits in the column's own header cell. dxp-ui types `header` as a string but renders what it is given
        // for a column that is not sortable (see LIBRARY_GAPS.md), hence the cast; the box carries its own accessible name.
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
        render: (r: Ticket) => (
          <Checkbox
            className="align-[1px]"
            aria-label={`Select ticket ${r.ticketId}`}
            checked={selectedIds.has(r.ticketId)}
            onCheckedChange={(checked) => toggleSelected(r.ticketId, checked === true)}
            onClick={(e) => e.stopPropagation()}
          />
        ),
      },
      { key: 'ticketId', header: 'Ticket Number', cellClassName: '!pl-1', linkTo: (r: Ticket) => `/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications?id=${r.ticketId}` },
      { key: 'customerName', header: 'Customer Name', linkTo: (r: Ticket) => (r.customerId ? `/customer/${r.customerId}` : undefined) },
      { key: 'actualIssue', header: 'Complaint Reason', sortValue: (r: Ticket) => r.actualIssue ?? r.category, render: (r: Ticket) => r.actualIssue ?? r.category },
      { key: 'segmentText', header: 'Customer Segment', render: (r: Ticket) => {
          // Two lines: the business unit as a tag (EBU blue, CBU violet), then its sub-type or nationality.
          const [unit, rest] = (r.segmentText ?? '').split(' · ');
          return unit ? <span className="stack gap-1 items-center"><Badge variant={unit === 'EBU' ? 'tag-blue' : 'tag-violet'}>{unit}</Badge>{rest ? <span>{rest}</span> : null}</span> : '';
        },
      },
      { key: 'status', header: 'Ticket Status', render: (r: Ticket) => <Badge variant={badgeVariantFor(r.status)}>{r.status}</Badge> },
      {
        key: 'sla',
        header: 'SLA',
        // Sorted by urgency: the soonest deadline (or the longest overdue) first.
        sortValue: (r: Ticket) => (r.slaDueAt && r.status !== 'Closed' && r.status !== 'Cancelled' ? Date.parse(r.slaDueAt) : Number.MAX_SAFE_INTEGER),
        render: (r: Ticket) => {
          const c = slaCell(r, Date.now());
          return (
            <dl className="sla-stack">
              <div className="sla-line"><dt>SLA</dt><dd>{c.duration || '-'}</dd></div>
              <div className="sla-line"><dt>Ticket Age</dt><dd>{c.age || '-'}</dd></div>
              <div className={`sla-line sla-${c.tone}`}>
                <dt>{c.remaining?.label === 'Exceeded' ? 'Exceeded' : 'Left'}</dt>
                <dd>{c.remaining?.value ?? '-'}</dd>
              </div>
            </dl>
          );
        },
      },
      { key: 'pendingWith', header: 'Pending With', render: (r: Ticket) => r.pendingWith || '-' },
      {
        key: 'lastAction',
        header: 'Last Action',
        sortable: false,
        // The time first, in bold, then what happened on the line below.
        render: (r: Ticket) => {
          const a = lastAction(r);
          return a ? (
            <span className="stack gap-0.5">
              {a.time && <b>{a.time}</b>}
              <span>{a.text}</span>
            </span>
          ) : null;
        },
      },
      {
        key: 'followUp',
        header: 'Follow-up / Callback',
        sortable: false,
        // Read-only: the next scheduled callback. It is scheduled and changed only on the ticket's detail page; the list reads it from the ticket, so a change there shows here.
        render: (r: Ticket) => {
          const at = nextCallback(r);
          return at ? new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' }) : 'Not scheduled';
        },
      },
      { key: 'reopenCount', header: 'Reopen Count', numeric: true, sortValue: (r: Ticket) => r.reopenCount ?? 0, render: (r: Ticket) => String(r.reopenCount ?? 0) },
      { key: 'activation', header: 'Days Since Activation', sortValue: (r: Ticket) => r.activationDays ?? 0, render: (r: Ticket) => {
          const [first, second] = activationLabel(r.activationDays).split(' · ');
          return second ? <><b className="block">{first}</b><span className="block">{second}</span></> : first;
        },
      },
      {
        key: 'tnps',
        header: 'TNPS Rating',
        sortValue: (r: Ticket) => r.tnps ?? -1,
        // Only the score, in a badge coloured by class (Detractor filled red, Passive amber, Promoter green); its class is the tooltip. Nothing when no score was received.
        render: (r: Ticket) => {
          const c = tnpsClass(r.tnps);
          if (!c) return null;
          return (
            <Tooltip content={`TNPS ${tnpsLabel(r.tnps)}`} placement="top">
              <span tabIndex={0} aria-label={`TNPS ${tnpsLabel(r.tnps)}`} className="inline-flex focus-ring">
                <Badge variant={c === 'Detractor' ? 'danger-solid' : c === 'Passive' ? 'warning' : 'success'}>{r.tnps}</Badge>
              </span>
            </Tooltip>
          );
        },
      },
  ] as TicketColumns;

  // Wrapped View: the same data points grouped into five columns (ticket, complaint, status and SLA, who it waits on, follow-up), so the table needs no sideways scrolling.
  // Each cell reuses the Full View's own renderer, so the two views never read a value differently.
  const fieldOf = (key: string, r: Ticket) => fullColumns.find((c) => c.key === key)?.render?.(r, 0);
  const field = (label: string, content: ReactNode) => (
    <span className="wrap-field">
      <span className="wrap-label">{label}</span>
      <span className="wrap-value">{content}</span>
    </span>
  );
  // Wrapped View: the segment as one tag ("EBU - Large"), the last action (time in bold, then what happened) and the activation ("NEW Day 3") each on one line.
  const segmentInline = (r: Ticket) => {
    const [unit, rest] = (r.segmentText ?? '').split(' · ');
    return unit ? <Badge variant={unit === 'EBU' ? 'tag-blue' : 'tag-violet'}>{rest ? `${unit} - ${rest}` : unit}</Badge> : null;
  };
  const activationInline = (r: Ticket) => {
    const [first, second] = activationLabel(r.activationDays).split(' · ');
    return second ? <span><b>{first}</b> {second}</span> : first;
  };
  const lastActionInline = (r: Ticket) => {
    const a = lastAction(r);
    return a ? (
      <span>
        {a.time && <b>{a.time} </b>}
        {a.text}
      </span>
    ) : null;
  };
  const wrappedColumns = [
    fullColumns[0],
    {
      key: 'ticketId',
      header: 'Ticket',
      sortValue: (r: Ticket) => r.ticketId,
      render: (r: Ticket) => (
        <span className="wrap-cell">
          {field('Ticket Number', <Link className="link-truncate" to={`/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications?id=${r.ticketId}`} title={r.ticketId}>{r.ticketId}</Link>)}
          {field('Customer Name', r.customerId ? <Link className="link-truncate" to={`/customer/${r.customerId}`} title={r.customerName}>{r.customerName}</Link> : r.customerName)}
          {r.numbers?.[0] ? field('MSISDN', r.numbers[0]) : null}
        </span>
      ),
    },
    {
      key: 'actualIssue',
      header: 'Complaint',
      sortValue: (r: Ticket) => r.actualIssue ?? r.category,
      render: (r: Ticket) => (
        <span className="wrap-cell">
          {field('Complaint Reason', fieldOf('actualIssue', r))}
          {field('Customer Segment', segmentInline(r))}
          {/* The Wrapped View has the room for the whole label: "4 · Detractor" in its coloured badge, or "Not received" as plain text. */}
          {field('TNPS Rating', tnpsClass(r.tnps) ? <Badge variant={tnpsClass(r.tnps) === 'Detractor' ? 'danger-solid' : tnpsClass(r.tnps) === 'Passive' ? 'warning' : 'success'}>{tnpsLabel(r.tnps)}</Badge> : tnpsLabel(r.tnps))}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status & SLA',
      sortValue: (r: Ticket) => r.status,
      render: (r: Ticket) => (
        <span className="wrap-cell">
          {field('Ticket Status', fieldOf('status', r))}
          <span className="wrap-value">{fieldOf('sla', r)}</span>
          {field('Reopen Count', String(r.reopenCount ?? 0))}
        </span>
      ),
    },
    {
      key: 'pendingWith',
      header: 'Pending & Last Action',
      sortValue: (r: Ticket) => r.pendingWith ?? '',
      render: (r: Ticket) => (
        <span className="wrap-cell">
          {field('Pending With', fieldOf('pendingWith', r))}
          {r.fieldVendor ? field('Field Vendor', r.fieldVendor) : null}
          {field('Last Action', lastActionInline(r))}
        </span>
      ),
    },
    {
      key: 'followUp',
      header: 'Follow-up & Activation',
      sortable: false,
      render: (r: Ticket) => (
        <span className="wrap-cell">
          {field('Follow-up / Callback', fieldOf('followUp', r))}
          {field('Days Since Activation', activationInline(r))}
        </span>
      ),
    },
  ] as TicketColumns;

  return (
    <div className={padded ? 'p-8' : ''}>
      {/* Embedded in the Support workspace, that page's own header carries the title and the New Ticket button. */}
      {padded && <PageHeader bleed level={1} title="Tickets Dashboard" description="Trouble tickets and complaints across all queues." actions={<NewTicketButton />} />}

      {/* At a Glance: the month's total, the seven workflow stages and the measures, counted from the tickets the table lists. */}
      <TicketsGlance glance={ticketGlance(kpiTickets, Date.now(), new Date().toLocaleString('en-GB', { month: 'long', year: 'numeric' }))} active={glanceKey} onPick={pickGlance} />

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
              <Button key={a.agent} size="sm" variant={more.assignee === a.agent ? 'default' : 'secondary'} onClick={() => setMore('assignee', more.assignee === a.agent ? '' : a.agent)}>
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

      {/* The tabs at the left, Export at the right, on one row. */}
      <div className="tabs-row">
        <TabStrip
          label="Ticket Views"
          items={[
            { key: 'mine', label: `My Tickets (${scopeCounts.all})` },
            { key: 'queues', label: `My Queues (${scopeCounts.queues})` },
            { key: 'every', label: 'All Tickets' },
            { key: 'drafts', label: `Draft Tickets (${myDrafts.length})` },
          ]}
          active={tab === 'every' || tab === 'queues' || tab === 'drafts' ? tab : 'mine'}
          onChange={(k) => { setGlanceKey(''); setTab(k === 'mine' ? (MINE_SCOPES.includes(tab as Scope) ? tab : 'all') : (k as PageTab)); }}
        />
        <div className="tabs-row-action">
          {/* The created-date filter, at the right of the tabs row beside Export: a View (Daily, Monthly, Yearly or a custom range) and its entry, which give the created-date range. */}
          <div className="row gap-2 items-end mr-4" role="group" aria-label="Date Range">
            <div className="w-40">
              <Select label="View" value={period.view} onChange={(e) => setEntry({ view: e.target.value as DateView })} options={DATE_VIEWS} />
            </div>
            {period.view === 'daily' && (
              <div className="w-40">
                <DateInput label="Date" format="iso" value={period.day} onChange={(e) => setEntry({ day: e.target.value })} />
              </div>
            )}
            {period.view === 'monthly' && (
              <div className="w-48">
                <Select label="Month" {...filterProps(period.month, (v) => setEntry({ month: v }), 'All Months', monthOptions)} />
              </div>
            )}
            {period.view === 'yearly' && (
              <div className="w-36">
                <Select label="Year" {...filterProps(period.year, (v) => setEntry({ year: v }), 'All Years', yearOptions)} />
              </div>
            )}
            {period.view === 'custom' && (
              <>
                <div className="w-40">
                  <DateInput label="From" format="iso" value={period.from} max={period.to || undefined} onChange={(e) => setEntry({ from: e.target.value })} />
                </div>
                <div className="w-40">
                  <DateInput label="To" format="iso" value={period.to} min={period.from || undefined} onChange={(e) => setEntry({ to: e.target.value })} />
                </div>
              </>
            )}
          </div>
          <TicketExportMenu disabled={filtered.length === 0} selectedCount={selectedIds.size > 0 ? exportTickets.length : 0} onCsv={exportCsv} onPdf={exportPdf} />
        </div>
      </div>
      {tab === 'drafts' ? (
        <TicketDrafts drafts={myDrafts} />
      ) : (
        <>
          {/* Under My Tickets: its parts as filter tabs - what I created, what is assigned to me, what I rejected, what is escalated. The Full / Wrapped table switch sits at the right of this row on every tab. */}
          <div className="row-between mb-4">
            {MINE_SCOPES.includes(tab as Scope) ? (
              <TabStrip
                variant="filter"
                label="Show My Tickets"
                items={SCOPES.map((o) => ({ key: o.key, label: `${o.label} (${scopeCounts[o.key]})` }))}
                active={tab}
                onChange={(k) => { setGlanceKey(''); setTab(k as PageTab); }}
              />
            ) : (
              <span />
            )}
            <ViewSwitch
              label="Table View"
              items={[{ key: 'wrapped', label: 'Wrapped View', icon: GRID }, { key: 'full', label: 'Full View', icon: MENU }]}
              active={viewMode}
              onChange={chooseView}
            />
          </div>
            <div className="wrap-loose gap-2 items-end mb-4">
              <SearchField
                aria-label="Search ticket #, customer, MSISDN, category, issue"
                placeholder="Search ticket #, customer, MSISDN, issue…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onClear={() => setSearch('')}
                onKeyDown={(e) => { if (e.key === 'Enter') applyNow(); }}
                wrapperClassName="w-52"
              />
              <div className="w-36">
                <Select aria-label="Filter by category" {...filterProps(typeFilter, setTypeFilter, 'All Categories', [...KNOWN_CATEGORIES.map((c) => ({ value: c, label: c })), ...optionsOf(tickets, (t) => t.category).filter((o) => !KNOWN_CATEGORIES.some((k) => k === o.value))])} />
              </div>
              <div className="w-36">
                <Select aria-label="Filter by status" {...filterProps(statusFilter, setStatusFilter, 'All Statuses', TICKET_STATUSES.map((st) => ({ value: st, label: st })))} />
              </div>
              <div className="w-36">
                <Select aria-label="Filter by priority" {...filterProps(priorityFilter, setPriorityFilter, 'All Priorities', ['1-ASAP', '2-High', '3-Medium', '4-Low'].map((p) => ({ value: p, label: p })))} />
              </div>
              <div className="w-36">
                <Select aria-label="Filter by SLA status" {...filterProps(slaFilter, setSlaFilter, 'All SLA Statuses', ['Red', 'Amber', 'Green'].map((c) => ({ value: c, label: c })))} />
              </div>
              <Button variant="secondary" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>
                More Filters{anyMore ? ` (${Object.values(more).filter(Boolean).length})` : ''}
              </Button>
              <span className="ml-auto row gap-2">
                {/* Reset clears the filters (category, status, priority, SLA and the More Filters) and closes the More Filters panel; the search keyword and the date range stay. */}
                <Button
                  variant="secondary"
                  disabled={!(statusFilter || priorityFilter || typeFilter || slaFilter || anyMore || applied.status || applied.priority || applied.category || applied.sla || Object.values(applied.more).some(Boolean) || moreOpen)}
                  onClick={() => {
                    setStatusFilter('');
                    setPriorityFilter('');
                    setTypeFilter('');
                    setSlaFilter('');
                    setMoreState({});
                    setMoreOpen(false);
                    setApplied((a) => ({ ...a, status: '', priority: '', category: '', sla: '', more: {} }));
                  }}
                >
                  Reset filters
                </Button>
                <Button onClick={applyNow}>Apply Filters / Search</Button>
              </span>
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

          {dirty && <p className="caption-secondary mb-3" role="status">Filters changed. Select Apply Filters / Search to update the results.</p>}
          {search.trim() && search.trim().length < MIN_TICKET_SEARCH && tab === 'every' && <p className="caption-secondary mb-3" role="status">Type at least {MIN_TICKET_SEARCH} characters to search.</p>}
          {moreOpen && (
            <Card className="p-4 mb-4" aria-label="More filters">
              <div className="fields fields-3">
                <Select label="Assignee" {...filterProps(more.assignee ?? '', (v) => setMore('assignee', v), 'All Assignees', [{ value: UNASSIGNED, label: 'Unassigned' }, ...optionsOf(tickets, (t) => t.assignedTo).map((o) => ({ value: o.value, label: assigneeLabel(o.value) }))])} />
                {MORE_SELECTS.map((f) => (
                  <Select key={f.key} label={f.label} {...filterProps(more[f.key] ?? '', (v) => setMore(f.key, v), f.all, optionsOf(tickets, f.pick))} />
                ))}
              </div>
            </Card>
          )}

          <ErrorBanner message={loadError} />
          {/* The same column widths on every tab (set by column position in .ticket-table), so moving between tabs never shifts the table. */}
          <div className={viewMode === 'wrapped' ? 'ticket-table ticket-table-wrapped' : 'ticket-table'}>
            <DataTable<Ticket>
              // The columns of the operations view: the ticket, the customer, why they called, where the ticket stands (status, SLA, age, last action), and who it waits on.
              columns={viewMode === 'wrapped' ? wrappedColumns : fullColumns}
              rows={paging.slice}
              rowKey={(r) => r.ticketId}
              emptyMessage={tab === 'every' && !searched ? 'Apply filters or search by Ticket ID to view tickets.' : tab === 'every' ? 'No tickets found matching your search criteria.' : 'No trouble tickets match the current filters.'}
              loading={loading || !guard.ready}
            />
          </div>
          <div className="relative">
            <Pagination page={paging.page} total={paging.total} pageSize={paging.pageSize} onPage={paging.setPage} />
            <p className={paging.total > paging.pageSize ? 'caption-secondary pager-count' : 'caption-secondary pt-6'} role="status">
              {filtered.length} {filtered.length === 1 ? 'ticket' : 'tickets'}
            </p>
          </div>
        </>
      )}

      <TicketCreationModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={createTicket} initialCustomerId={createForCustomer} />
    </div>
  );
}
