import { useEffect, useMemo, useState } from 'react';
import { Button, Badge, SearchField, Card, Checkbox, Select } from '@vfq-it-stack/dxp-ui';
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
}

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

export function TicketCommunicationTab({ ticketId, customerId, onSend }: { ticketId: string; customerId: string; onSend: (smsText: string) => Promise<unknown> }) {
  const [templates, setTemplates] = useState<SmsTemplate[]>([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<SmsTemplate | null>(null);
  const [sending, setSending] = useState(false);
  const [chosen, setChosen] = useState<Set<string>>(new Set());
  const [language, setLanguage] = useState<string | null>(null);
  const customers = useEntityRecords('customers');

  // The numbers the SMS can go to, from the customer records: the account's primary contact, and each secondary contact linked to the account.
  const { contacts, preferred } = useMemo(() => {
    const all = (customers ?? []) as unknown as CustomerLite[];
    const owner = all.find((c) => c.customerId === customerId);
    const list: Contact[] = [];
    if (owner?.phone) list.push({ id: `primary-${owner.customerId}`, label: 'Primary Contact of the Account', phone: owner.phone });
    for (const c of all) {
      if (c.phone && secondaryContactLinksOf(c).some((l) => l.primaryCustomerId === customerId)) {
        list.push({ id: `secondary-${c.customerId}`, label: `Secondary Contact of the Account${c.name ? ` (${c.name})` : ''}`, phone: c.phone });
      }
    }
    return { contacts: list, preferred: owner?.preferredLanguage === 'Arabic' ? 'Arabic' : 'English' };
  }, [customers, customerId]);
  const lang = language ?? preferred;
  const toggle = (id: string) => setChosen((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  useEffect(() => {
    listEntities<SmsTemplate>('sms-templates').then(setTemplates);
  }, []);

  const q = search.trim().toLowerCase();
  const matches = q
    ? templates.filter((t) =>
        t.keyword.toLowerCase().includes(q) ||
        (t.ttCategory ?? '').toLowerCase().includes(q) ||
        (t.ttArea ?? '').toLowerCase().includes(q) ||
        (t.ttSubArea ?? '').toLowerCase().includes(q)
      )
    : templates;

  // Real merge-field syntax from the source workbook - [Service Request.SR
  // Number]/[Service Request.Serial Number], not a {customerName}-style
  // placeholder. This app's Ticket record has no MSISDN/serial field, so
  // customerId stands in for Serial Number - the closest identifier this
  // mock app actually has, not a sourced mapping.
  const resolveBody = (body: string | null) =>
    body?.replace(/\[Service Request\.SR Number\]/g, ticketId).replace(/\[Service Request\.Serial Number\]/g, ticketId);

  const send = async () => {
    if (!selected || chosen.size === 0) return;
    const to = contacts.filter((c) => chosen.has(c.id)).map((c) => c.phone).join(', ');
    const body = `${resolveBody(selected.bodyEn) ?? `(${selected.keyword} - no English body available in source)`} (To: ${to})`;
    setSending(true);
    try {
      await onSend(body);
      setSelected(null);
      setChosen(new Set());
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="stack">
      <fieldset className="stack">
        <legend className="caption-heading">Contacts</legend>
        <p className="caption-secondary">Choose one or more.</p>
        {contacts.length === 0 && <p className="text-secondary">No contact numbers on file for this customer.</p>}
        {contacts.map((c) => (
          <label key={c.id} className="row">
            <Checkbox checked={chosen.has(c.id)} onCheckedChange={() => toggle(c.id)} />
            <span>{c.label}: {c.phone}</span>
          </label>
        ))}
      </fieldset>
      <div className="w-56">
        <Select
          label="Language"
          value={lang}
          onChange={(e) => setLanguage(e.target.value)}
          options={[{ value: 'English', label: 'English' }, { value: 'Arabic', label: 'Arabic' }]}
        />
      </div>
    <div className="fields md:grid-cols-2">
      <div>
        <SearchField
          aria-label="Search templates"
          placeholder="Search by keyword, category, area…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          wrapperClassName="mb-2"
        />
        <div className="max-h-72 overflow-y-auto">
          {matches.length === 0 && <p className="text-secondary">No matching templates.</p>}
          {matches.map((t) => (
            <button
              key={t.templateId}
              type="button"
              aria-pressed={selected?.templateId === t.templateId}
              onClick={() => setSelected(t)}
              className={`template-row ${
                selected?.templateId === t.templateId ? 'border-[var(--field-card-selected)] bg-[var(--field-card-selected-bg)]' : 'border-[var(--field-card-border)] bg-bg hover:bg-[var(--field-card-hover-bg)]'
              }`}
            >
              <div className="text-fg">{t.keyword}</div>
              <div className="flex gap-1 mt-1">
                {t.ttCategory && <Badge variant="filled-neutral">{t.ttCategory}</Badge>}
                {t.ttArea && <Badge variant="filled-neutral">{t.ttArea}</Badge>}
              </div>
            </button>
          ))}
        </div>
      </div>
      <Card className="p-3">
        {!selected && <p className="text-secondary">Select a template to preview.</p>}
        {selected && (
          <div className="space-y-2">
            <div className="text-fg font-medium">{selected.keyword}</div>
            <p className="text-secondary">
              {lang === 'Arabic'
                ? <span className="italic text-muted">No Arabic text is held for this template.</span>
                : resolveBody(selected.bodyEn) ?? <span className="italic text-muted">No English body populated in the source workbook for this template.</span>}
            </p>
            <Button onClick={send} disabled={sending || !selected.bodyEn || lang === 'Arabic' || chosen.size === 0}>
              {sending ? 'Sending…' : 'Send'}
            </Button>
          </div>
        )}
      </Card>
    </div>
    </div>
  );
}
