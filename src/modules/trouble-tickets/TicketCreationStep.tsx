import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Badge, Button, CLOSE, Card, IconButton, Modal, Select, Textarea, documentFileOf, forgetDocumentFile, readFileAsDataUrl, rememberDocumentFile } from '@vfq-it-stack/dxp-ui';
import { AttachmentsSection, Drawer } from '../../capabilities';
import type { ListedDocument } from '../../components/domain/DocumentList';
import { stripCountryCode, toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { interactionClosure } from '../../workspace/customer360/queryFlow/interactionModel';
import { PageFloatingBar } from '../../workspace/customer360/queryFlow/PageFloatingBar';
import { lineFitsServiceType, loadQueryIssueCatalogue, meaningful, useQueryIssueCatalogue } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { makePreviewResolver } from '../../workspace/customer360/queryFlow/previewFieldResolver';
import { lineDetailsOf, resolvePreviewRule } from '../../workspace/customer360/queryFlow/lineDetailsModel';
import type { LineDetails } from '../../workspace/customer360/queryFlow/lineDetailsModel';
import { queryTypeOfGuide } from './customerSnapshotModel';
import { SelectMsisdnsDrawer } from '../../workspace/support/SelectMsisdnsDrawer';
import { addAttachments, bulkSummary, classifyBulkNumbers, cpeForCustomer, isVisibleFor, mandatoryAttachments } from '../../workspace/support/createTicketModel';
import type { CpeRecord, ExistingTicket } from '../../workspace/support/createTicketModel';
import { TICKET_DETAIL_PATH } from '../../workspace/support/ticketDraftModel';
import { useTicketRules } from '../../workspace/support/ticketRules';
import { CANCELLATION_REASONS } from '../../data/reference/ticketReferenceData';
import { loadConfigFile } from '../../engines/configEngine';
import { useSubmit, useSubmitGuard } from '../../hooks/useSubmit';
import { useNavigate } from '../../lib/router';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { currentAgentId } from '../../stores/currentAgent';
import { useAction } from '../../stores/hooks';
import { notificationActions } from '../../stores/notificationSlice';
import { resolveLanguage } from '../trouble-ticketing-complaints/notificationConfigModel';
import type { NotificationConfig } from '../trouble-ticketing-complaints/notificationConfigModel';
import { notificationRecord } from '../trouble-ticketing-complaints/notificationRecord';
import { TicketCommunicationTab } from '../trouble-ticketing-complaints/screens/TicketCommunicationTab';
import { formatSpan, type Attachment } from '../trouble-ticketing-complaints/screens/ticketDetailModel';
import { useActiveServices } from '../trouble-ticketing-complaints/screens/useCustomerMobileNumbers';
import { duplicateActions, type DuplicateAction } from './duplicateActionsModel';
import { useCanChangeTicket, isTicketOwner } from '../trouble-ticketing-complaints/screens/ticketPermissions';
import { DuplicateDialog, DuplicateNotices, IssueSpecificDetails, TroubleshootingCaptured } from './TicketCreationSections';
import { SMS_SENT, buildGuideTicket, descriptionFromTemplate, relevantDetailsText, ticketDescription, withTemplateValue, guideDuplicates, isFixedService, nextTicketId, templateValuesOf, ticketMsisdns, ticketServiceType, validateTicketForm } from './ticketCreationModel';
import type { TicketLine } from './ticketCreationModel';
import { actionSummary, buildEvidence, issueNameOf, logEvent, prefillFields, troubleshootingComplete } from './troubleshootingEngine';
import type { JourneyDraft, JourneyHistoryEntry, TicketFormDraft, TroubleshootingRecord } from './troubleshootingTypes';
import type { CustomerContext } from './useTroubleshooting';

const NONE: never[] = [];

/** A value the agent reads and cannot change: shown as text in the ticket detail page's row style (the name at the left, the value in bold at the right, a thin rule between rows), never a disabled field. */
function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="detail-row">
      <dt className="detail-row-label">{label}</dt>
      <dd className="detail-row-value">{children}</dd>
    </div>
  );
}

const fileDocument = (a: Attachment): ListedDocument => ({ id: a.fileId ?? `${a.name}|${a.size}`, label: 'Ticket Attachment', fileName: a.name, sizeBytes: a.size, capture: 'upload' });

