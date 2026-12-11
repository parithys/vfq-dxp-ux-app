import { useEffect, useMemo, useState } from 'react';
import { Button, Badge, EmptyState, Icon, Input, SearchField, Select, CARD_IDLE, CARD_SELECTED, SelectedTick, FILTER, PLUS_ICON, USERS } from '@vfq-it-stack/dxp-ui';
import type { BadgeVariant } from '@vfq-it-stack/dxp-ui';
import { isActiveService, listCustomerServices } from '../../../engines/customerServicesEngine';
import type { ServiceSources } from '../../../engines/customerServicesEngine';
import type { CustomerRecord } from '../../../engines/customer360Engine';
import { SelectRecipientsDrawer } from './SelectRecipientsDrawer';
import { ticketServiceIdentifiers } from '../networkDetailsModel';
import { missingInputs, plainText, renderTemplate, smsSegments, templateInputs } from './smsTemplateModel';
import type { Values } from './smsTemplateModel';
import { listEntities } from '../../../services/entityOps';
import { useEntityRecords } from '../../../services/entityHooks';
import { secondaryContactLinksOf, type SecondaryContactLink } from '../../../engines/secondaryContacts';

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

export function TicketCommunicationTab({ ticketId, customerId, ticket, onSend }: { ticketId: string; customerId: string; ticket: TicketNames; onSend: (smsText: string) => Promise<unknown> }) {
  const [templates, setTemplates] = useState<SmsTemplate[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SmsTemplate | null>(null);
  const [sending, setSending] = useState(false);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [language, setLanguage] = useState<string | null>(null);
  const [edits, setEdits] = useState<Values>({});
  const [category, setCategory] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [extra, setExtra] = useState<Contact[]>([]);
  const customers = useEntityRecords('customers');

  // The numbers the SMS can go to, from the customer records: the account's primary contact, and each secondary contact linked to the account.
  const { contacts, preferred, owner } = useMemo(() => {
    const all = (customers ?? []) as unknown as CustomerLite[];
    const owner = all.find((c) => c.customerId === customerId);
    const list: Contact[] = [];
    if (owner?.phone) list.push({ id: `primary-${owner.customerId}`, label: 'Primary Contact of the Account', phone: owner.phone });
    for (const c of all) {
      if (c.phone && secondaryContactLinksOf(c).some((l) => l.primaryCustomerId === customerId)) {
        list.push({ id: `secondary-${c.customerId}`, label: `Secondary Contact of the Account${c.name ? ` (${c.name})` : ''}`, phone: c.phone });
      }
    }
    return { contacts: list, preferred: owner?.preferredLanguage === 'Arabic' ? 'Arabic' : 'English', owner };
  }, [customers, customerId]);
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
      .map((l) => ({ ref: l.ref, identifier: l.identifier, label: l.label, status: l.status }));
  }, [owner, accounts, assets, gigahome, iptv, devices]);
  const lang = language ?? preferred;
  const toggle = (id: string) => setChosen((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  useEffect(() => {
    listEntities<SmsTemplate>('sms-templates').then(setTemplates);
  }, []);

  const q = search.trim().toLowerCase();
  const categories = [...new Set(templates.map((t) => t.ttCategory).filter((c): c is string => !!c))].sort();
  const matches = templates
    .filter((t) => !category || t.ttCategory === category)
    .filter((t) => !q || t.keyword.toLowerCase().includes(q) || (t.ttCategory ?? '').toLowerCase().includes(q) || (t.ttArea ?? '').toLowerCase().includes(q) || (t.ttSubArea ?? '').toLowerCase().includes(q));

  // The values a template's merge fields take: the ticket's number and the number it was raised on and the customer's name come from the records; the appointment is the agent's.
  const numbers = ticketServiceIdentifiers(ticket, owner?.phone);
  const values: Values = { ticketId, customerName: owner?.name ?? '', number: numbers[0] ?? '', ...edits };
  const bodyOf = (t: SmsTemplate) => (lang === 'Arabic' ? t.bodyAr : t.bodyEn) ?? undefined;
  const templateBody = selected ? bodyOf(selected) : undefined;
  const parts = templateBody ? renderTemplate(templateBody, values) : [];
  const text = plainText(parts);
  const missing = missingInputs(templateBody, values);
  const to = recipients.filter((c) => chosen.has(c.id));
  const segments = smsSegments(text.length);

  const addRecipients = (lines: { identifier: string }[]) => {
    const fresh = lines.filter((l) => !recipients.some((c) => c.phone === l.identifier));
    setExtra((cur) => [...cur, ...fresh.map((l) => ({ id: `added-${l.identifier}`, label: 'Mobile Connection', phone: l.identifier }))]);
    setChosen((cur) => new Set([...cur, ...fresh.map((l) => `added-${l.identifier}`)]));
  };

  const send = async () => {
    if (!selected || !templateBody || to.length === 0 || missing.length > 0) return;
    setSending(true);
    try {
      await onSend(`${text} (To: ${to.map((c) => c.phone).join(', ')})`);
      setSelected(null);
      setEdits({});
      setChosen(new Set());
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

  return (
    <div className="stack gap-4">
      <section className="card p-5" aria-label="Recipients and language">
        <div className="fields md:grid-cols-[2fr_1fr] items-start">
          <div className="stack gap-2">
            <h3 className="caption-heading">Recipients</h3>
            <p className="caption-secondary">Choose one or more.</p>
            {recipients.length === 0 && <p className="text-secondary">No contact numbers on file for this customer.</p>}
            <div className="cluster gap-3">
              {recipients.map((c) => {
                const on = chosen.has(c.id);
                return (
                  <button key={c.id} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(c.id)} className={`option-card recipient-card p-4 gap-1 ${on ? CARD_SELECTED : CARD_IDLE}`}>
                    {on && <SelectedTick />}
                    <span className="row gap-2">
                      <span className="font-semibold text-fg">{c.label}</span>
                      {c.id.startsWith('primary-') && <Badge variant="info">Primary</Badge>}
                    </span>
                    <span className="caption-secondary">{c.phone}</span>
                  </button>
                );
              })}
              <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
                <Icon path={PLUS_ICON} className="icon-sm" />
                Add Recipient
              </Button>
            </div>
          </div>
          <Select label="Language" value={lang} onChange={(e) => setLanguage(e.target.value)} options={[{ value: 'English', label: 'English' }, { value: 'Arabic', label: 'Arabic' }]} />
        </div>
      </section>

      <div className="fields md:grid-cols-2 items-start">
        <section className="card p-5" aria-label="SMS templates">
          <div className="split-top gap-3 mb-3">
            <h3 className="title title-md">SMS Templates ({matches.length})</h3>
            <Button variant="ghost" size="icon" aria-label="Filter templates by category" aria-pressed={filterOpen || !!category} onClick={() => setFilterOpen((o) => !o)}>
              <Icon path={FILTER} className="icon-sm" />
            </Button>
          </div>
          <SearchField aria-label="Search templates" placeholder="Search by keyword, category, area…" value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} wrapperClassName="mb-3" />
          {filterOpen && (
            <div className="mb-3">
              <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="All Categories" options={[{ value: '', label: 'All Categories' }, ...categories.map((c) => ({ value: c, label: c }))]} />
            </div>
          )}
          <div className="stack gap-2 option-card-scroll">
            {matches.length === 0 && <p className="text-secondary">No matching templates.</p>}
            {matches.map((t) => {
              const on = selected?.templateId === t.templateId;
              return (
                <button key={t.templateId} type="button" aria-pressed={on} onClick={() => setSelected(t)} className={`option-card option-card-left p-4 gap-1 ${on ? CARD_SELECTED : CARD_IDLE}`}>
                  {on && <SelectedTick />}
                  <span className="text-fg font-medium">{t.keyword}</span>
                  {tags(t)}
                </button>
              );
            })}
          </div>
        </section>

        <section className="card p-5" aria-label="Message preview">
          <div className="cluster gap-3 mb-3">
            <h3 className="title title-md">Message Preview</h3>
            <Badge variant="info">{lang} Template</Badge>
            <span className="caption-secondary">Sender: {SENDER_ID}</span>
          </div>
          {!selected ? (
            <EmptyState compact message="Select a template to preview." />
          ) : (
            <div className="stack gap-3">
              <p className="row gap-2 caption-secondary">
                <Icon path={USERS} className="icon-sm" />
                {to.length > 0 ? `Sending to: ${to.map((c) => `${c.label} (${c.phone})`).join(', ')}` : 'Choose a recipient to send to.'}
              </p>
              <div className="stack gap-1">
                <span className="text-fg font-medium">{selected.keyword}</span>
                {tags(selected)}
              </div>
              <div className="notice-neutral p-4" dir={lang === 'Arabic' ? 'rtl' : 'ltr'}>
                {templateBody ? (
                  parts.map((p, i) => (p.field ? <mark key={i} className="sms-field">{p.text}</mark> : <span key={i}>{p.text}</span>))
                ) : (
                  <span className="italic text-muted">{lang === 'Arabic' ? 'No Arabic text is held for this template.' : 'No English body populated in the source workbook for this template.'}</span>
                )}
              </div>
              {templateInputs(templateBody).length > 0 && (
                <div className="notice-neutral p-4 stack gap-3">
                  <h4 className="caption-heading">Template Variables</h4>
                  <div className="fields fields-2">
                    {templateInputs(templateBody).map((i) => (
                      <Input key={i.id} label={i.label} type={i.type} required value={values[i.id] ?? ''} onChange={(e) => setEdits((cur) => ({ ...cur, [i.id]: e.target.value }))} />
                    ))}
                  </div>
                </div>
              )}
              {templateBody && (
                <div className="cluster gap-3 caption-secondary">
                  <span>{text.length} / 160 Characters · {segments} SMS {segments === 1 ? 'segment' : 'segments'}</span>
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

      <SelectRecipientsDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} lines={mobileLines} taken={recipients.map((c) => c.phone)} primaryPhone={owner?.phone} onAdd={addRecipients} />
    </div>
  );
}
