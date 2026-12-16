/**
 * The SMS templates' merge fields. The source workbook writes them as [Service Request.SR Number] / [Service Request.Serial Number]; the Send SMS design reference writes
 * {Customer_Name}, {Date}, {Time} and {Ticket_ID}. Each is one of four values: the ticket's number, the customer's name, the date and time of an appointment (one entry, which
 * fills both {Date} and {Time}), and the Vodafone number.
 */
export type VariableId = 'ticketId' | 'customerName' | 'installationAt' | 'number';

const TOKEN_IDS: Record<string, VariableId> = {
  Ticket_ID: 'ticketId',
  'Service Request.SR Number': 'ticketId',
  Customer_Name: 'customerName',
  Date: 'installationAt',
  Time: 'installationAt',
  'Service Request.Serial Number': 'number',
};

const TOKEN = /\{([A-Za-z_]+)\}|\[(Service Request\.[^\]]+)\]/g;

/** What the agent can set for a template: customerName is the customer's own, so it is not an entry. */
export interface TemplateInput {
  id: Exclude<VariableId, 'customerName'>;
  label: string;
  type: 'text' | 'datetime-local';
}

const INPUT_OF: Record<TemplateInput['id'], Omit<TemplateInput, 'id'>> = {
  ticketId: { label: 'Ticket ID', type: 'text' },
  installationAt: { label: 'Installation Date', type: 'datetime-local' },
  number: { label: 'Vodafone Number', type: 'text' },
};

/** The entries a template's body needs, in the order its fields first appear. */
export function templateInputs(body: string | null | undefined): TemplateInput[] {
  const seen: TemplateInput['id'][] = [];
  for (const m of (body ?? '').matchAll(TOKEN)) {
    const id = TOKEN_IDS[m[1] ?? m[2]];
    if (id && id !== 'customerName' && !seen.includes(id)) seen.push(id);
  }
  return seen.map((id) => ({ id, ...INPUT_OF[id] }));
}

export type Values = Partial<Record<VariableId, string>>;

export interface Part {
  text: string;
  /** A merge field: shown marked, filled with its value or still as written. */
  field?: boolean;
  filled?: boolean;
}

/** An appointment entry ("2026-12-12T10:00") as the date and time a message reads. */
const dateOf = (v: string): string => (/^\d{4}-\d\d-\d\d/.test(v) ? `${v.slice(8, 10)}/${v.slice(5, 7)}/${v.slice(0, 4)}` : v);
const timeOf = (v: string): string => (/T\d\d:\d\d/.test(v) ? v.slice(v.indexOf('T') + 1, v.indexOf('T') + 6) : v);

/** The body in parts, each merge field filled from the values when it has one, else left as written; a field the template does not know stays as written. */
export function renderTemplate(body: string, values: Values): Part[] {
  const parts: Part[] = [];
  let at = 0;
  for (const m of body.matchAll(TOKEN)) {
    const name = m[1] ?? m[2];
    const id = TOKEN_IDS[name];
    const raw = id ? values[id] : undefined;
    if (m.index > at) parts.push({ text: body.slice(at, m.index) });
    const value = raw ? (name === 'Date' ? dateOf(raw) : name === 'Time' ? timeOf(raw) : raw) : undefined;
    parts.push({ text: value ?? m[0], field: true, filled: value !== undefined });
    at = m.index + m[0].length;
  }
  if (at < body.length) parts.push({ text: body.slice(at) });
  return parts;
}

export const plainText = (parts: Part[]): string => parts.map((p) => p.text).join('');

/** The entries a template needs that have no value yet. */
export const missingInputs = (body: string | null | undefined, values: Values): TemplateInput[] => templateInputs(body).filter((i) => !values[i.id]?.trim());

/** A message with a character outside Latin-1 (Arabic, for one) is sent as Unicode, which holds fewer characters per SMS. */
export const isUnicodeText = (text: string): boolean => /[^\u0000-\u00FF]/.test(text);

/** One SMS holds 160 characters (70 when Unicode); a longer message is sent in segments of 153 (67 when Unicode). */
export const smsSegments = (length: number, unicode = false): number => {
  const [one, part] = unicode ? [70, 67] : [160, 153];
  return length === 0 ? 0 : length <= one ? 1 : Math.ceil(length / part);
};
