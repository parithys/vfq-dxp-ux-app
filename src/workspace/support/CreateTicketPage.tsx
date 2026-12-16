import { useEffect, useState } from 'react';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { compactStepDetail } from '../../modules/trouble-ticketing-complaints/screens/troubleshootingStepModel';
import { formatTime } from '../../lib/format';
import { Badge, Button, Card, Input, Select, Textarea, WizardTitleBand } from '@vfq-it-stack/dxp-ui';
import { DocumentCaptureActions } from '../../capabilities';
import { Link, useLocation, useNavigate } from '../../lib/router';
import { useRestrictedCustomers } from '../../hooks/useRestrictedCustomers';
import { RestrictedCustomerNotice } from '../../components/patterns/RestrictedCustomerNotice';
import { canPerformFeature } from '../../engines/personaEngine';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { notificationActions } from '../../stores/notificationSlice';
import { useAction, useAppSelector } from '../../stores/hooks';
import { currentAgentId } from '../../stores/currentAgent';
import { listEntities } from '../../services/entityOps';
import { CANCELLATION_REASONS, DEFAULT_QUEUE, TICKET_QUEUES, TT_ACTUAL_ISSUES, buildNewTicketRecord, derivePriorityFromSegment, slaTargetHours } from '../../data/reference/ticketReferenceData';
import { interactionKey } from '../customer360/queryFlow/interactionModel';
import type { ExternalCapture, TroubleshootingStep } from '../customer360/queryFlow/interactionModel';
import { meaningful, queryFlowKey, routeTicket, useQueryIssueCatalogue } from '../customer360/queryFlow/queryFlowModel';
import type { QueryIssue } from '../customer360/queryFlow/queryFlowModel';
import { TICKET_TYPES, addAttachments, classificationOptions, cpeForCustomer, draftKey, findDuplicates, isVisibleFor, issueFieldEntries, issueFieldGroups, missingFields, missingIssueFields, parseBulkNumbers, present, severityFor, ticketTypeOf } from './createTicketModel';
import type { CpeRecord, IssueFieldDef, IssueFieldsConfig, TicketRules } from './createTicketModel';
import { useIssueFieldsConfig } from './issueFields';
import { AllTicketAttributes } from './AllTicketAttributes';
import { Drawer } from '../../capabilities';
import { CARD_IDLE, CARD_SELECTED, SelectedTick } from '../../components/primitives/offerCardParts';
import { SelectMsisdnsDrawer } from './SelectMsisdnsDrawer';
import { buildTicketDraftRecord, uniqueDraftNumber } from './ticketDraftModel';
import type { TicketDraftRecord } from './ticketDraftModel';
import { qar } from '../customer360/sections/c360KitModel';
import { useTicketRules } from './ticketRules';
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
    /** Individual / business, as the customer record states it. */
    accountType?: string;
    /** The account the ticket's customer holds. */
    accountId?: string;
  };
  issue: QueryIssue;
  serviceType: string;
  lines: Line[];
  /** The MSISDN the Preview was for in the query flow (the first selected). */
  lineRef?: string;
  /** Every MSISDN the agent selected in the query flow: none, one or several. */
  lineRefs?: string[];
  /** The auto-stamped description built from the Preview's details (the troubleshooting context of the interaction). */
  description: string;
  /** The interaction (activity) the query was started on; the ticket is linked to it (CRE-03.1g). */
  interactionId: string;
  /** What the Knowledge Base gave for the query, with any change a permitted agent made: the interaction's Interaction Type, Topic, Sub-topic and Area. */
  classification: { interactionType?: string; topic?: string; subTopic?: string; area?: string };
  /** The steps the agent took while troubleshooting, and what the external systems (AM, BNG, IN ...) returned; copied to the ticket when no duplicate is found. */
  troubleshooting?: TroubleshootingStep[];
  external?: ExternalCapture[];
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
  issueValues?: Record<string, string>;
  ticketType?: string;
  /** The severity the agent chose over the derived one (CRE-08 derives it; the agent may change it). */
  severity?: string;
  /** The ticket number the draft will become, fixed when the draft is first made so what the agent sees is what is created. */
  ticketId?: string;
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

function Fact({ label, value, stacked, lines }: { label: string; value?: string; stacked?: boolean; /** Several values, one below the other. */ lines?: string[] }) {
  return (
    <div className={`${stacked ? 'ticket-fact-stacked' : 'ticket-fact'} row-rule`}>
      <dt className="text-muted">{label}</dt>
      <dd className={`${stacked ? 'text-[length:var(--fs-body)]' : 'value-right'} ${value || lines?.length ? 'text-fg' : 'text-muted'}`}>
        {lines?.length ? lines.map((l) => <span key={l} className="block">{l}</span>) : value ?? NO}
      </dd>
    </div>
  );
}

function SectionTitle({ children, required }: { children: string; required?: boolean }) {
  return (
    <h2 className="ticket-section-title">
      {children}
      {required && <span className="text-[var(--field-border-error)]" aria-hidden="true"> *</span>}
    </h2>
  );
}

