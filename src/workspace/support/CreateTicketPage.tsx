import { useEffect, useState } from 'react';
import { Badge, Button, Card, Checkbox, SearchField, Select, Textarea, WizardTitleBand } from '@vfq-it-stack/dxp-ui';
import { DocumentCaptureActions } from '../../capabilities';
import { Link, useLocation, useNavigate } from '../../lib/router';
import { useRestrictedCustomers } from '../../hooks/useRestrictedCustomers';
import { RestrictedCustomerNotice } from '../../components/patterns/RestrictedCustomerNotice';
import { canPerformFeature } from '../../engines/personaEngine';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { notificationActions } from '../../stores/notificationSlice';
import { useAction, useAppSelector } from '../../stores/hooks';
import { currentAgentId } from '../../stores/currentAgent';
import { DEFAULT_QUEUE, TICKET_QUEUES, TT_ACTUAL_ISSUES, buildNewTicketRecord, derivePriorityFromSegment, slaTargetHours } from '../../data/reference/ticketReferenceData';
import { queryFlowKey, routeTicket, useQueryIssueCatalogue } from '../customer360/queryFlow/queryFlowModel';
import type { QueryIssue } from '../customer360/queryFlow/queryFlowModel';
import { addAttachments, classificationOptions, draftKey, findDuplicates, missingFields, parseBulkNumbers, present, severityFor, ticketTypeOf } from './createTicketModel';
import type { AttachmentMeta, ExistingTicket, Line } from './createTicketModel';

/** What the Customer 360 query flow hands over when the agent chooses Create Ticket in the Preview. */
export interface CreateTicketContext {
  customer: {
    customerId: string;
    name?: string;
    segment?: string;
    nationality?: string;
    preferredLanguage?: string;
    phone?: string;
    email?: string;
    /** The account the ticket's customer holds. */
    accountId?: string;
  };
  issue: QueryIssue;
  serviceType: string;
  lines: Line[];
  /** The MSISDN the agent chose in the query flow. */
  lineRef?: string;
  /** The auto-stamped description built from the Preview's details (the troubleshooting context of the interaction). */
  description: string;
  /** The interaction (activity) the query was started on; the ticket is linked to it (CRE-03.1g). */
  interactionId: string;
}

interface Draft {
  description: string;
  actualIssue: string;
  refs: string[];
  queue: string;
  source?: string;
  ttCategory?: string;
  area?: string;
  subArea?: string;
  attachments: AttachmentMeta[];
  savedAt?: string;
}

const DETAIL_PATH = '/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications';
const NO = 'Not on file';

/** The id a new ticket gets (the app's existing TT-nnnnnn form). */
const newTicketId = (): string => `TT-${Date.now().toString().slice(-6)}`;

const readDraft = (key: string): Draft | undefined => {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? 'null') ?? undefined;
  } catch {
    return undefined;
  }
};

const clock = (iso?: string): string | undefined => (iso ? new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : undefined);

function Fact({ label, value, stacked }: { label: string; value?: string; stacked?: boolean }) {
  return (
    <div className={`${stacked ? 'ticket-fact-stacked' : 'ticket-fact'} row-rule`}>
      <dt className="text-muted">{label}</dt>
      <dd className={`${stacked ? 'text-[length:var(--fs-body)]' : 'value-right'} ${value ? 'text-fg' : 'text-muted'}`}>{value ?? NO}</dd>
    </div>
  );
}

function SectionTitle({ n, children }: { n: string; children: string }) {
  return (
    <h2 className="ticket-section-title">
      <span className="ticket-section-num">{n}</span>
      {children}
    </h2>
  );
}

/**
 * Create Ticket (BRSD #02-#05 and ATT-01). Reached from the Preview's Create Ticket in Customer 360. The customer, service and interaction are carried
 * forward and the classification is pre-filled from the query (CRE-03); the agent may change the classification (CRE-01.6, CRE-04) and picks the
 * MSISDNs (CRE-05); priority, severity, SLA and queue are derived and read-only (CRE-07/08, ASG-01/02); documents are scanned or uploaded (ATT-01);
 * a duplicate stops the submit (ASC-01); every edit is kept as a draft (CRE-06.1).
 */
