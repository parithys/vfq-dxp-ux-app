import { useEffect, useMemo, useState } from 'react';
import { Button, Badge, EmptyState, Icon, Input, SearchField, Select, CARD_IDLE, CARD_SELECTED, SelectedTick, PLUS_ICON, USERS, GLOBE } from '@vfq-it-stack/dxp-ui';
import type { BadgeVariant } from '@vfq-it-stack/dxp-ui';
import { isActiveService, listCustomerServices } from '../../../engines/customerServicesEngine';
import type { ServiceSources } from '../../../engines/customerServicesEngine';
import type { CustomerRecord } from '../../../engines/customer360Engine';
import { SelectRecipientsDrawer } from './SelectRecipientsDrawer';
import { TicketNotificationHistory } from './TicketNotificationHistory';
import { ticketServiceIdentifiers } from '../networkDetailsModel';
import { loadConfigFile } from '../../../engines/configEngine';
import { customerRecipientsFor, smsLanguages } from '../notificationConfigModel';
import type { NotificationConfig } from '../notificationConfigModel';
import { isUnicodeText, missingInputs, plainText, renderTemplate, smsSegments, templateInputs } from './smsTemplateModel';
import type { Values } from './smsTemplateModel';
import { listEntities } from '../../../services/entityOps';
import { useEntityRecords } from '../../../services/entityHooks';
import { secondaryContactLinksOf, type SecondaryContactLink } from '../../../engines/secondaryContacts';
import { toLocalMsisdn } from '../../../components/domain/msisdnPickerModel';

interface SmsTemplate {
  templateId: string;
  keyword: string;
  ttSource: string | null;
  ttCategory: string | null;
  ttArea: string | null;
  ttSubArea: string | null;
  bodyEn: string | null;
  bodyAr?: string | null;
}

/** The ticket's own classification, as the agent has it on the Create Ticket page. */
export interface IssueContext {
  ttCategory?: string;
  area?: string;
  subArea?: string;
}

const norm = (v: string | null | undefined) => (v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '');
/**
 * Whether a template is relevant to an issue. A template carries the TT Category, Area and Sub-Area it was written for; at each level where it names one it must equal the ticket's, and a level it leaves blank
 * does not restrict it (the default templates are for any issue). A level the ticket has not set does not exclude anything.
 */
export function templateFitsIssue(t: { ttCategory: string | null; ttArea: string | null; ttSubArea: string | null }, issue: IssueContext | undefined): boolean {
  if (!issue) return true;
  const levels: [string | null, string | undefined][] = [[t.ttCategory, issue.ttCategory], [t.ttArea, issue.area], [t.ttSubArea, issue.subArea]];
  return levels.every(([own, ticket]) => !norm(own) || !norm(ticket) || norm(own) === norm(ticket));
}

/** The sender the SMS goes out under (prototype value, the one the Send SMS design shows). */
const SENDER_ID = 'DXP_ALERT';

const TAG_TONES: BadgeVariant[] = ['tag-green', 'tag-violet', 'tag-amber', 'tag-red', 'tag-blue'];
/** A category or area keeps one colour wherever it is shown: a tone picked from its own name. */
const toneOf = (label: string): BadgeVariant => TAG_TONES[[...label].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 997, 7) % TAG_TONES.length];

// Screen 10 (Customer Communication) - Screens 8-13/15 gap-fix pass. Only
// template search + send are built here, against the real (partial)
// Automatic SMS template set now in public/mock-data/sms-templates.json (10
// of the source's 12 rows - see that file's own _note). Deliberately NOT
// built, and not simulated with a placeholder either - genuinely absent:
// consent-gate, role-based template editing, and an "Interaction History"
// view. The Phase 1 build plan named all four as "fully specified"; none of
// the other three have any evidenced mechanic in this corpus to build
// against, so they stay a documented gap rather than an invented one.
//
// Real TT Category/Area/Sub Area values are shown as metadata only, not
// mapped onto this module's own 9-category ISSUE_TYPES taxonomy - research
// confirmed the two taxonomies don't line up (this sheet's real categories
// are e.g. "Fixed_QA"/"Requests"/"Account Management", not "Mobile
// Complaints"/"Disconnection" etc.), so no join is invented here.
interface TicketNames {
  msisdns?: string[];
  serviceDetails?: { msisdn: string }[];
}
interface CustomerLite {
  customerId: string;
  name?: string;
  phone?: string;
  preferredLanguage?: string;
  secondaryContactFor?: SecondaryContactLink[];
}

interface Contact {
  id: string;
  label: string;
  phone: string;
}