/**
 * The ticket creation screen: the customer and account, the ticket's own details and the issue, with the lifecycle the ticket will go through below them. The classification is read from the guide's
 * workbook record and shown as text; the agent chooses the numbers and the language, writes the Description and, for a Fixed service, the Service Location. What was captured during the troubleshooting
 * goes to the ticket without being shown or asked again, and so do the priority and queue the app derives. Entries are kept with the guide's draft, so leaving or a failed submission loses nothing.
 */
export function TicketCreationStep({
  record,
  draft,
  context,
  networkDetails,
  onDraft,
  onFinish,
  onCancel,
}: {
  record: TroubleshootingRecord;
  draft: JourneyDraft;
  context: CustomerContext;
  /** The network details saved on the interaction: they go to the ticket as they are. */
  networkDetails: unknown[];
  onDraft: (d: JourneyDraft) => void;
  onFinish: (entry: JourneyHistoryEntry) => void;
  /** The ticket was cancelled before it was submitted (BRSD RES-02.1): the guide is shown again. */
  onCancel: () => void;
}) {
  const actor = currentAgentId();
  const pushToast = useAction(notificationActions.pushToast);
  const { createRecord, updateRecord } = useEntityOps();
  const existingTickets = useEntityRecords('trouble-tickets');
  const navigate = useNavigate();
  const rules = useTicketRules();
  const accounts = (useEntityRecords('accounts') ?? []) as unknown as { accountId: string; customerId?: string }[];
  const cpeDevices = (useEntityRecords('cpe-devices') ?? []) as unknown as CpeRecord[];
  const [now] = useState(() => Date.now()); // the clock for the duplicate window, read once
  const assets = useEntityRecords('installed-assets') as unknown as { accountId?: string; serviceId?: string }[] | undefined;
  const services = useActiveServices(draft.customerId);
  const customer = context.data?.customer;
  const fields = record.structured.fields;
  const form: TicketFormDraft = draft.ticketForm ?? {};
  // The latest draft, for a change that finishes after a wait (a file being read, an SMS being sent).
  const latest = useRef(draft);
  useEffect(() => {
    latest.current = draft;
  }, [draft]);
  const save = (next: JourneyDraft) => {
    latest.current = next;
    onDraft(next);
  };
  const patch = (p: TicketFormDraft) => save({ ...latest.current, ticketForm: { ...latest.current.ticketForm, ...p }, updatedAt: new Date().toISOString() });

  const [config, setConfig] = useState<NotificationConfig>();
  useEffect(() => {
    void loadConfigFile<NotificationConfig>('notification-config.json').then(setConfig, () => undefined);
  }, []);

  // The numbers the ticket can cover: the account's active services of the interaction's kind, the same ones Service Selection offers.
  const serviceType = ticketServiceType(record, draft);
  const lines = useMemo<TicketLine[]>(
    () =>
      context.lines
        .filter((l) => lineFitsServiceType(l.tab, draft.serviceType))
        .filter((l, i, all) => all.findIndex((x) => x.identifier === l.identifier) === i)
        .map((l) => ({ ...l, label: services.find((s) => s.identifier === l.identifier)?.label ?? '' })),
    [context.lines, draft.serviceType, services],
  );
  const pickLines = lines.map((l) => ({ ref: l.identifier, identifier: l.identifier, label: l.label }));
  const accountLines = context.lines.map((l) => ({ ref: l.identifier, identifier: l.identifier, label: '' }));
  const msisdns = useMemo(() => ticketMsisdns(draft.msisdn, form.msisdns), [draft.msisdn, form.msisdns]);
  const setMsisdns = (all: string[]) => {
    const added = ticketMsisdns(undefined, all).filter((m) => m !== draft.msisdn);
    patch({ msisdns: added });
  };
  const smsTicket = useMemo(() => ({ msisdns }), [msisdns]);

  const covered = lines.filter((l) => msisdns.includes(l.identifier));
  const fixed = isFixedService(serviceType, covered);
  // The account: the customer's only one, else the one the numbers' own service records name.
  const named = [...new Set(msisdns.map((m) => assets?.find((a) => a.serviceId === m)?.accountId).filter((a): a is string => !!a && !!context.data?.accounts.some((x) => x.accountId === a)))];
  const accountNumber = context.accountNumber ?? (named.length > 0 ? named.join(', ') : undefined);

  const prefill = prefillFields(fields, { customerName: customer?.name, msisdn: draft.msisdn ? toLocalMsisdn(draft.msisdn) : undefined, accountNumber, serviceType: draft.serviceType }, actionSummary(record, draft));
  // The Description starts as the Customer Snapshot's Relevant Details, every row as "Label: value", read the way the snapshot reads them; the agent edits it freely. The workbook template's own lines are filled
  // in Issue-Specific Details (the steps summary goes in as it is, CRE-03.3) and join the Description on the ticket.
  const service = services.find((x) => x.identifier === draft.msisdn);
  const catalogue = useQueryIssueCatalogue();
  const lineDetailRecords = useEntityRecords('ticket-line-details') as unknown as LineDetails[] | undefined;
  const bellRecords = useEntityRecords('bell-notifications') as unknown as { customerId?: string }[] | undefined;
  const snapshotRule = catalogue ? resolvePreviewRule(catalogue, queryTypeOfGuide(catalogue.issues, { summary: record.summary, subSummary: record.subSummary }), draft.serviceType || record.queryServiceType || '') : undefined;
  const resolver = context.data
    ? makePreviewResolver({ data: context.data, service, services, lineDetails: lineDetailsOf(lineDetailRecords, service?.identifier), bellNotifications: bellRecords?.filter((b) => b.customerId === draft.customerId) as never, now: new Date(now).toISOString() }).resolveField
    : undefined;
  const relevantRows = resolver && snapshotRule ? snapshotRule.fields.map((f) => ({ label: f, value: resolver(f) })) : [];
  const description = form.description ?? relevantDetailsText(relevantRows, stripCountryCode);
  const carried = Object.fromEntries(Object.entries(prefill).filter(([id]) => /^summary of steps/i.test(fields.find((f) => f.id === id)?.label.trim() ?? '')));
  const details = form.details ?? descriptionFromTemplate(fields, carried);
  const written = templateValuesOf(details, fields);
  const entered = fields.filter((f) => f.type !== 'attachment' && !/^summary of steps/i.test(f.label.trim()));
  const language = form.language ?? (config ? resolveLanguage(undefined, config) : '');
  const serviceLocation = form.serviceLocation ?? '';
  const attachments: Attachment[] = form.attachments ?? NONE;
  // A draft kept in the browser holds each attachment's name and size, but the file's content lives in memory only: after a reload it is gone and the file must be attached again.
  const lostAttachments = attachments.filter((a) => !a.fileId || !documentFileOf(a.fileId));
  const heldAttachments = attachments.length - lostAttachments.length;

  const ready = !context.loading && !!customer && !!existingTickets && !!config && !!rules;
  // The duplicate check (BRSD CRE-03.2, ASC-01): an open matching ticket stops the submit.
  const duplicates = rules && existingTickets ? guideDuplicates({ customerId: draft.customerId, serviceType, area: meaningful(record.area)?.trim(), subArea: meaningful(record.subArea)?.trim(), msisdns, existing: existingTickets as unknown as ExistingTicket[], now, rules }) : { open: [], reopenable: [] };
  const duplicated = duplicates.open.length > 0;
  const canChange = useCanChangeTicket();
  const reopenWindowDays = rules?.duplicateCheck.reopenWindowDays ?? 7;
  // The dialog opens when a matching ticket appears and again each time the set of matches changes; "Review the Form" keeps it closed until then.
  // A matching ticket closed within the window is listed too, so it can be reopened; only an open one blocks the new ticket.
  const listed = [...duplicates.open, ...duplicates.reopenable.filter((r) => !duplicates.open.some((o) => o.ticketId === r.ticketId))];
  const matchKey = listed.map((d) => d.ticketId).join(',');
  const [dismissedFor, setDismissedFor] = useState('');
  const dialogOpen = listed.length > 0 && dismissedFor !== matchKey;
  const duplicateRows = listed.map((d) => {
    const full = ((existingTickets ?? []) as unknown as { ticketId: string; assignedTo?: string | null; closedAt?: string | null; createdAt?: string }[]).find((t) => t.ticketId === d.ticketId);
    return { ...d, createdAt: full?.createdAt, actions: duplicateActions({ status: d.status, closedAt: d.closedAt, assignedTo: full?.assignedTo }, { canChange, isOwner: isTicketOwner({ assignedTo: full?.assignedTo }), reopenWindowDays, now }) };
  });
  const actOnDuplicate = (id: string, action: DuplicateAction) => navigate(`${TICKET_DETAIL_PATH}?id=${encodeURIComponent(id)}${action === 'open' ? '' : `&action=${action}`}`);
  const evidence = buildEvidence(record, draft);
  const info = (f: 'contactDetails' | 'serviceDetails' | 'cpeDetails') => rules?.additionalInformation.includes(f) ?? false;
  const cpe = cpeForCustomer(draft.customerId, accounts, (assets ?? []) as { accountId?: string | null; orderNumber?: string | null }[], cpeDevices);
  const showCpe = info('cpeDetails') && fixed && isVisibleFor(rules?.visibility.cpeDetails, { serviceType });
  const cpeText = cpe.map((c) => [c.cpeModel, c.serialNumber && `S/N ${c.serialNumber}`].filter(Boolean).join(' ')).join('; ') || undefined;
  const troubleshootingDone = troubleshootingComplete(record, draft);
  const [attempted, setAttempted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<'msisdns' | 'sms' | 'attachments' | 'cancel'>();
  const [cancelReason, setCancelReason] = useState('');
  const [cancelDetails, setCancelDetails] = useState('');
  const [bulk, setBulk] = useState('');
  const requiredDocuments = mandatoryAttachments(rules?.attachmentRules ?? [], { ticketType: meaningful(record.ticketType), ttCategory: meaningful(record.ttCategory), area: meaningful(record.area), subArea: meaningful(record.subArea) }).map((r) => r.document || 'Supporting document');
  const found = validateTicketForm({ fields, msisdns, available: lines.map((l) => l.identifier), description, details, language, fixed, serviceLocation, attachments: heldAttachments, requiredDocuments });
  const errors = attempted ? found : {};

  const { run: create, pending: creating } = useSubmit(async () => {
    const ticketId = nextTicketId(new Set((existingTickets ?? []).map((t) => String(t.ticketId))));
    const at = new Date().toISOString();
    const final = logEvent({ ...latest.current, fields: templateValuesOf(details, fields) }, { at, actor, event: 'Ticket created', value: ticketId });
    // Read before the ticket is written, so an early submit has its severity too; a workbook that cannot be read never stops the ticket.
    const issues = (await loadQueryIssueCatalogue())?.issues;
    const created = buildGuideTicket({ ticketId, record, draft: final, form: { msisdns, description: ticketDescription(description, details, fields), language, serviceLocation, attachments }, lines, fixed, customer, accountNumber, networkDetails, issues, actor, rules, contact: info('contactDetails') ? { phone: customer?.phone as string | undefined, email: customer?.email as string | undefined } : undefined, cpe: showCpe ? cpe : undefined });
    await createRecord('trouble-tickets', created);
    // The ticket exists from here on: a link that cannot be written is reported, and never leads to the ticket being submitted a second time.
    if (draft.interactionId) {
      await updateRecord('customer-activities', 'activityNumber', draft.interactionId, { ...interactionClosure('Unresolved', ''), ticketId, linkedTicketId: ticketId }).catch(() => pushToast('warning', `Interaction ${draft.interactionId} could not be linked to ticket ${ticketId}.`));
    }
    const made = created as { status?: string; subStatus?: string; queue?: string; assignedTo?: string; priority?: string; severity?: string };
    // The confirmation says what the ticket actually got, not fixed wording.
    const got = [made.status && `Status ${made.status}${made.subStatus ? ` / ${made.subStatus}` : ''}`, made.priority && `Priority ${made.priority}`, made.severity && `Severity ${made.severity}`, (made.assignedTo || made.queue) && `Assigned to ${made.assignedTo ?? made.queue}`].filter(Boolean);
    pushToast('success', `Ticket ${ticketId} was created.${got.length ? ` ${got.join(', ')}.` : ''}`);
    onFinish({ id: `TS-${Date.now()}`, recordId: record.id, title: issueNameOf(record), customerId: draft.customerId, msisdn: draft.msisdn, outcome: draft.outcome ?? 'Not Resolved', at, ticketId });
  }, 'The ticket was not created. Your entries are kept: please try again.');

  // BRSD RES-02.1: the agent may cancel the ticket before it is submitted. A reason is required; the entries are dropped, the interaction notes that its ticket was cancelled, and the guide is shown again.
  const { run: cancelTicket, pending: cancelling } = useSubmit(async () => {
    if (!cancelReason) return;
    const at = new Date().toISOString();
    if (draft.interactionId) {
      await updateRecord('customer-activities', 'activityNumber', draft.interactionId, { draftCancelledAt: at, draftCancelReason: cancelReason, ...(cancelDetails.trim() ? { draftCancelDetails: cancelDetails.trim() } : {}) }).catch(() => pushToast('warning', `Interaction ${draft.interactionId} could not be updated with the cancellation.`));
    }
    save({ ...logEvent(latest.current, { at, actor, event: 'Ticket cancelled', value: cancelReason }), ticketForm: undefined });
    pushToast('info', 'The ticket was cancelled before it was submitted.');
    setOpen(undefined);
    setCancelReason('');
    setCancelDetails('');
    onCancel();
  }, 'The ticket could not be cancelled. Please try again.');

  const submit = async () => {
    setFailed(false);
    if (duplicated) return;
    if (Object.keys(found).length > 0) {
      setAttempted(true);
      requestAnimationFrame(() => document.querySelector<HTMLElement>('#ticket-creation [aria-invalid="true"], #ticket-creation [role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    if (!(await create())) setFailed(true);
  };

  const { guard: sendGuard } = useSubmitGuard('The SMS was not sent. Please try again.');
  const sendSms = (text: string, eventKey?: string) =>
    sendGuard(async () => {
      // Until the ticket exists the message belongs to the interaction, which does.
      await createRecord('osb-notifications', await notificationRecord(draft.interactionId ?? '', text, eventKey));
      save(logEvent(latest.current, { at: new Date().toISOString(), actor, event: SMS_SENT, value: text }));
      pushToast('success', 'SMS sent.');
    });

  const attach = async (files: File[]) => {
    for (const file of files) {
      const current: Attachment[] = latest.current.ticketForm?.attachments ?? [];
      const next: Attachment[] = addAttachments(current, [file]);
      if (next.length === current.length) continue; // the same file is kept once
      try {
        const fileId = `ticket-attachment-${draft.recordId}-${Date.now()}-${next.length}`;
        rememberDocumentFile(fileId, await readFileAsDataUrl(file), file.type);
        patch({ attachments: next.map((a, i) => (i === next.length - 1 ? { ...a, fileId } : a)) });
      } catch {
        pushToast('error', `${file.name} could not be read, so it was not attached.`);
      }
    }
  };
  const detach = (id: string) => {
    forgetDocumentFile(id);
    patch({ attachments: attachments.filter((a) => fileDocument(a).id !== id) });
  };

  const addBulk = () => {
    const result = classifyBulkNumbers(bulk, pickLines, msisdns, accountLines);
    setMsisdns([...msisdns, ...result.added.map((m) => m.ref)]);
    setBulk('');
    // Whatever was not added is said, by kind: not a number, repeated, or not on this customer's account.
    const problems = bulkSummary({ ...result, added: [], alreadySelected: [] });
    if (problems.length > 0) pushToast('warning', problems.join(' '));
  };

  const languages = config?.languages.supported ?? [];

  return (
    <>
      <div id="ticket-creation" className="ticket-form">
          <DuplicateDialog
            open={dialogOpen}
            blocking={duplicated}
            rows={duplicateRows}
            ageOf={(r) => (r.createdAt ? `Open for ${formatSpan(Math.max(0, now - Date.parse(r.createdAt)))}` : 'Age not recorded')}
            onAct={actOnDuplicate}
            onClose={() => setDismissedFor(matchKey)}
            onCancelCreation={() => {
              setDismissedFor(matchKey);
              setOpen('cancel');
            }}
          />
          <DuplicateNotices duplicates={duplicates} reopenWindowDays={rules?.duplicateCheck.reopenWindowDays ?? 7} onView={(id) => navigate(`${TICKET_DETAIL_PATH}?id=${id}`)} />
          {failed && (
            <p role="alert" className="notice-danger p-3">
              The ticket was not created. Everything you entered is kept: choose Submit to try again.
            </p>
          )}
        <div className="fields-2 items-start">
          <Card className="ticket-section p-5">
            <h2 className="ticket-section-title">Customer and Service Information</h2>
            <div className="detail-list text-[length:var(--fs-body)]" role="group" aria-labelledby="ticket-msisdns">
              <div className="detail-row">
                <span id="ticket-msisdns" className="detail-row-label">
                  MSISDN
                </span>
                <div className="detail-row-value">
                  <ul className="cluster justify-end" aria-label="Selected MSISDNs">
                    {msisdns.map((m) => (
                      <li key={m} className="chip-field">
                        <span className="font-semibold">{toLocalMsisdn(m)}</span>
                        {m === draft.msisdn ? <Badge variant="tag-blue">Interaction</Badge> : <IconButton icon={CLOSE} size="sm" label={`Deselect ${toLocalMsisdn(m)}`} onClick={() => setMsisdns(msisdns.filter((x) => x !== m))} />}
                      </li>
                    ))}
                    <li>
                      <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setOpen('msisdns')}>
                        + Add MSISDN
                      </Button>
                    </li>
                  </ul>
                  {msisdns.length === 0 && <p className="muted-body">{lines.length === 0 ? 'No active service on this account.' : 'No MSISDN selected.'}</p>}
                  {errors.msisdns && (
                    <p role="alert" className="field-message text-danger">
                      {errors.msisdns}
                    </p>
                  )}
                </div>
              </div>
              <dl className="contents" aria-label="Customer and service">
                <DetailRow label="Account Name">{customer?.name ?? '—'}</DetailRow>
                <DetailRow label="Account Number">{accountNumber ?? '—'}</DetailRow>
                {info('contactDetails') && <DetailRow label="Contact Number">{customer?.phone ? toLocalMsisdn(customer.phone) : '—'}</DetailRow>}
                <DetailRow label="Service Type">{serviceType || '—'}</DetailRow>
                {info('serviceDetails') && <DetailRow label="Service Details">{covered.length > 0 ? covered.map((l) => [toLocalMsisdn(l.identifier), l.label].filter(Boolean).join(' · ')).join('; ') : '—'}</DetailRow>}
                {showCpe && <DetailRow label="CPE Details">{cpeText ?? '—'}</DetailRow>}
                <div className="detail-row">
                  <dt id="ticket-language-label" className="detail-row-label">
                    Language <span className="text-[var(--field-border-error)]" aria-hidden="true">*</span>
                  </dt>
                  <dd className="detail-row-value">
                    <Select aria-labelledby="ticket-language-label" required error={errors.language} value={language} onChange={(e) => patch({ language: e.target.value })} options={languages.map((l) => ({ value: l, label: l }))} />
                  </dd>
                </div>
              </dl>
            </div>
          </Card>

          <Card className="ticket-section p-5">
            <h2 className="ticket-section-title">Ticket and Issue Information</h2>
            <dl className="detail-list text-[length:var(--fs-body)]" aria-label="Ticket and issue">
              <DetailRow label="Ticket ID">Generated on submission</DetailRow>
              <DetailRow label="Date Opened">Recorded on submission</DetailRow>
              <DetailRow label="Created By">{actor}</DetailRow>
              <DetailRow label="Source">{meaningful(record.source)?.trim() || '—'}</DetailRow>
              <DetailRow label="Ticket Type">{meaningful(record.ticketType)?.trim() || '—'}</DetailRow>
              <DetailRow label="Interaction">{draft.interactionId ?? '—'}</DetailRow>
              <DetailRow label="Actual Issue">{issueNameOf(record)}</DetailRow>
              <DetailRow label="TT Category">{meaningful(record.ttCategory)?.trim() || '—'}</DetailRow>
              <DetailRow label="Area">{meaningful(record.area)?.trim() || '—'}</DetailRow>
              <DetailRow label="Sub-Area">{meaningful(record.subArea)?.trim() || '—'}</DetailRow>
            </dl>
          </Card>
        </div>

          <Card className="ticket-section p-5">
            <Textarea label="Description" required rows={8} error={errors.description} value={description} onChange={(e) => patch({ description: e.target.value })} />
            {fixed && <Textarea label="Service Location" required rows={2} error={errors.serviceLocation} value={serviceLocation} onChange={(e) => patch({ serviceLocation: e.target.value })} />}
            {lostAttachments.length > 0 && (
              <p role="status" className="notice-warning p-3 body-text">
                {lostAttachments.length === 1 ? 'This attachment was not kept' : 'These attachments were not kept'} with the draft and must be attached again: {lostAttachments.map((a) => a.name).join(', ')}. Open Attachments to add {lostAttachments.length === 1 ? 'it' : 'them'}.
              </p>
            )}
            {errors.attachments && (
              <p role="alert" className="field-message text-danger">
                {errors.attachments}
              </p>
            )}
          </Card>

        <IssueSpecificDetails
          fields={entered}
          values={written}
          errorOf={(f) => (attempted && f.required && f.id in written && !written[f.id] ? 'This field is required.' : undefined)}
          onChange={(id, v) => patch({ details: withTemplateValue(details, fields, id, v) })}
        />
        <TroubleshootingCaptured evidence={evidence} externalCount={networkDetails.length} />

      </div>

      <PageFloatingBar>
        {!troubleshootingDone && (
          <span className="caption-secondary mr-auto" role="status">
            Complete Customer Probing and every Guided Action to submit the ticket.
          </span>
        )}
        <Button variant="secondary" aria-haspopup="dialog" disabled={creating} onClick={() => setOpen('attachments')}>
          {attachments.length > 0 ? `Attachments (${attachments.length})` : 'Attachments'}
        </Button>
        <Button variant="secondary" aria-haspopup="dialog" disabled={creating || !ready || !draft.interactionId} onClick={() => setOpen('sms')}>
          Send SMS
        </Button>
        <Button variant="secondary" aria-haspopup="dialog" disabled={creating} onClick={() => setOpen('cancel')}>
          Cancel Ticket
        </Button>
        <Button disabled={!ready || !troubleshootingDone || creating || duplicated} onClick={() => void submit()}>
          {creating ? 'Submitting…' : 'Submit'}
        </Button>
      </PageFloatingBar>

      <SelectMsisdnsDrawer
        open={open === 'msisdns'}
        onClose={() => setOpen(undefined)}
        lines={pickLines}
        accountLines={accountLines}
        refs={msisdns}
        lockedRef={draft.msisdn}
        onToggle={(ref, on) => setMsisdns(on ? [...msisdns, ref] : msisdns.filter((m) => m !== ref))}
        onSelectMany={(refs, on) => setMsisdns(on ? [...msisdns, ...refs] : msisdns.filter((m) => !refs.includes(m)))}
        bulk={bulk}
        onBulk={setBulk}
        onAddBulk={addBulk}
        onRestore={setMsisdns}
      />
      <Drawer open={open === 'attachments'} onClose={() => setOpen(undefined)} title="Attachments" footer={<Button onClick={() => setOpen(undefined)}>Done</Button>}>
        {/* The ticket's own rule (ATT-01): any file type and size, the same file once. */}
        <AttachmentsSection bare documents={attachments.map(fileDocument)} documentType="Ticket Attachment" accept="*/*" onFiles={(files) => void attach(files)} onRemove={(d) => detach(d.id)} />
      </Drawer>
      <Drawer
        open={open === 'cancel'}
        onClose={() => setOpen(undefined)}
        title="Cancel Ticket"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(undefined)}>
              Keep Ticket
            </Button>
            <Button disabled={!cancelReason || cancelling} onClick={() => void cancelTicket()}>
              {cancelling ? 'Cancelling…' : 'Cancel Ticket'}
            </Button>
          </>
        }
      >
        <div className="stack gap-3">
          <p className="body-text">The ticket has not been submitted. Cancelling drops what you entered here; the interaction and its troubleshooting stay.</p>
          <Select label="Reason" required value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Select a reason" options={CANCELLATION_REASONS.map((r) => ({ value: r, label: r }))} />
          <Textarea label="Additional Details" rows={3} value={cancelDetails} onChange={(e) => setCancelDetails(e.target.value)} />
        </div>
      </Drawer>

      <Modal open={open === 'sms'} onClose={() => setOpen(undefined)} title="Send SMS" widthClassName="max-w-6xl">
        <TicketCommunicationTab customerId={draft.customerId} ticket={smsTicket} initialLanguage={language || undefined} onSend={sendSms} />
      </Modal>
    </>
  );
}
