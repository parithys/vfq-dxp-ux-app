import { useId, useState, type ReactNode } from 'react';
import { Button, Input, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { Drawer } from '../../../capabilities';
import { INTERACTION_RESOLUTIONS } from './interactionModel';
import type { InteractionResolution } from './interactionModel';

/** What the agent may enter or change to close the interaction. */
export interface CloseInteractionDetails {
  msisdn: string;
  serviceMsisdn: string;
  category: string;
  area: string;
  channel: string;
  contactRole: string;
  topic: string;
  subTopic: string;
  language: string;
  description: string;
  comments: string;
  activityType: string;
  interactionType: string;
  resolution: InteractionResolution;
}

/** The interaction's own details, filled in by the system and never editable. */
export interface InteractionFacts {
  activityNumber?: string;
  transactionDate?: string;
  lastModifiedDate?: string;
  createdBy?: string;
}

/** The values each list offers; the value already on the interaction is always offered too. */
export interface CloseInteractionOptions {
  msisdns: string[];
  serviceMsisdns: string[];
  categories: string[];
  areas: string[];
  channels: string[];
  contactRoles: string[];
  topics: string[];
  languages: string[];
  activityTypes: string[];
  interactionTypes: string[];
}

/** The list's mandatory fields the agent fills in. Resolution Status is mandatory too but always holds a value, and the system fills in the Transaction Date. */
const REQUIRED = ['area', 'channel', 'topic', 'subTopic', 'language', 'description', 'comments', 'activityType', 'interactionType'] as const;
type RequiredField = (typeof REQUIRED)[number];

/** A part of the form in the Customer Snapshot's system card: its heading band, then its content. `fill` is one background for the whole card, heading included. */
function FormSection({ title, bodyClass = 'fields-2', fill = '', children }: { title: string; bodyClass?: string; fill?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className={`card form-section ${fill}`} aria-labelledby={id}>
      <div className={`divider-bottom snapshot-system-head form-section-head ${fill}`}>
        <h3 id={id} className="title title-sm">{title}</h3>
      </div>
      <div className={`form-section-body ${bodyClass}`}>{children}</div>
    </section>
  );
}

/**
 * Close Interaction, as a side drawer over the page: the 18 fields of the business's list. Activity #, Transaction Date, Last Modified Date and Created By are filled in by the system and
 * read-only; the Channel is too when what started the interaction settles it (`channelSource`), and is the agent's to choose otherwise; every other field can be edited.
 */
export function CloseInteractionDrawer({
  open,
  title,
  initial,
  facts,
  options,
  channelSource,
  subTopicsOf,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  initial: CloseInteractionDetails;
  facts: InteractionFacts;
  options: CloseInteractionOptions;
  /** What set the Channel ("the Qnomy ticket"), when something did: the Channel is then read-only. */
  channelSource?: string;
  subTopicsOf: (topic: string) => string[];
  onClose: () => void;
  onSubmit: (d: CloseInteractionDetails) => void | Promise<void>;
}) {
  const [v, setV] = useState<CloseInteractionDetails>(initial);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof CloseInteractionDetails>(k: K, value: CloseInteractionDetails[K]) => setV((p) => ({ ...p, [k]: value }));
  const missing: RequiredField[] = REQUIRED.filter((k) => !v[k].trim());
  const err = (k: keyof CloseInteractionDetails) => (attempted && (missing as string[]).includes(k) ? 'This field is required.' : undefined);
  /** What every list has in common: its value, its error, and its options with the current value among them. */
  const pick = (k: Exclude<keyof CloseInteractionDetails, 'resolution'>, list: readonly string[]) => ({
    required: (REQUIRED as readonly string[]).includes(k),
    error: err(k),
    value: v[k],
    onChange: (e: { target: { value: string } }) => set(k, e.target.value),
    options: (v[k] && !list.includes(v[k]) ? [v[k], ...list] : list).map((o) => ({ value: o, label: o })),
  });
  const submit = async () => {
    if (missing.length > 0) {
      setAttempted(true);
      return;
    }
    setSaving(true);
    try {
      await onSubmit(v);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Close Interaction"
      subtitle={title}
      footer={
        <div className="actions-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => void submit()} disabled={saving}>Close Interaction</Button>
        </div>
      }
    >
      <div className="drawer-canvas stack gap-4">
        {/* Filled in by the system, so read-only text rather than fields. */}
        <FormSection title="Interaction Details" bodyClass="stack" fill="bg-surface-half">
          <dl className="summary-pairs" aria-label="Interaction facts">
            {[
              ['Activity #', facts.activityNumber],
              ['Transaction Date', facts.transactionDate ? formatDateTime(facts.transactionDate) : undefined],
              ['Last Modified Date', facts.lastModifiedDate ? formatDateTime(facts.lastModifiedDate) : undefined],
              ['Created By', facts.createdBy],
            ].map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-fg-2">{label}</dt>
                <dd className={value ? 'font-semibold text-fg' : 'text-muted'}>{value || '-'}</dd>
              </div>
            ))}
          </dl>
        </FormSection>
        <FormSection title="Identifiers">
          <Select label="MSISDN #" {...pick('msisdn', options.msisdns)} />
          <Select label="Service MSISDN #" {...pick('serviceMsisdn', options.serviceMsisdns)} />
        </FormSection>
        <FormSection title="Interaction Classification">
          <Select label="Category" {...pick('category', options.categories)} />
          {channelSource ? (
            <Input label="Channel" required value={v.channel} readOnly helperText={`Set from ${channelSource}`} />
          ) : (
            <Select label="Channel" {...pick('channel', options.channels)} />
          )}
          <Select
            label="Topic"
            {...pick('topic', options.topics)}
            onChange={(e) => setV((p) => ({ ...p, topic: e.target.value, subTopic: subTopicsOf(e.target.value).includes(p.subTopic) ? p.subTopic : '' }))}
          />
          <Select label="Sub-Topic" {...pick('subTopic', subTopicsOf(v.topic))} />
          <Select label="Language" {...pick('language', options.languages)} />
          <Select label="Contact Role" {...pick('contactRole', options.contactRoles)} />
          <Select label="Area" {...pick('area', options.areas)} />
        </FormSection>
        <FormSection title="Type & Resolution">
          <Select label="Activity Type" {...pick('activityType', options.activityTypes)} />
          <Select label="Interaction Type" {...pick('interactionType', options.interactionTypes)} />
          <Select label="Resolution Status" required value={v.resolution} onChange={(e) => set('resolution', e.target.value as InteractionResolution)} options={INTERACTION_RESOLUTIONS.map((r) => ({ value: r, label: r }))} />
        </FormSection>
        <FormSection title="Details & Comments" bodyClass="fields">
          <Textarea label="Description" required error={err('description')} value={v.description} onChange={(e) => set('description', e.target.value)} />
          <Textarea label="Comments" required error={err('comments')} value={v.comments} onChange={(e) => set('comments', e.target.value)} />
        </FormSection>
      </div>
    </Drawer>
  );
}
