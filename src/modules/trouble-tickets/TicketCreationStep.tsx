import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Badge, Button, CLOSE, Card, IconButton, Modal, Select, Textarea, forgetDocumentFile, readFileAsDataUrl, rememberDocumentFile } from '@vfq-it-stack/dxp-ui';
import { AttachmentsSection, Drawer } from '../../capabilities';
import type { ListedDocument } from '../../components/domain/DocumentList';
import { toLocalMsisdn } from '../../components/domain/msisdnPickerModel';
import { interactionClosure } from '../../workspace/customer360/queryFlow/interactionModel';
import { PageFloatingBar } from '../../workspace/customer360/queryFlow/PageFloatingBar';
import { lineFitsServiceType, loadQueryIssueCatalogue, meaningful } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { SelectMsisdnsDrawer } from '../../workspace/support/SelectMsisdnsDrawer';
import { addAttachments, parseBulkNumbers } from '../../workspace/support/createTicketModel';
import { loadConfigFile } from '../../engines/configEngine';
import { useSubmit, useSubmitGuard } from '../../hooks/useSubmit';
import { useEntityOps, useEntityRecords } from '../../services/entityHooks';
import { currentAgentId } from '../../stores/currentAgent';
import { useAction } from '../../stores/hooks';
import { notificationActions } from '../../stores/notificationSlice';
import { resolveLanguage } from '../trouble-ticketing-complaints/notificationConfigModel';
import type { NotificationConfig } from '../trouble-ticketing-complaints/notificationConfigModel';
import { notificationRecord } from '../trouble-ticketing-complaints/notificationRecord';
import { TicketCommunicationTab } from '../trouble-ticketing-complaints/screens/TicketCommunicationTab';
import { TicketWorkflowTab } from '../trouble-ticketing-complaints/screens/TicketWorkflowTab';
import type { Attachment } from '../trouble-ticketing-complaints/screens/ticketDetailModel';
import { useActiveServices } from '../trouble-ticketing-complaints/screens/useCustomerMobileNumbers';
import { SMS_SENT, buildGuideTicket, descriptionFromTemplate, isFixedService, nextTicketId, templateValuesOf, ticketMsisdns, ticketServiceType, validateTicketForm } from './ticketCreationModel';
import type { TicketLine } from './ticketCreationModel';
import { actionSummary, issueNameOf, logEvent, prefillFields, troubleshootingComplete } from './troubleshootingEngine';
import type { JourneyDraft, JourneyHistoryEntry, TicketFormDraft, TroubleshootingRecord } from './troubleshootingTypes';
import type { CustomerContext } from './useTroubleshooting';

const NONE: never[] = [];