/**
 * Create Ticket (BRSD #02-#05 and ATT-01). Reached from the Preview's Create Ticket in Customer 360. The customer, service and interaction are carried
 * forward and the classification is pre-filled from the query (CRE-03); the agent may change the classification (CRE-01.6, CRE-04) and picks the
 * MSISDNs (CRE-05); priority, severity, SLA and queue are derived and read-only (CRE-07/08, ASG-01/02); documents are scanned or uploaded (ATT-01);
 * a duplicate stops the submit (ASC-01); every edit is kept as a draft (CRE-06.1).
 */
/** The Actual Issue a ticket starts with: the workbook's own value for the query issue, else the query issue's name (the agent can choose another). */
const defaultActualIssue = (issue: { name: string; ticketActualIssue?: string }): string => meaningful(issue.ticketActualIssue) ?? issue.name;

export function CreateTicketPage() {
  const rules = useTicketRules();
  const issueFields = useIssueFieldsConfig();
  // The form's first values depend on the configured rules and fields, so it opens once they are read.
  return rules && issueFields.ready ? <CreateTicketForm rules={rules} fieldsConfig={issueFields.config} /> : null;
}

function CreateTicketForm({ rules, fieldsConfig }: { rules: TicketRules; fieldsConfig: IssueFieldsConfig | undefined }) {
  const { state } = useLocation();
  const ctx = state as CreateTicketContext | null;
  const navigate = useNavigate();
  const persona = useAppSelector((s) => s.persona.activePersonaId);
  const pushToast = useAction(notificationActions.pushToast);
  const createRecord = useEntityOps().createRecord;
  const agentName = useAppSelector((s) => s.auth.profile?.name) ?? currentAgentId();
  const removeRecord = useEntityOps().removeRecord;
  const savedDrafts = (useEntityRecords('ticket-drafts') ?? []) as unknown as TicketDraftRecord[];
  const updateRecord = useEntityOps().updateRecord;
  const existing = (useEntityRecords('trouble-tickets') ?? []) as unknown as ExistingTicket[];
  const guard = useRestrictedCustomers();
  const catalogue = useQueryIssueCatalogue();
  const auto = (f: TicketRules['autoPopulate'][number]) => rules.autoPopulate.includes(f);
  const info = (f: TicketRules['additionalInformation'][number]) => rules.additionalInformation.includes(f);
  const accounts = (useEntityRecords('accounts') ?? []) as unknown as { accountId: string; customerId?: string }[];
  const assets = (useEntityRecords('installed-assets') ?? []) as unknown as { accountId?: string | null; orderNumber?: string | null }[];
  const cpeDevices = (useEntityRecords('cpe-devices') ?? []) as unknown as CpeRecord[];
  const areaRecords = (useEntityRecords('qatar-areas') ?? []) as unknown as { area?: string }[];
  const balances = (useEntityRecords('in-platform-balances') ?? []) as unknown as { customerId?: string; mainBalanceQAR?: number }[];
  const [now] = useState(() => Date.now()); // the clock for the duplicate window, read once

  const key = ctx ? draftKey(ctx.customer.customerId, ctx.issue.id) : '';
  const [draft] = useState(() => (key ? readDraft(key) : undefined));
  const [description, setDescription] = useState(draft?.description ?? ctx?.description ?? '');
  const [actualIssue, setActualIssue] = useState(draft?.actualIssue ?? (ctx ? defaultActualIssue(ctx.issue) : ''));
  // The number chosen in the Preview is the ticket's service line; a saved draft only overrides it when the draft holds a selection of its own.
  const [refs, setRefs] = useState<string[]>(draft?.refs?.length ? draft.refs : ctx?.lineRefs?.length ? ctx.lineRefs : ctx?.lineRef ? [ctx.lineRef] : []);
  const [queue, setQueue] = useState(draft?.queue ?? '');
  const [source, setSource] = useState(draft?.source ?? (auto('source') ? present(ctx?.issue.source) : undefined) ?? '');
  const [ttCategory, setTtCategory] = useState(draft?.ttCategory ?? (auto('ttCategory') ? present(ctx?.issue.ticketCategory) : undefined) ?? '');
  // The TT Category the system derived from the query is shown with the derived fields; one it could not derive is chosen by the agent.
  const ttDerived = auto('ttCategory') && !!present(ctx?.issue.ticketCategory);
  const [area, setArea] = useState(draft?.area ?? (auto('area') ? present(ctx?.classification.area) ?? present(ctx?.issue.area) : undefined) ?? '');
  const [subArea, setSubArea] = useState(draft?.subArea ?? (auto('subArea') ? present(ctx?.issue.subArea) : undefined) ?? '');
  const [attachments, setAttachments] = useState<AttachmentMeta[]>((draft?.attachments ?? []).map((a) => ({ ...a, scan: a.scan ?? 'Passed' }))); // a file saved in a draft before scan results were recorded is one the prototype passed
  const [issueValues, setIssueValues] = useState<Record<string, string>>(draft?.issueValues ?? {});
  const [draftTicketId, setDraftTicketId] = useState(() => draft?.ticketId ?? newTicketId());
  const [severityChoice, setSeverityChoice] = useState<string>(draft?.severity ?? '');
  const [typeChoice, setTypeChoice] = useState<string>(draft?.ticketType ?? '');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [msisdnsOpen, setMsisdnsOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelDetails, setCancelDetails] = useState('');
  const [savedAt, setSavedAt] = useState<string | undefined>(draft?.savedAt);
  const [bulk, setBulk] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Set when Submit is chosen with something missing: from then on each missing field is marked and says what is needed.
  const [attempted, setAttempted] = useState(false);

  // CRE-06.1: every edit is kept, so leaving for another view and coming back loses nothing. `savedAt` is stamped by the edit handlers below.
  useEffect(() => {
    if (!key) return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ description, actualIssue, refs, queue, source, ttCategory, area, subArea, attachments, issueValues, ticketType: typeChoice, severity: severityChoice, ticketId: draftTicketId, savedAt } satisfies Draft));
    } catch {
      /* storage blocked: the draft simply is not kept */
    }
  }, [key, description, actualIssue, refs, queue, source, ttCategory, area, subArea, attachments, issueValues, typeChoice, severityChoice, draftTicketId, savedAt]);
  const stamp = () => setSavedAt(new Date().toISOString());

  const header = <WizardTitleBand title="Create Ticket" />;
  const canCreate = canPerformFeature(persona, 'tickets.dashboard', 'Create');

  const lines = ctx?.lines ?? [];
  // In the order chosen: the first is the primary service line of the ticket.
  const selected = refs.map((r) => lines.find((l) => l.ref === r)).filter((l): l is Line => !!l);
  const msisdns = selected.map((l) => l.identifier);
  const classifiedArea = [area, subArea].filter(Boolean).join(' - ');
  const duplicates = ctx ? findDuplicates({ customerId: ctx.customer.customerId, category: ctx.serviceType, area: classifiedArea, msisdns }, existing, now, rules) : { open: [], reopenable: [] };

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
  const derivedSeverity = severityFor(issues, issue, area || undefined, subArea || undefined);
  const severity = severityChoice || derivedSeverity;
  const severityNote = area === present(issue.area) && subArea === present(issue.subArea) ? present(issue.severityComment) : undefined;
  // What the query says it is (a configured rule, else the service type's wording); when it says none, the agent chooses from the three types.
  const derivedType = auto('ticketType') ? ticketTypeOf(serviceType, { serviceType, category: issue.category, issue: issue.name }, rules.ticketTypeRules) : undefined;
  const ticketType = derivedType ?? (TICKET_TYPES.find((t) => t === typeChoice) ?? undefined);
  // No duplicate found (none open, none to reopen): the interaction's troubleshooting steps and external-system details go to the ticket.
  const transfer = rules.transferTroubleshooting && duplicates.open.length === 0 && duplicates.reopenable.length === 0;
  const steps = ctx.troubleshooting ?? [];
  const external = ctx.external ?? [];
  const cpe = cpeForCustomer(customer.customerId, accounts, assets, cpeDevices);
  const cpeText = cpe.map((c) => [c.cpeModel, c.serialNumber && `S/N ${c.serialNumber}`].filter(Boolean).join(' ')).join('; ') || undefined;
  // The issue-specific fields for this query (the common group, the issue's template, Comments); Current Balance is the app's own value from the customer's balance record.
  // What the form already knows, for the read-only 'All Ticket Attributes' section (by data-model field name); the other attributes are left empty, not guessed.
  const attributeValues: Record<string, string | undefined> = {
    'Ticket ID': draftTicketId,
    'Agent ID': currentAgentId(),
    Account: customer.name,
    MSISDN: msisdns.join(', ') || undefined,
    'Account #': customer.accountId,
    'Ticket Type/ TT Category': [ticketType, ttCategory].filter(Boolean).join(' / ') || undefined,
    Plan: selected.map((l) => l.label).join(', ') || undefined,
    Language: customer.preferredLanguage,
    'Created By': agentName,
    Login: agentName,
    Description: description || undefined,
    Status: 'Not Solved',
    'Team Name': finalQueue,
    Team: finalQueue,
    Priority: priority,
    'Re-Open Count': '0',
    'Date Opened': new Date(now).toLocaleString('en-GB'),
    'Target Date': new Date(now + slaHours * 3600000).toLocaleString('en-GB'),
  };
  // What the ticket is about now: sections and fields that do not apply to it are not shown, and follow the query's category and the TT Category chosen.
  const about = { serviceType, category: issue.category, issue: issue.name, ttCategory };
  const showCpe = info('cpeDetails') && isVisibleFor(rules.visibility.cpeDetails, about);
  const groups = issueFieldGroups(fieldsConfig, issue.name, about);
  const balance = balances.find((b) => b.customerId === customer.customerId);
  const balanceText = balance?.mainBalanceQAR != null ? qar(balance.mainBalanceQAR) : undefined;
  const issueEntered: Record<string, string> = { ...issueValues, currentBalance: balanceText ?? '' };
  const setIssueValue = (key: string, value: string) => {
    setIssueValues((v) => ({ ...v, [key]: value }));
    stamp();
  };
  const missing = [
    ...missingFields({ description, selectedLines: selected.length, availableLines: lines.length, queueRequired, queue, classification: { source, ttCategory, area, subArea }, attachments: attachments.length }),
    ...missingIssueFields(groups, issueEntered),
  ];
  const canSubmit = missing.length === 0 && duplicates.open.length === 0 && !blocked && guard.ready && !submitting;
  // Choosing Submit with something missing marks the fields instead of doing nothing; nothing the agent entered is touched.
  const flag = (label: string): string | undefined => (attempted && missing.includes(label) ? `${label} is required.` : undefined);
  // Cancel Ticket drops the draft and leaves; Save and Exit leaves with the draft kept (it is already saved as the agent types) so the ticket can be continued from the same query.
  // A saved draft ends with the ticket: submitted or cancelled, it leaves the Draft Tickets list.
  const dropSavedDraft = async () => {
    if (savedDrafts.some((d) => d.draftId === draftTicketId)) await removeRecord('ticket-drafts', 'draftId', draftTicketId).catch(() => undefined);
  };
  const cancelTicket = async () => {
    // A reason is required to cancel; the additional details are optional.
    if (!cancelReason) return;
    try {
      sessionStorage.removeItem(key);
    } catch {
      /* storage blocked: there is no kept draft to drop */
    }
    // The interaction the query started stays recorded on the customer; it notes that its ticket draft was cancelled, and why when the agent said.
    await updateRecord('customer-activities', 'activityNumber', ctx.interactionId, { draftCancelledAt: new Date().toISOString(), draftCancelReason: cancelReason, ...(cancelDetails.trim() ? { draftCancelDetails: cancelDetails.trim() } : {}) });
    await dropSavedDraft();
    pushToast('info', `Ticket draft ${draftTicketId} was cancelled.`);
    setCancelOpen(false);
    navigate(-1);
  };
  // Save and Exit keeps the ticket as a draft without submitting it: a draft number (the number the ticket will get, made unique here), every value entered, and the query's context, so
  // the agent can find it in Tickets & Support > Draft Tickets, reopen it, change it and carry on.
  const saveAndExit = async () => {
    const taken = new Set([...existing.map((t) => t.ticketId), ...savedDrafts.filter((d) => d.draftId !== draftTicketId).map((d) => d.draftId)]);
    const draftId = uniqueDraftNumber(draftTicketId, taken);
    const savedNow = new Date().toISOString();
    const form = { description, actualIssue, refs, queue, source, ttCategory, area, subArea, attachments, issueValues, ticketType: typeChoice, severity: severityChoice, ticketId: draftId, savedAt: savedNow };
    const record = buildTicketDraftRecord({ draftId, context: ctx, form, msisdns, savedAt: savedNow, savedBy: currentAgentId() });
    try {
      if (savedDrafts.some((d) => d.draftId === draftId)) await updateRecord('ticket-drafts', 'draftId', draftId, record as unknown as Record<string, unknown>);
      else await createRecord('ticket-drafts', record as unknown as Record<string, unknown>);
    } catch {
      pushToast('error', 'The draft could not be saved. Try again.');
      return;
    }
    setDraftTicketId(draftId);
    pushToast('success', `Draft ${draftId} saved. Continue it from Tickets & Support, Draft Tickets.`);
    navigate(-1);
  };
  const trySubmit = () => {
    if (missing.length > 0) {
      setAttempted(true);
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"], [data-invalid="true"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    void submit();
  };

  const areaOptions = [...new Set(areaRecords.map((r) => r.area).filter((x): x is string => !!x))].sort((x, y) => x.localeCompare(y));
  const issueField = (f: IssueFieldDef) => {
    const value = f.type === 'auto' ? issueEntered[f.key] || NO : issueValues[f.key] ?? '';
    const error = flag(f.label);
    if (f.type === 'auto') return <Input key={f.key} label={f.label} value={value} disabled readOnly />;
    if (f.type === 'select' && f.display === 'cards') {
      // A short list of slots (the preferred callback time) is chosen from cards, not a dropdown: the card chosen again is cleared.
      return (
        <div key={f.key} className="stack col-span-full" role="radiogroup" aria-label={f.label}>
          <span className="text-[length:var(--fs-label)] text-fg">{f.label}{f.required && <span className="text-[var(--field-border-error)]" aria-hidden="true"> *</span>}</span>
          <div className="option-card-row option-card-row-compact">
            {(f.options ?? []).map((o) => {
              const on = value === o;
              return (
                <button key={o} type="button" role="radio" aria-checked={on} onClick={() => setIssueValue(f.key, on ? '' : o)} className={`option-card option-card-center px-4 py-2.5 ${on ? CARD_SELECTED : CARD_IDLE}`}>
                  {on && <SelectedTick />}
                  <span className="body-text font-semibold">{o}</span>
                </button>
              );
            })}
          </div>
          {error && <span className="text-[length:var(--fs-caption)] text-danger" role="alert">{error}</span>}
        </div>
      );
    }
    if (f.type === 'select') {
      const options = (f.optionsFrom === 'qatar-areas' ? [...areaOptions, ...(f.options ?? [])] : f.options ?? []).map((o) => ({ value: o, label: o }));
      return <Select key={f.key} label={f.label} required={f.required} error={error} value={value} onChange={(e) => setIssueValue(f.key, e.target.value)} placeholder={`Select ${f.label}`} options={options} />;
    }
    if (f.multiline) return <div key={f.key} className="col-span-full"><Textarea label={f.label} required={f.required} error={error} value={value} onChange={(e) => setIssueValue(f.key, e.target.value)} /></div>;
    return <Input key={f.key} label={f.label} required={f.required} error={error} value={value} onChange={(e) => setIssueValue(f.key, e.target.value)} />;
  };

  const toggle = (ref: string, on: boolean) => {
    setRefs((r) => (on ? [...new Set([...r, ref])] : r.filter((x) => x !== ref)));
    stamp();
  };
  const addBulk = () => {
    const { matched } = parseBulkNumbers(bulk, lines);
    setRefs((r) => [...new Set([...r, ...matched.map((m) => m.ref)])]);
    stamp();
    setBulk('');
  };
  const attach = (files: File[]) => {
    setAttachments((a) => addAttachments(a, files));
    stamp();
  };

  // The first entries of the ticket's Activities timeline, oldest first: the interaction, the ticket created by the agent from it, and its submission to the queue
  // (the ticket is Unassigned until someone takes it). Each is a millisecond apart so they keep this order.
  const creationActivities = (createdAt: string) => {
    const t = Date.parse(createdAt);
    const at = (n: number) => new Date(t + n).toISOString();
    const interactionText = [ctx.classification.interactionType, issue.name].filter(Boolean).join(' - ');
    return [
      { type: 'Auto', description: interactionText ? `${interactionText} - Ticket created from Customer 360` : 'Ticket created from Customer 360', createdAt: at(0), createdBy: agentName, open: false, interaction: true },
      { type: 'Auto', description: `Ticket created by ${agentName} (from interaction ${ctx.interactionId}).`, createdAt: at(1), createdBy: agentName, open: false },
      { type: 'Auto', description: `Submitted to ${finalQueue} (Unassigned).`, createdAt: at(2), createdBy: agentName, open: false },
    ];
  };

  // BRSD NOT-01: the customer is told the ticket is registered, in their language, with the SMS template the app holds for a new complaint. Delivery is not built:
  // the message is written as a record, which the Activities timeline and the Workflow Log read. A template or number the records lack means no message, never a guessed one.
  const sendCreatedSms = async (ticketId: string) => {
    try {
      if (!customer.phone) return;
      const templates = await listEntities<{ keyword: string; bodyEn?: string; bodyAr?: string }>('sms-templates');
      const tpl = templates.find((x) => x.keyword === 'DEFAULT TT SMS TEMPLATE');
      const body = (customer.preferredLanguage === 'Arabic' && tpl?.bodyAr) || tpl?.bodyEn;
      if (!tpl || !body) return;
      await createRecord('osb-notifications', {
        messageId: `MSG-TT-${Date.now().toString().slice(-6)}`,
        orderId: ticketId,
        dbTimestamp: new Date(Date.now() + 3).toISOString(),
        server: 'OSB-PRD-NODE1',
        state: 'COMPLETED',
        node: 'Node1',
        pipeline: 'PS_VFQA_Communication_Pipeline',
        stage: 'SendSMS',
        inboundService: 'PS_VFQA_Communication',
        operation: 'CreateCommunication',
        smsText: `Auto SMS (${tpl.keyword}) to ${customer.phone}: ${body.replace(/\[Service Request\.SR Number\]/g, ticketId)}`,
      });
    } catch {
      /* the ticket is raised either way; a notification that could not be recorded is not a reason to undo it */
    }
  };

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const ticketId = draftTicketId;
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
        // The interaction's classification (what the Knowledge Base gave for the query, as a permitted agent left it).
        interactionType: ctx.classification.interactionType,
        topic: ctx.classification.topic,
        subTopic: ctx.classification.subTopic,
        source,
        ttCategory,
        subArea,
        interactionId: ctx.interactionId,
        // What the duplicate check found when the ticket was raised (the Workflow Log shows it as a step).
        duplicateCheck: {
          result: duplicates.reopenable.length ? `No open duplicate found; ${duplicates.reopenable.map((d) => d.ticketId).join(', ')} can be reopened` : 'No duplicate found',
          matchedOn: rules.duplicateCheck.matchFields,
        },
        // The ticket's timeline opens with what happened: the interaction it came from, who raised it, and where it went.
        activities: creationActivities(base.createdAt as string),
        // The description the agent submitted (the shared record builder keeps only a 40-character stand-in for it).
        description,
        // The issue-specific fields (location, device and network, the issue's template, comments), each with what was entered.
        issueFields: issueFieldEntries(groups, issueEntered),
        attachments,
        // Additional information, as configured: the customer's contact, the services concerned and the CPE on the account.
        ...(info('contactDetails') ? { contactDetails: { phone: customer.phone, email: customer.email } } : {}),
        ...(info('serviceDetails') ? { serviceDetails: selected.map((l) => ({ msisdn: l.identifier, plan: l.label })) } : {}),
        ...(showCpe && cpe.length ? { cpeDetails: cpe.map((c) => ({ id: c.id, model: c.cpeModel, serialNumber: c.serialNumber, macAddress: c.macAddress })) } : {}),
        // What was done and retrieved during the interaction (copied only when no duplicate ticket was found).
        ...(transfer ? { troubleshootingSteps: steps, externalSystemDetails: external } : {}),
      });
      await sendCreatedSms(ticketId);
      // The interaction the query was started on now carries the ticket.
      await updateRecord('customer-activities', 'activityNumber', ctx.interactionId, { ticketId, linkedTicketId: ticketId });
      try {
        sessionStorage.removeItem(key);
        sessionStorage.removeItem(interactionKey(customer.customerId));
        // The ticket is raised, so the query that led to it is finished: Customer 360 starts the next one from the search (it is kept while the agent only steps away).
        sessionStorage.removeItem(queryFlowKey(customer.customerId));
      } catch {
        /* nothing to clear */
      }
      await dropSavedDraft();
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
          <p className="feature-line">A matching ticket was closed in the last {rules.duplicateCheck.reopenWindowDays} days. It can be reopened from the ticket.</p>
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
            <SectionTitle>Classification</SectionTitle>
            <div className="fields fields-3">
              {!derivedType && (
                <Select
                  label="Ticket Type"
                  value={typeChoice}
                  onChange={(e) => { setTypeChoice(e.target.value); stamp(); }}
                  placeholder="Select a ticket type"
                  options={TICKET_TYPES.map((t) => ({ value: t, label: t }))}
                  helperText={ticketType ? `${rules.ticketTypeGuide[ticketType].whenToUse} Examples: ${rules.ticketTypeGuide[ticketType].examples}.` : 'Query: information or clarification. Complaint: a problem or dissatisfaction. Request: an action or change.'}
                />
              )}
              <Select label="Source" required error={flag('Source')} value={source} onChange={(e) => { setSource(e.target.value); stamp(); }} placeholder="Select a source" options={withCurrent(options.sources, source).map((v) => ({ value: v, label: v }))} />
              {!ttDerived && (
                <Select label="TT Category" required error={flag('TT Category')} value={ttCategory} onChange={(e) => { setTtCategory(e.target.value); stamp(); }} placeholder="Select a category" options={withCurrent(options.ttCategories, ttCategory).map((v) => ({ value: v, label: v }))} />
              )}
              <Select
                label="Area"
                required
                error={flag('Area')}
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  setSubArea(''); // the Sub Area list follows the Area
                  setSeverityChoice(''); // and the severity follows the Area and Sub Area again (CRE-08)
                  stamp();
                }}
                placeholder="Select an area"
                options={withCurrent(options.areas, area).map((v) => ({ value: v, label: v }))}
              />
              <Select label="Sub Area" required error={flag('Sub Area')} value={subArea} onChange={(e) => { setSubArea(e.target.value); setSeverityChoice(''); stamp(); }} placeholder="Select a sub area" options={withCurrent(options.subAreas, subArea).map((v) => ({ value: v, label: v }))} />
            </div>
            {/* The query's own details, kept out of the way until the agent wants them: a collapsed disclosure, opened to read them. */}
            <details className="ticket-disclosure">
              <summary>Interaction &amp; Network Details</summary>
              <dl className="ticket-strip">
                <div className="ticket-strip-pair">
                  <dt className="text-muted">Type</dt>
                  <dd className="font-medium">{ticketType ?? NO}</dd>
                </div>
                <div className="ticket-strip-pair">
                  <dt className="text-muted">Service</dt>
                  <dd className="font-medium">{/fixed/i.test(serviceType) ? 'Fixed/5G' : 'Mobile'}</dd>
                </div>
                {ttDerived && (
                  <div className="ticket-strip-pair">
                    <dt className="text-muted">TT Category</dt>
                    <dd className="font-medium">{ttCategory}</dd>
                  </div>
                )}
                <div className="ticket-strip-pair">
                  <dt className="text-muted">Query Issue</dt>
                  <dd className="font-medium">{issue.name}</dd>
                </div>
                <div className="ticket-strip-pair">
                  <dt className="text-muted">Query Category</dt>
                  <dd className="font-medium">{present(issue.category) ?? NO}</dd>
                </div>
                <div className="ticket-strip-pair">
                  <dt className="text-muted">Interaction Type</dt>
                  <dd className="font-medium">{ctx.classification.interactionType ?? NO}</dd>
                </div>
                <div className="ticket-strip-pair">
                  <dt className="text-muted">Topic</dt>
                  <dd className="font-medium">{ctx.classification.topic ?? NO}</dd>
                </div>
                <div className="ticket-strip-pair">
                  <dt className="text-muted">Sub-Topic</dt>
                  <dd className="font-medium">{ctx.classification.subTopic ?? NO}</dd>
                </div>
              </dl>
            </details>
          </Card>

          <Card className="ticket-section p-6">
            <SectionTitle>Issue Details</SectionTitle>
            <Textarea className="ticket-description" label="Ticket Description" required error={flag('Ticket Description')} value={description} onChange={(e) => { setDescription(e.target.value); stamp(); }} placeholder="Describe the issue and what has been checked." />
            <div className="fields fields-2">
              <Select
                label="Actual Issue"
                value={actualIssue}
                onChange={(e) => { setActualIssue(e.target.value); stamp(); }}
                placeholder="Select the actual issue"
                options={[...new Set([defaultActualIssue(ctx.issue), ...TT_ACTUAL_ISSUES])].filter(Boolean).map((i) => ({ value: i, label: i }))}
              />
              <Select
                label="Severity"
                value={severity ?? ''}
                onChange={(e) => { setSeverityChoice(e.target.value); stamp(); }}
                placeholder="Select a severity"
                options={withCurrent(options.severities, severity ?? '').map((v) => ({ value: v, label: v }))}
                helperText={severityChoice ? undefined : derivedSeverity ? 'Derived from the severity matrix; change it if needed.' : undefined}
              />
            </div>
            {groups.length > 0 && (
              <div className="stack gap-3 divider-top mt-4 pt-6">
                <div className="split-top gap-4">
                  <h3 className="title title-md font-semibold">{issue.name} &middot; issue-specific fields</h3>
                </div>
                {groups.map((g) =>
                  g.title === 'Location, Device & Network' ? (
                    // Collapsed until the agent opens it; its fields are optional, and what is entered is kept either way.
                    <details key={g.title} className="ticket-accordion">
                      <summary>{g.title}</summary>
                      <div className="fields fields-2 ticket-accordion-body">
                        {g.fields.map((f) => issueField(f))}
                      </div>
                    </details>
                  ) : (
                    <div key={g.title} className="stack gap-2">
                      {g.title !== 'Actual Issue' && <h4 className="caption-heading pt-4">{g.title}</h4>}
                      <div className="fields fields-2">
                        {g.fields.map((f) => issueField(f))}
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
            <AllTicketAttributes values={attributeValues} />
          </Card>

          <Card className="ticket-section p-6">
            <SectionTitle required>Attachments</SectionTitle>
            <p className="caption-secondary">Required. Scan or upload at least one file, of any type.</p>
            {attachments.length > 0 && (
              <ul aria-label="Attached files" className="data-rows-ruled">
                {attachments.map((a) => (
                  <li key={`${a.name}-${a.size}`} className="data-row">
                    <span>{a.name} <span className="caption-muted">({Math.max(1, Math.round(a.size / 1024))} KB)</span></span>
                    <span className="row gap-2">
                      {a.scan && <Badge variant="success">Scan {a.scan.toLowerCase()}</Badge>}
                      <Button variant="ghost" size="icon-sm" aria-label={`Remove ${a.name}`} onClick={() => { setAttachments(attachments.filter((x) => x !== a)); stamp(); }}>×</Button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {flag('Attachments') && <p role="alert" className="text-danger text-[length:var(--fs-caption)]">At least one attachment is required.</p>}
            <div className="cluster">
              <DocumentCaptureActions what="ticket attachment" documentType="Ticket Attachment" accept="*/*" uploadOnWeb multiple onFile={(f) => attach([f])} onUploadMany={attach} />
            </div>
          </Card>
        </div>

        <aside className="ticket-aside" aria-label="Customer and assignment">
          <Card className="ticket-section p-6">
          <div className="stack">
            <h2 className="title title-lg font-semibold">{customer.name ?? NO}</h2>
            {customer.segment && <Badge variant="danger" className="self-start">{customer.segment}</Badge>}
          </div>
          <dl className="border-t border-border-soft">
            <Fact label="Account Number" value={customer.accountId} />
            <Fact label="Customer ID" value={customer.customerId} />
            {info('contactDetails') && <Fact label="Contact Number" value={customer.phone} />}
            {info('contactDetails') && <Fact label="Contact Email" value={customer.email} />}
            <Fact label="Customer Type" value={customer.accountType ? customer.accountType.charAt(0) + customer.accountType.slice(1).toLowerCase() : undefined} />
            <Fact label="Service Type" value={serviceType} />
            {info('serviceDetails') && <Fact label="Service Details" lines={selected.map((l) => toLocalMsisdn(l.identifier))} />}
            {showCpe && <Fact label="CPE Details" value={cpeText} />}
          </dl>
          <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setMsisdnsOpen(true)}>
            Add More MSISDN
          </Button>
          </Card>

          {rules.transferTroubleshooting && (
            <Card className="ticket-section p-6">
              <div className="split-nowrap timeline-head">
                <h2 className="ticket-section-title">Troubleshooting</h2>
                {!transfer && <span className="caption-secondary">Not copied: a matching ticket was found</span>}
              </div>
              {steps.length === 0 && external.length === 0 ? (
                <p className="muted-body">No troubleshooting steps or external-system details were captured on this interaction.</p>
              ) : (
                <>
                  <ol className="timeline">
                    {steps.map((st, i) => (
                      <li key={i} className="timeline-item">
                        <span className="timeline-dot" aria-hidden="true" />
                        <span className="timeline-body">
                          <span className="body-text font-semibold">{st.step}</span>
                          {st.detail && <span className="caption-secondary">{compactStepDetail(st.detail)}</span>}
                        </span>
                        {st.at && <time className="caption-secondary shrink-0" dateTime={st.at}>{formatTime(st.at)}</time>}
                      </li>
                    ))}
                  </ol>
                  {external.map((c) => (
                    <div key={`${c.system}-${c.identifier}`}>
                      <p className="eyebrow">{c.system} - {c.identifier}</p>
                      <dl>
                        {Object.entries(c.fields).map(([k, v]) => (
                          <Fact key={k} label={k} value={v} />
                        ))}
                        {Object.keys(c.fields).length === 0 && <Fact label="Result" value="No data returned" />}
                      </dl>
                    </div>
                  ))}
                </>
              )}
            </Card>
          )}

          <Card className="ticket-section p-6">
          <h2 className="ticket-section-title">Priority, Severity and Assignment</h2>
          <dl>
            {/* How urgent it is and when, then who handles it, then where it came from. */}
            <Fact label="Priority" value={priority} />
            <Fact label="Severity" value={severity} />
            {severityNote && <Fact stacked label="Severity Condition" value={severityNote} />}
            <Fact label="SLA Target" value={`${slaHours} hours`} />
            <Fact label="Queue" value={queueRequired ? queue || undefined : finalQueue} />
            <Fact label="Agent ID" value={currentAgentId()} />
            <Fact label="Linked Activity" value={ctx.interactionId} />
          </dl>
          {queueRequired && (
            <Select label="Queue" required error={flag('Queue')} value={queue} onChange={(e) => { setQueue(e.target.value); stamp(); }} placeholder="Select a queue" options={TICKET_QUEUES.map((q) => ({ value: q, label: q }))} helperText={routing?.basis} />
          )}
          </Card>
        </aside>
      </div>

      <div className="actions-end floating-actions">
        {missing.length > 0 && <span className="caption-secondary mr-auto" role="status">Required: {missing.join(', ')}</span>}
        <Button variant="secondary" onClick={() => setCancelOpen(true)}>Cancel Ticket</Button>
        <Button variant="secondary" onClick={() => void saveAndExit()}>Save and Exit</Button>
        <Button onClick={trySubmit} disabled={duplicates.open.length > 0 || blocked || !guard.ready || submitting}>{submitting ? 'Submitting…' : 'Submit Ticket'}</Button>
      </div>

      <SelectMsisdnsDrawer
        open={msisdnsOpen}
        onClose={() => setMsisdnsOpen(false)}
        lines={lines}
        refs={refs}
        onToggle={toggle}
        onSelectMany={(many, on) => {
          setRefs((r) => (on ? [...r, ...many.filter((x) => !r.includes(x))] : r.filter((x) => !many.includes(x))));
          stamp();
        }}
        bulk={bulk}
        onBulk={setBulk}
        onAddBulk={addBulk}
        onRestore={(r) => { setRefs(r); stamp(); }}
      />

      <Drawer
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title="Cancel Ticket Draft"
        subtitle={`${draftTicketId} · ${issue.name} · not yet submitted`}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setCancelOpen(false)}>Keep Draft</Button>
            <Button onClick={() => void cancelTicket()} disabled={!cancelReason}>Cancel Ticket</Button>
          </div>
        }
      >
        <div className="stack gap-4">
          <div className="notice-warning p-3">The ticket has not been submitted. Cancelling discards the details entered so far. Activity {ctx.interactionId} stays recorded on the customer.</div>
          <Select label="Reason for Cancellation" required value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Select a reason" options={CANCELLATION_REASONS.map((r) => ({ value: r, label: r }))} />
          <Textarea label="Additional Details" value={cancelDetails} onChange={(e) => setCancelDetails(e.target.value)} placeholder="Add any other information about why this ticket is being cancelled" />
        </div>
      </Drawer>
    </div>
  );
}