export function CreateTicketPage() {
  const { state } = useLocation();
  const ctx = state as CreateTicketContext | null;
  const navigate = useNavigate();
  const persona = useAppSelector((s) => s.persona.activePersonaId);
  const pushToast = useAction(notificationActions.pushToast);
  const createRecord = useEntityOps().createRecord;
  const existing = (useEntityRecords('trouble-tickets') ?? []) as unknown as ExistingTicket[];
  const guard = useRestrictedCustomers();
  const catalogue = useQueryIssueCatalogue();
  const [now] = useState(() => Date.now()); // the clock for the duplicate window, read once

  const key = ctx ? draftKey(ctx.customer.customerId, ctx.issue.id) : '';
  const [draft] = useState(() => (key ? readDraft(key) : undefined));
  const [description, setDescription] = useState(draft?.description ?? ctx?.description ?? '');
  const [actualIssue, setActualIssue] = useState(draft?.actualIssue ?? ctx?.issue.ticketActualIssue ?? '');
  const [refs, setRefs] = useState<string[]>(draft?.refs ?? (ctx?.lineRef ? [ctx.lineRef] : []));
  const [queue, setQueue] = useState(draft?.queue ?? '');
  const [source, setSource] = useState(draft?.source ?? present(ctx?.issue.source) ?? '');
  const [ttCategory, setTtCategory] = useState(draft?.ttCategory ?? present(ctx?.issue.ticketCategory) ?? '');
  const [area, setArea] = useState(draft?.area ?? present(ctx?.issue.area) ?? '');
  const [subArea, setSubArea] = useState(draft?.subArea ?? present(ctx?.issue.subArea) ?? '');
  const [attachments, setAttachments] = useState<AttachmentMeta[]>(draft?.attachments ?? []);
  const [savedAt, setSavedAt] = useState<string | undefined>(draft?.savedAt);
  const [lineSearch, setLineSearch] = useState('');
  const [bulk, setBulk] = useState('');
  const [bulkNote, setBulkNote] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);

  // CRE-06.1: every edit is kept, so leaving for another view and coming back loses nothing. `savedAt` is stamped by the edit handlers below.
  useEffect(() => {
    if (!key) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ description, actualIssue, refs, queue, source, ttCategory, area, subArea, attachments, savedAt } satisfies Draft));
    } catch {
      /* storage blocked: the draft simply is not kept */
    }
  }, [key, description, actualIssue, refs, queue, source, ttCategory, area, subArea, attachments, savedAt]);
  const stamp = () => setSavedAt(new Date().toISOString());

  const header = <WizardTitleBand title="Create Ticket" titleAction={<Button variant="secondary" size="sm" onClick={() => navigate(-1)}>Back</Button>} />;
  const canCreate = canPerformFeature(persona, 'tickets.dashboard', 'Create');

  const lines = ctx?.lines ?? [];
  const selected = lines.filter((l) => refs.includes(l.ref));
  const msisdns = selected.map((l) => l.identifier);
  const classifiedArea = [area, subArea].filter(Boolean).join(' - ');
  const duplicates = ctx ? findDuplicates({ customerId: ctx.customer.customerId, category: ctx.serviceType, area: classifiedArea, msisdns }, existing, now) : { open: [], reopenable: [] };

  if (!ctx) {
    return (
      <div className="p-8">
        <div className="page-bleed mb-6">{header}</div>
        <Card className="p-6">
          <p className="muted-body mb-3">A ticket is started from a customer's query: open the customer, search for the issue and choose Preview Details, then Create Ticket.</p>
          <Link to="/customer-search"><Button>Find a Customer</Button></Link>
        </Card>
      </div>
    );
  }
  if (!canCreate) {
    return (
      <div className="p-8">
        <div className="page-bleed mb-6">{header}</div>
        <div className="notice-warning p-3" role="alert">Your role cannot create tickets.</div>
      </div>
    );
  }

  const { customer, issue, serviceType } = ctx;
  const issues = catalogue?.issues ?? [];
  const options = classificationOptions(issues, area || undefined);
  // The query's own values stay selectable even when the workbook's lists would not otherwise carry them.
  const withCurrent = (list: string[], v: string) => (v && !list.includes(v) ? [...list, v] : list);
  const blocked = guard.ready && guard.isRestricted(customer.customerId);
  const routing = routeTicket(issue, customer, customer.preferredLanguage);
  const queueRequired = issue.routing === 'outlet';
  const finalQueue = routing?.queue ?? (queueRequired ? queue : DEFAULT_QUEUE);
  const priority = derivePriorityFromSegment(customer.segment);
  const slaHours = slaTargetHours(customer.nationality);
  const severity = severityFor(issues, issue, area || undefined, subArea || undefined);
  const severityNote = area === present(issue.area) && subArea === present(issue.subArea) ? present(issue.severityComment) : undefined;
  const ticketType = ticketTypeOf(serviceType);
  const missing = missingFields({ description, selectedLines: selected.length, availableLines: lines.length, queueRequired, queue, classification: { source, ttCategory, area, subArea } });
  const canSubmit = missing.length === 0 && duplicates.open.length === 0 && !blocked && guard.ready && !submitting;

  const shownLines = lines.filter((l) => !lineSearch.trim() || `${l.identifier} ${l.label}`.toLowerCase().includes(lineSearch.trim().toLowerCase()));
  const toggle = (ref: string, on: boolean) => {
    setRefs((r) => (on ? [...new Set([...r, ref])] : r.filter((x) => x !== ref)));
    stamp();
  };
  const addBulk = () => {
    const { matched, unknown } = parseBulkNumbers(bulk, lines);
    setRefs((r) => [...new Set([...r, ...matched.map((m) => m.ref)])]);
    stamp();
    setBulk('');
    setBulkNote(unknown.length ? `Not on this customer's account: ${unknown.join(', ')}` : matched.length ? `${matched.length} added.` : undefined);
  };
  const attach = (files: File[]) => {
    setAttachments((a) => addAttachments(a, files));
    stamp();
  };

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const ticketId = newTicketId();
      const base = buildNewTicketRecord({
        ticketId,
        customerId: customer.customerId,
        issueType: serviceType,
        area: classifiedArea,
        template: issue.name,
        templateContent: description,
        actualIssue: actualIssue || undefined,
        queue: finalQueue,
        priority,
        slaTargetHours: slaHours,
        severity,
        createdBy: currentAgentId(),
      });
      // The classification (CRE-03.1), the MSISDNs (CRE-05), the link to the interaction (CRE-03.1g) and the documents (ATT-01) travel with the ticket.
      await createRecord('trouble-tickets', {
        ...base,
        msisdns,
        ticketType,
        queryCategory: present(issue.category),
        queryIssue: issue.name,
        source,
        ttCategory,
        subArea,
        interactionId: ctx.interactionId,
        attachments,
      });
      try {
        sessionStorage.removeItem(key);
        // The ticket is raised, so the query that led to it is finished: Customer 360 starts the next one from the search (it is kept while the agent only steps away).
        sessionStorage.removeItem(queryFlowKey(customer.customerId));
      } catch {
        /* nothing to clear */
      }
      pushToast('success', `Ticket ${ticketId} was created for "${issue.name}".`);
      navigate(`${DETAIL_PATH}?id=${ticketId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8">
      <div className="page-bleed mb-6">{header}</div>
      {blocked && <RestrictedCustomerNotice compact />}

      <div className="wrap-loose gap-x-6 gap-y-2 mb-4 caption-secondary" aria-label="Ticket summary">
        <span>Agent ID <b>{currentAgentId()}</b></span>
        <span>Linked Activity <b>{ctx.interactionId}</b></span>
        <span>Priority <b>{priority}</b></span>
        {savedAt && <Badge variant="success">Auto-saved {clock(savedAt)}</Badge>}
      </div>

      {duplicates.open.length > 0 && (
        <div className="notice-warning p-3 mb-4" role="alert">
          <p className="feature-line">A matching ticket already exists for this customer, so another cannot be created.</p>
          <ul className="stack">
            {duplicates.open.map((d) => (
              <li key={d.ticketId} className="row gap-3">
                <span className="font-semibold">{d.ticketId}</span>
                <Badge variant="filled-neutral">{d.status}</Badge>
                <Button variant="secondary" size="sm" onClick={() => navigate(`${DETAIL_PATH}?id=${d.ticketId}`)}>View Ticket</Button>
              </li>
            ))}
          </ul>
          <p className="caption-secondary mt-2">Open the ticket to escalate it with a reason.</p>
        </div>
      )}
      {duplicates.reopenable.length > 0 && duplicates.open.length === 0 && (
        <div className="notice-info p-3 mb-4">
          <p className="feature-line">A matching ticket was closed in the last 7 days. It can be reopened from the ticket.</p>
          <ul className="stack">
            {duplicates.reopenable.map((d) => (
              <li key={d.ticketId} className="row gap-3">
                <span className="font-semibold">{d.ticketId}</span>
                <Button variant="secondary" size="sm" onClick={() => navigate(`${DETAIL_PATH}?id=${d.ticketId}`)}>View Ticket</Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="ticket-layout">
        <div className="ticket-form">
          <Card className="ticket-section p-6">
            <SectionTitle n="01">Customer and Service</SectionTitle>
            <div className="split-nowrap">
              <h3 className="caption-heading">Service MSISDNs</h3>
              <Badge variant="danger">Required</Badge>
            </div>
            {lines.length === 0 ? (
              <p className="muted-body">This customer has no mobile or fixed line on the account.</p>
            ) : (
              <>
                <div className="stack">
                  <label htmlFor="tt-line-search" className="caption-secondary">Find a Service</label>
                  <SearchField id="tt-line-search" placeholder="Search by number or plan" value={lineSearch} onChange={(e) => setLineSearch(e.target.value)} onClear={() => setLineSearch('')} />
                </div>
                <ul className="ticket-lines" aria-label="Customer lines">
                  {shownLines.map((l) => (
                    <li key={l.ref} className="row-rule">
                      <label className="ticket-line">
                        <Checkbox aria-label={`Select ${l.identifier}`} checked={refs.includes(l.ref)} onCheckedChange={(c) => toggle(l.ref, c === true)} />
                        <span className="font-semibold">{l.identifier}</span>
                        <span className="caption-secondary ml-auto">{l.label}</span>
                      </label>
                    </li>
                  ))}
                  {shownLines.length === 0 && <li className="muted-body py-3">No line matches the search.</li>}
                </ul>
                <Textarea label="Add Several Numbers" placeholder="Paste numbers separated by commas, spaces or new lines" value={bulk} onChange={(e) => setBulk(e.target.value)} />
                <div className="row gap-3">
                  <Button variant="secondary" onClick={addBulk} disabled={!bulk.trim()}>Add Numbers</Button>
                  {bulkNote && <span className="caption-secondary" role="status">{bulkNote}</span>}
                </div>
              </>
            )}
          </Card>

          <Card className="ticket-section p-6">
            <SectionTitle n="02">Classification</SectionTitle>
            <p className="caption-secondary">Type: {ticketType ?? NO} &middot; Service: {serviceType}</p>
            <div className="fields fields-2">
              <Select label="Source (Required)" value={source} onChange={(e) => { setSource(e.target.value); stamp(); }} placeholder="Select a source" options={withCurrent(options.sources, source).map((v) => ({ value: v, label: v }))} />
              <Select label="TT Category (Required)" value={ttCategory} onChange={(e) => { setTtCategory(e.target.value); stamp(); }} placeholder="Select a category" options={withCurrent(options.ttCategories, ttCategory).map((v) => ({ value: v, label: v }))} />
              <Select
                label="Area (Required)"
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  setSubArea(''); // the Sub Area list follows the Area
                  stamp();
                }}
                placeholder="Select an area"
                options={withCurrent(options.areas, area).map((v) => ({ value: v, label: v }))}
              />
              <Select label="Sub Area (Required)" value={subArea} onChange={(e) => { setSubArea(e.target.value); stamp(); }} placeholder="Select a sub area" options={withCurrent(options.subAreas, subArea).map((v) => ({ value: v, label: v }))} helperText="Sub Area values follow the Area." />
            </div>
            <dl className="ticket-strip">
              <div className="ticket-strip-pair">
                <dt className="text-muted">Query Issue</dt>
                <dd className="font-medium">{issue.name}</dd>
              </div>
              <div className="ticket-strip-pair">
                <dt className="text-muted">Query Category</dt>
                <dd className="font-medium">{present(issue.category) ?? NO}</dd>
              </div>
            </dl>
          </Card>

          <Card className="ticket-section p-6">
            <SectionTitle n="03">Issue Details</SectionTitle>
            <Textarea label="Ticket Description (Required)" value={description} onChange={(e) => { setDescription(e.target.value); stamp(); }} placeholder="Describe the issue and what has been checked." helperText="Carries the troubleshooting context of the linked activity." />
            <Select
              label="Actual Issue (Optional)"
              value={actualIssue}
              onChange={(e) => { setActualIssue(e.target.value); stamp(); }}
              placeholder="Select the actual issue"
              options={[...new Set([...TT_ACTUAL_ISSUES, ...(ctx.issue.ticketActualIssue ? [ctx.issue.ticketActualIssue] : [])])].map((i) => ({ value: i, label: i }))}
            />
          </Card>

          <Card className="ticket-section p-6">
            <SectionTitle n="04">Attachments</SectionTitle>
            <p className="caption-secondary">Optional. Scan or upload any number of files of any type.</p>
            {attachments.length > 0 && (
              <ul aria-label="Attached files">
                {attachments.map((a) => (
                  <li key={`${a.name}-${a.size}`} className="row-between text-[length:var(--fs-body)] row-rule py-1">
                    <span>{a.name} <span className="caption-muted">({Math.max(1, Math.round(a.size / 1024))} KB)</span></span>
                    <Button variant="ghost" size="icon-sm" aria-label={`Remove ${a.name}`} onClick={() => { setAttachments(attachments.filter((x) => x !== a)); stamp(); }}>×</Button>
                  </li>
                ))}
              </ul>
            )}
            <div className="cluster">
              <DocumentCaptureActions what="ticket attachment" documentType="Ticket Attachment" accept="*/*" uploadOnWeb multiple onFile={(f) => attach([f])} onUploadMany={attach} />
            </div>
          </Card>
        </div>

        <aside className="ticket-aside" aria-label="Customer and assignment">
          <Card className="ticket-section p-6">
          <div className="stack">
            <div className="split-nowrap">
              <p className="eyebrow">Customer</p>
              {customer.segment && <Badge variant="danger">{customer.segment}</Badge>}
            </div>
            <h2 className="title title-lg font-semibold">{customer.name ?? NO}</h2>
          </div>
          <dl className="border-t border-border-soft">
            <Fact label="Account Number" value={customer.accountId} />
            <Fact label="Customer ID" value={customer.customerId} />
            <Fact label="Contact Number" value={customer.phone} />
            <Fact label="Contact Email" value={customer.email} />
            <Fact label="Service Type" value={serviceType} />
            <Fact label="CPE Details" />
          </dl>
          </Card>

          <Card className="ticket-section p-6">
          <h2 className="ticket-section-title">Priority, Severity and Assignment</h2>
          <dl>
            <Fact label="Priority" value={priority} />
            <Fact label="Severity" value={severity} />
            {severityNote && <Fact stacked label="Severity Condition" value={severityNote} />}
            <Fact label="SLA Target" value={`${slaHours} hours`} />
            <Fact label="Queue" value={queueRequired ? queue || undefined : finalQueue} />
          </dl>
          {queueRequired && (
            <Select label="Queue (Required)" value={queue} onChange={(e) => { setQueue(e.target.value); stamp(); }} placeholder="Select a queue" options={TICKET_QUEUES.map((q) => ({ value: q, label: q }))} helperText={routing?.basis} />
          )}
          </Card>
        </aside>
      </div>

      <div className="actions-end mt-6">
        {missing.length > 0 && <span className="caption-secondary mr-auto" role="status">Required: {missing.join(', ')}</span>}
        <Button variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
        <Button onClick={submit} disabled={!canSubmit}>{submitting ? 'Submitting…' : 'Submit Ticket'}</Button>
      </div>
    </div>
  );
}