/** A value the agent reads and cannot change: a label over its text, never a disabled field. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className="text-fg">{children}</dd>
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
}: {
  record: TroubleshootingRecord;
  draft: JourneyDraft;
  context: CustomerContext;
  /** The network details saved on the interaction: they go to the ticket as they are. */
  networkDetails: unknown[];
  onDraft: (d: JourneyDraft) => void;
  onFinish: (entry: JourneyHistoryEntry) => void;
}) {
  const actor = currentAgentId();
  const pushToast = useAction(notificationActions.pushToast);
  const { createRecord, updateRecord } = useEntityOps();
  const existingTickets = useEntityRecords('trouble-tickets');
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
  const msisdns = useMemo(() => ticketMsisdns(draft.msisdn, form.msisdns), [draft.msisdn, form.msisdns]);
  const setMsisdns = (all: string[]) => patch({ msisdns: ticketMsisdns(undefined, all).filter((m) => m !== draft.msisdn) });
  const smsTicket = useMemo(() => ({ msisdns }), [msisdns]);

  const covered = lines.filter((l) => msisdns.includes(l.identifier));
  const fixed = isFixedService(serviceType, covered);
  // The account: the customer's only one, else the one the numbers' own service records name.
  const named = [...new Set(msisdns.map((m) => assets?.find((a) => a.serviceId === m)?.accountId).filter((a): a is string => !!a && !!context.data?.accounts.some((x) => x.accountId === a)))];
  const accountNumber = context.accountNumber ?? (named.length > 0 ? named.join(', ') : undefined);

  const prefill = prefillFields(fields, { customerName: customer?.name, msisdn: draft.msisdn ? toLocalMsisdn(draft.msisdn) : undefined, accountNumber, serviceType: draft.serviceType }, actionSummary(record, draft));
  const description = form.description ?? descriptionFromTemplate(fields, { ...prefill, ...draft.fields });
  const language = form.language ?? (config && customer ? resolveLanguage(customer.preferredLanguage as string | undefined, config) : '');
  const serviceLocation = form.serviceLocation ?? '';
  const attachments: Attachment[] = form.attachments ?? NONE;

  const ready = !context.loading && !!customer && !!existingTickets && !!config;
  const troubleshootingDone = troubleshootingComplete(record, draft);
  const [attempted, setAttempted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState<'msisdns' | 'sms' | 'attachments'>();
  const [bulk, setBulk] = useState('');
  const found = validateTicketForm({ fields, msisdns, available: lines.map((l) => l.identifier), description, language, fixed, serviceLocation, attachments: attachments.length });
  const errors = attempted ? found : {};

  const { run: create, pending: creating } = useSubmit(async () => {
    const ticketId = nextTicketId(new Set((existingTickets ?? []).map((t) => String(t.ticketId))));
    const at = new Date().toISOString();
    const final = logEvent({ ...latest.current, fields: templateValuesOf(description, fields) }, { at, actor, event: 'Ticket created', value: ticketId });
    // Read before the ticket is written, so an early submit has its severity too; a workbook that cannot be read never stops the ticket.
    const issues = (await loadQueryIssueCatalogue())?.issues;
    await createRecord('trouble-tickets', buildGuideTicket({ ticketId, record, draft: final, form: { msisdns, description, language, serviceLocation, attachments }, lines, fixed, customer, accountNumber, networkDetails, issues, actor }));
    // The ticket exists from here on: a link that cannot be written is reported, and never leads to the ticket being submitted a second time.
    if (draft.interactionId) {
      await updateRecord('customer-activities', 'activityNumber', draft.interactionId, { ...interactionClosure('Unresolved', ''), ticketId, linkedTicketId: ticketId }).catch(() => pushToast('warning', `Interaction ${draft.interactionId} could not be linked to ticket ${ticketId}.`));
    }
    pushToast('success', `Ticket ${ticketId} was created.`);
    onFinish({ id: `TS-${Date.now()}`, recordId: record.id, title: issueNameOf(record), customerId: draft.customerId, msisdn: draft.msisdn, outcome: draft.outcome ?? 'Not Resolved', at, ticketId });
  }, 'The ticket was not created. Your entries are kept: please try again.');

  const submit = async () => {
    setFailed(false);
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
    const { matched, unknown } = parseBulkNumbers(bulk, pickLines);
    setMsisdns([...msisdns, ...matched.map((m) => m.ref)]);
    setBulk('');
    if (unknown.length > 0) pushToast('warning', `Not added, not an active service on this account: ${unknown.join(', ')}.`);
  };

  const lifecycle = useMemo(() => ({ ticketId: '', status: 'Not Solved', interactionId: draft.interactionId, category: record.ticketType }), [draft.interactionId, record.ticketType]);
  const languages = config?.languages.supported ?? [];

  return (
    <>
      <div id="ticket-creation" className="ticket-form">
          {failed && (
            <p role="alert" className="notice-danger p-3">
              The ticket was not created. Everything you entered is kept: choose Submit to try again.
            </p>
          )}
        <div className="fields-2">
          <Card className="ticket-section p-5">
            <h2 className="ticket-section-title">Customer and Account Information</h2>
            <div className="stack gap-2" role="group" aria-labelledby="ticket-msisdns">
              <div className="row-between gap-3">
                <span id="ticket-msisdns" className="caption-secondary">
                  MSISDN
                </span>
                {lines.some((l) => l.identifier !== draft.msisdn) && (
                  <Button variant="secondary" size="sm" aria-haspopup="dialog" onClick={() => setOpen('msisdns')}>
                    Add MSISDN
                  </Button>
                )}
              </div>
              {msisdns.length === 0 && <p className="muted-body">{lines.length === 0 ? 'No active service on this account.' : 'No MSISDN selected.'}</p>}
              <ul className="cluster" aria-label="Selected MSISDNs">
                {msisdns.map((m) => (
                  <li key={m} className="chip-field">
                    <span className="font-semibold">{toLocalMsisdn(m)}</span>
                    {m === draft.msisdn ? <Badge variant="tag-blue">Interaction</Badge> : <IconButton icon={CLOSE} size="sm" label={`Deselect ${toLocalMsisdn(m)}`} onClick={() => setMsisdns(msisdns.filter((x) => x !== m))} />}
                  </li>
                ))}
              </ul>
              {errors.msisdns && (
                <p role="alert" className="field-message text-danger">
                  {errors.msisdns}
                </p>
              )}
            </div>
            <dl className="fields fields-2 caption-secondary">
              <Fact label="Account Name">{customer?.name ?? '—'}</Fact>
              <Fact label="Account Number">{accountNumber ?? '—'}</Fact>
            </dl>
          </Card>

          <Card className="ticket-section p-5">
            <h2 className="ticket-section-title">Ticket Information</h2>
            <dl className="fields fields-3 caption-secondary">
              <Fact label="Ticket ID">Generated on submission</Fact>
              <Fact label="Date Opened">Recorded on submission</Fact>
              <Fact label="Source">{meaningful(record.source)?.trim() || '—'}</Fact>
            </dl>
            <div className="fields fields-3">
              <Select label="Language (A+E)" required error={errors.language} value={language} onChange={(e) => patch({ language: e.target.value })} options={languages.map((l) => ({ value: l, label: l }))} />
            </div>
          </Card>

        </div>

          <Card className="ticket-section p-5">
            <h2 className="ticket-section-title">Issue Details</h2>
            <dl className="fields fields-2 caption-secondary">
              <Fact label="Actual Issue">{issueNameOf(record)}</Fact>
              <Fact label="TT Category">{meaningful(record.ttCategory)?.trim() || '—'}</Fact>
              <Fact label="Area">{meaningful(record.area)?.trim() || '—'}</Fact>
              <Fact label="Sub-Area">{meaningful(record.subArea)?.trim() || '—'}</Fact>
            </dl>
            <Textarea label="Description" required rows={8} error={errors.description} value={description} onChange={(e) => patch({ description: e.target.value })} />
            {fixed && <Textarea label="Service Location" required rows={2} error={errors.serviceLocation} value={serviceLocation} onChange={(e) => patch({ serviceLocation: e.target.value })} />}
            {errors.attachments && (
              <p role="alert" className="field-message text-danger">
                {errors.attachments}
              </p>
            )}
          </Card>

        <Card className="ticket-section p-5" aria-label="Ticket Lifecycle">
          <div className="stack gap-1">
            <h2 className="ticket-section-title">Ticket Lifecycle</h2>
            <p className="caption-secondary" role="status">
              This ticket is being created. Its stages begin once it is submitted.
            </p>
          </div>
          <TicketWorkflowTab ticket={lifecycle} messages={NONE} />
        </Card>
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
        <Button disabled={!ready || !troubleshootingDone || creating} onClick={() => void submit()}>
          {creating ? 'Submitting…' : 'Submit'}
        </Button>
      </PageFloatingBar>

      <SelectMsisdnsDrawer
        open={open === 'msisdns'}
        onClose={() => setOpen(undefined)}
        lines={pickLines}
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
      <Modal open={open === 'sms'} onClose={() => setOpen(undefined)} title="Send SMS" widthClassName="max-w-6xl">
        <TicketCommunicationTab customerId={draft.customerId} ticket={smsTicket} initialLanguage={language || undefined} onSend={sendSms} />
      </Modal>
    </>
  );
}