/** `ticketId` is absent while the ticket is still being created: a template that quotes it then cannot be sent. `initialLanguage` is the language to start in (default: the customer's own). `onSend` resolving to false means it was not sent, and the message stays. */
export function TicketCommunicationTab({ ticketId, customerId, ticket, initialLanguage, onSend, lean, issue }: { /** The ticket's classification: only the templates for it (or for no particular issue) are offered. */ issue?: IssueContext; /** The Create Ticket pop-up: no Template Variables block and no Ticket ID warning. */ lean?: boolean; ticketId?: string; customerId: string; ticket: TicketNames; initialLanguage?: string; onSend: (smsText: string, eventKey?: string) => Promise<unknown> }) {
  const [templates, setTemplates] = useState<SmsTemplate[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SmsTemplate | null>(null);
  const [sending, setSending] = useState(false);
  // What the agent has ticked; null until they tick or untick anything, when a lone recipient is chosen for them.
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [language, setLanguage] = useState<string | null>(null);
  const [edits, setEdits] = useState<Values>({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [extra, setExtra] = useState<Contact[]>([]);
  const customers = useEntityRecords('customers');

  // The notification rules (channels, recipients, language) are read from notification-config.json.
  const [config, setConfig] = useState<NotificationConfig | null>(null);
  useEffect(() => {
    void loadConfigFile<NotificationConfig>('notification-config.json').then(setConfig, () => undefined);
  }, []);

  // The numbers the SMS can go to: the customer recipients the Manual SMS rule lists whose number the records hold (primary contact, secondary contacts, the ticket's service numbers).
  const { contacts, owner } = useMemo(() => {
    const all = (customers ?? []) as unknown as CustomerLite[];
    const owner = all.find((c) => c.customerId === customerId);
    const secondaries = all.filter((c) => c.phone && secondaryContactLinksOf(c).some((l) => l.primaryCustomerId === customerId));
    const list = config ? customerRecipientsFor(config, 'manual-sms', { owner, secondaries, serviceMsisdns: ticketServiceIdentifiers(ticket) }) : [];
    return { contacts: list, owner };
  }, [customers, customerId, config, ticket]);
  const recipients = [...contacts, ...extra];
  // The customer's mobile connections that can take an SMS: active lines whose identifier is a mobile number (a service id is not one).
  const accounts = useEntityRecords('accounts');
  const assets = useEntityRecords('installed-assets');
  const gigahome = useEntityRecords('gigahome-osntv-subscriptions');
  const iptv = useEntityRecords('iptv-stb-bundles');
  const devices = useEntityRecords('smart-devices');
  const mobileLines = useMemo(() => {
    if (!owner || !accounts || !assets || !gigahome || !iptv || !devices) return [];
    const sources = { accounts, installedAssets: assets, gigahome, iptvBundles: iptv, smartDevices: devices } as unknown as ServiceSources;
    return listCustomerServices(owner as unknown as CustomerRecord, sources)
      .filter((l) => l.tab === 'mobile' && isActiveService(l) && /^\+?974\d{8}$/.test(l.identifier))
      .map((l) => ({ ref: l.ref, identifier: l.identifier, label: l.label, status: l.status, category: l.category }));
  }, [owner, accounts, assets, gigahome, iptv, devices]);
  // What a recipient card says under the number: who it is and, when the customer's records say so, whether the line is Postpaid or Prepaid (a number the records do not class is not guessed at).
  const lineTypeOf = (phone: string) => mobileLines.find((l) => l.identifier === phone)?.category;
  const captionOf = (c: Contact) => {
    const type = lineTypeOf(c.phone);
    return c.label === 'Mobile Connection' ? type ?? c.label : type ? `${c.label} · ${type}` : c.label;
  };
  // The customer's preferred language, English when they have none (or one the templates do not exist in); the agent can still change it.
  // An SMS goes in English (the configured SMS languages), whatever language the customer or the ticket is in.
  const languageChoices = smsLanguages(config);
  const wanted = language ?? initialLanguage;
  const lang = wanted && languageChoices.includes(wanted) ? wanted : languageChoices[0];
  // With only one number the SMS can go to there is nothing to choose: it is chosen until the agent says otherwise.
  const chosen = picked ?? new Set(recipients.length === 1 ? [recipients[0].id] : []);
  const toggle = (id: string) => setPicked((cur) => { const n = new Set(cur ?? chosen); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  useEffect(() => {
    listEntities<SmsTemplate>('sms-templates').then(setTemplates);
  }, []);

  const q = search.trim().toLowerCase();
  const matches = templates
    .filter((t) => templateFitsIssue(t, issue))
    .filter((t) => !q || t.keyword.toLowerCase().includes(q) || (t.ttCategory ?? '').toLowerCase().includes(q) || (t.ttArea ?? '').toLowerCase().includes(q) || (t.ttSubArea ?? '').toLowerCase().includes(q));

  // The values a template's merge fields take: the ticket's number, the number it was raised on (without the +974 country code) and the customer's name come from the records; the appointment is the agent's.
  const numbers = ticketServiceIdentifiers(ticket, owner?.phone);
  const values: Values = { ticketId: ticketId ?? '', customerName: owner?.name ?? '', number: (numbers[0] ?? '').replace(/^\+?974(?=\d{8}$)/, ''), ...edits };
  const bodyOf = (t: SmsTemplate) => (lang === 'Arabic' ? t.bodyAr : t.bodyEn) ?? undefined;
  const templateBody = selected ? bodyOf(selected) : undefined;
  const parts = templateBody ? renderTemplate(templateBody, values) : [];
  const text = plainText(parts);
  const missing = missingInputs(templateBody, values);
  const needsTicket = !ticketId && templateInputs(templateBody).some((i) => i.id === 'ticketId');
  // The Ticket ID is never typed in for a ticket that has none.
  const inputs = templateInputs(templateBody).filter((i) => ticketId || i.id !== 'ticketId');
  const to = recipients.filter((c) => chosen.has(c.id));
  const unicode = isUnicodeText(text);
  const segments = smsSegments(text.length, unicode);

  // The drawer hands back the numbers ticked among the customer's mobile connections: a ticked one is a recipient and chosen, an unticked one is no longer chosen (and, when it was added
  // from the drawer, no longer listed). The customer's own contacts stay listed whatever is ticked.
  const applyRecipients = (checked: string[]) => {
    const inDrawer = new Set(mobileLines.map((l) => l.identifier));
    const fresh = checked.filter((n) => !recipients.some((c) => c.phone === n));
    setExtra((cur) => [...cur.filter((e) => checked.includes(e.phone) || !inDrawer.has(e.phone)), ...fresh.map((n) => ({ id: `added-${n}`, label: 'Mobile Connection', phone: n }))]);
    setPicked((cur) => {
      const next = new Set(cur ?? chosen);
      for (const c of recipients) if (inDrawer.has(c.phone)) (checked.includes(c.phone) ? next.add(c.id) : next.delete(c.id));
      for (const n of fresh) next.add(`added-${n}`);
      return next;
    });
  };

  const send = async () => {
    if (!selected || !templateBody || to.length === 0 || missing.length > 0) return;
    setSending(true);
    try {
      if ((await onSend(`${text} (To: ${to.map((c) => c.phone).join(', ')})`, 'manual-sms')) === false) return;
      setSelected(null);
      setEdits({});
      setPicked(null);
    } finally {
      setSending(false);
    }
  };

  const tags = (t: SmsTemplate) =>
    (t.ttCategory || t.ttArea) && (
      <span className="cluster gap-1">
        {t.ttCategory && <Badge variant={toneOf(t.ttCategory)}>{t.ttCategory}</Badge>}
        {t.ttArea && <Badge variant={toneOf(t.ttArea)}>{t.ttArea}</Badge>}
      </span>
    );
  const recipientsHead = (
    <div className="row gap-3">
      <span className="icon-tile-soft size-12 shrink-0"><Icon path={USERS} className="icon-md" /></span>
      <div className="fill-start">
        <h3 className="title title-md">Recipients</h3>
        <p className="caption-secondary">Choose one or more recipients to send to.</p>
      </div>
      {chosen.size > 0 && <Badge variant="info">{chosen.size} selected</Badge>}
    </div>
  );
  const templatesHead = <h3 className="title title-md">SMS Templates ({matches.length})</h3>;
  const previewHead = (
    <div className="stack gap-1">
      <h3 className="title title-md">Message Preview</h3>
      <span className="caption-secondary">Sender: {SENDER_ID}</span>
    </div>
  );

  return (
    <div className="stack gap-4 comm-frame">
      {/* Three columns: who gets it and in which language, the template to use, and the message as it will go. The three columns' headings share one row and one rule under them. */}
      <div className="comm-grid comm-head">
        {recipientsHead}
        {templatesHead}
        {previewHead}
      </div>
      <div className="comm-grid">
        <div className="stack gap-6">
          <section className="stack gap-4" aria-label="Recipients">
            {recipients.length === 0 && <p className="text-secondary">No contact numbers on file for this customer.</p>}
            <div className="stack gap-2">
              {recipients.map((c) => {
                const on = chosen.has(c.id);
                return (
                  <button key={c.id} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(c.id)} className={`option-card recipient-row ${on ? CARD_SELECTED : CARD_IDLE}`}>
                    {on && <SelectedTick />}
                    <span className="stack gap-0">
                      <span className="font-semibold text-fg">{toLocalMsisdn(c.phone)}</span>
                      <span className="caption-secondary">{captionOf(c)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            {/* There is something to add only when the account holds more than one mobile number that can take an SMS. */}
            {mobileLines.length > 1 && (
              <div className="row gap-3">
                <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                  <Icon path={PLUS_ICON} className="icon-sm" />
                  Add Recipient
                </Button>
              </div>
            )}
          </section>
          {languageChoices.length > 1 && <section className="stack gap-4 divider-top pt-6" aria-label="Language">
            <div className="row gap-3">
              <span className="icon-tile-soft size-12 shrink-0"><Icon path={GLOBE} className="icon-md" /></span>
              <div className="fill-start">
                <h3 className="title title-md">Language</h3>
                <p className="caption-secondary">Select the message language.</p>
              </div>
            </div>
            <Select aria-label="Message language" value={lang} onChange={(e) => setLanguage(e.target.value)} options={languageChoices.map((l) => ({ value: l, label: l }))} />
          </section>}
        </div>

        <section className="stack gap-3" aria-label="SMS templates">
          {issue && [issue.ttCategory, issue.area, issue.subArea].some(Boolean) && <p className="caption-secondary">For this issue: {[issue.ttCategory, issue.area, issue.subArea].filter(Boolean).join(' › ')}</p>}
          {/* The search matches the keyword, category, area and sub area. */}
          <SearchField aria-label="Search templates" placeholder="Search by keyword, category, area…" value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} />
          <div className="template-list">
            {matches.length === 0 && <p className="text-secondary py-3">{issue ? 'No templates are held for this issue.' : 'No matching templates.'}</p>}
            {matches.map((t) => {
              const on = selected?.templateId === t.templateId;
              return (
                <button key={t.templateId} type="button" aria-pressed={on} onClick={() => setSelected(t)} className={on ? 'template-card template-card-chosen' : 'template-card'}>
                  <span className="text-fg font-semibold">{t.keyword}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="stack gap-3" aria-label="Message preview">
          {!selected ? (
            <EmptyState compact message="Select a template to preview." />
          ) : (
            <div className="stack gap-3">
              {lean ? (
                <div className="stack gap-1 caption-secondary">
                  <strong className="text-fg">{to.length > 0 ? 'Sending to:' : 'Choose a recipient to send to.'}</strong>
                  {to.map((c) => (
                    <span key={c.id}>{c.label} ({toLocalMsisdn(c.phone)})</span>
                  ))}
                </div>
              ) : (
                <p className="row gap-2 caption-secondary">
                  <Icon path={USERS} className="icon-sm" />
                  {to.length > 0 ? `Sending to: ${to.map((c) => `${c.label} (${toLocalMsisdn(c.phone)})`).join(', ')}` : 'Choose a recipient to send to.'}
                </p>
              )}
              <div className="stack gap-1">
                {!lean && <span className="text-fg font-medium">{selected.keyword}</span>}
                {tags(selected)}
              </div>
              <div className="notice-neutral p-4" dir={lang === 'Arabic' ? 'rtl' : 'ltr'}>
                {templateBody ? (
                  parts.map((p, i) => (p.field ? <mark key={i} className="sms-field">{p.text}</mark> : <span key={i}>{p.text}</span>))
                ) : (
                  <span className="italic text-muted">{lang === 'Arabic' ? 'No Arabic text is held for this template.' : 'No English body populated in the source workbook for this template.'}</span>
                )}
              </div>
              {!lean && needsTicket && (
                <p className="notice-warning p-3" role="note">
                  This template quotes the Ticket ID, which exists only once the ticket is submitted. Submit the ticket, then send it from the ticket's Communication tab.
                </p>
              )}
              {!lean && inputs.length > 0 && (
                <div className="notice-neutral p-4 stack gap-3">
                  <h4 className="caption-heading">Template Variables</h4>
                  <div className="fields fields-2">
                    {inputs.map((i) => (
                      <Input key={i.id} label={i.label} type={i.type} required value={values[i.id] ?? ''} onChange={(e) => setEdits((cur) => ({ ...cur, [i.id]: e.target.value }))} />
                    ))}
                  </div>
                </div>
              )}
              {!lean && templateBody && (
                <div className="cluster gap-3 caption-secondary">
                  <span>{text.length} / {unicode ? 70 : 160} Characters · {segments} SMS {segments === 1 ? 'segment' : 'segments'}</span>
                  <span>Estimated Delivery: Instant</span>
                </div>
              )}
              <div className="actions-end">
                <Button variant="secondary" onClick={() => { setSelected(null); setEdits({}); }} disabled={sending}>Cancel</Button>
                <Button onClick={send} disabled={sending || !templateBody || to.length === 0 || missing.length > 0}>
                  {sending ? 'Sending…' : 'Send SMS'}
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>

      {ticketId && <TicketNotificationHistory ticketId={ticketId} />}

      {drawerOpen && <SelectRecipientsDrawer open onClose={() => setDrawerOpen(false)} lines={mobileLines} selected={to.map((c) => c.phone)} primaryPhone={owner?.phone} onApply={applyRecipients} />}
    </div>
  );
}
