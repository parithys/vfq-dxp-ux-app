// Trouble Ticket notifications (BRSD NOT-01..04): what is sent, on which channel, on which trigger, to whom and in which language is read from
// public/config/notification-config.json. Pure helpers, so each rule is testable and nothing about a channel, an event or a recipient is written in a screen.

export interface NotificationChannel {
  key: string;
  enabled: boolean;
}

export interface CustomerRecipientRole {
  key: string;
  label: string;
  source: string;
  /** Whether the prototype's records hold this recipient's number; when not, it is listed but never given a number. */
  dataAvailable: boolean;
}

export interface NotificationEvent {
  key: string;
  label: string;
  channels: string[];
  /** "Customer" and/or the internal audiences (Agent, Agent Manager, Queue Owner, Queue Distribution List). */
  audiences: string[];
  customerRecipients: string[];
  /** The ticket creation channels the rule applies to; "Any" is every one. */
  creationChannels: string[];
  template: string | null;
}

export interface NotificationConfig {
  channels: NotificationChannel[];
  languages: { supported: string[]; default: string; sms?: string[] };
  internalAudiences: string[];
  customerRecipients: CustomerRecipientRole[];
  events: NotificationEvent[];
}

/** The language a customer's notifications go in: their preferred language when it is one the templates exist in, else the default (English). */
export function resolveLanguage(preferred: string | null | undefined, config: Pick<NotificationConfig, 'languages'>): string {
  return preferred && config.languages.supported.includes(preferred) ? preferred : config.languages.default;
}

/** The languages an SMS may be sent in: English only unless the configuration lists others. */
export const smsLanguages = (config?: Pick<NotificationConfig, 'languages'> | null): string[] => config?.languages.sms?.length ? config.languages.sms : ['English'];

export const enabledChannels = (config: Pick<NotificationConfig, 'channels'>): string[] => config.channels.filter((c) => c.enabled).map((c) => c.key);

/** The rule for a trigger event, with its channels cut down to the enabled ones; none when the event is not configured. */
export function notificationFor(config: NotificationConfig, eventKey: string, creationChannel?: string): (NotificationEvent & { channels: string[] }) | undefined {
  const e = config.events.find((x) => x.key === eventKey);
  if (!e) return undefined;
  if (creationChannel && !e.creationChannels.includes('Any') && !e.creationChannels.includes(creationChannel)) return undefined;
  const on = enabledChannels(config);
  return { ...e, channels: e.channels.filter((c) => on.includes(c)) };
}

export interface RecipientContact {
  id: string;
  /** What the recipient is to the account or the service. */
  label: string;
  phone: string;
  roleKey: string;
}

export interface RecipientSources {
  /** The account's customer. */
  owner?: { customerId: string; phone?: string };
  /** The customers linked to the account as a secondary contact, with the number each holds. */
  secondaries: { customerId: string; name?: string; phone?: string }[];
  /** The ticket's own service numbers. */
  serviceMsisdns: string[];
}

/** The customer numbers a notification can go to for an event, in the configured order: each role the event lists whose number the records hold. A number is offered once (under the first role that has it). */
export function customerRecipientsFor(config: NotificationConfig, eventKey: string, src: RecipientSources): RecipientContact[] {
  const rule = config.events.find((e) => e.key === eventKey);
  if (!rule) return [];
  const out: RecipientContact[] = [];
  const add = (c: RecipientContact) => {
    if (c.phone && !out.some((o) => o.phone === c.phone)) out.push(c);
  };
  for (const key of rule.customerRecipients) {
    const role = config.customerRecipients.find((r) => r.key === key);
    if (!role?.dataAvailable) continue; // unknown stays unknown: a role with no data holds no number
    if (key === 'primary-contact' && src.owner?.phone) add({ id: `primary-${src.owner.customerId}`, label: 'Primary Contact', phone: src.owner.phone, roleKey: key });
    else if (key === 'secondary-contacts') for (const c of src.secondaries) add({ id: `secondary-${c.customerId}`, label: `Secondary Contact${c.name ? ` (${c.name})` : ''}`, phone: c.phone ?? '', roleKey: key });
    else if (key === 'service-msisdn') for (const n of src.serviceMsisdns) add({ id: `service-${n}`, label: 'Service MSISDN', phone: n, roleKey: key });
  }
  return out;
}

/** Problems with a configuration (empty = sound): an event on a channel that does not exist, an audience or a customer recipient nobody defined, a default language that is not supported. */
export function validateNotificationConfig(config: NotificationConfig): string[] {
  const problems: string[] = [];
  const channels = config.channels.map((c) => c.key);
  const roles = config.customerRecipients.map((r) => r.key);
  const audiences = ['Customer', ...config.internalAudiences];
  if (!config.languages.supported.includes(config.languages.default)) problems.push('The default language is not a supported language.');
  for (const e of config.events) {
    for (const c of e.channels) if (!channels.includes(c)) problems.push(`${e.key}: unknown channel ${c}`);
    for (const a of e.audiences) if (!audiences.includes(a)) problems.push(`${e.key}: unknown audience ${a}`);
    for (const r of e.customerRecipients) if (!roles.includes(r)) problems.push(`${e.key}: unknown customer recipient ${r}`);
    if (e.customerRecipients.length > 0 && !e.audiences.includes('Customer')) problems.push(`${e.key}: customer recipients without the Customer audience`);
  }
  return problems;
}
