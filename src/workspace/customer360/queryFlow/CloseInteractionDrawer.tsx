import { useEffect, useRef, useState } from 'react';
import { Button, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { formatDateTime } from '../../../lib/format';
import { Drawer } from '../../../capabilities';
import { INTERACTION_RESOLUTIONS } from './interactionModel';
import type { InteractionResolution } from './interactionModel';

/** What the agent enters to close the interaction. */
export interface CloseInteractionDetails {
  resolution: InteractionResolution;
  channel: string;
  contactRole: string;
  language: string;
  topic: string;
  subTopic: string;
  description: string;
  comments: string;
}

/** The interaction's own details, shown read-only at the top of the form: the system's, not the agent's. */
export interface InteractionFacts {
  activityNumber?: string;
  transactionDate?: string;
  lastModifiedDate?: string;
  msisdn?: string;
  serviceMsisdn?: string;
  createdBy?: string;
  category?: string;
  area?: string;
  /** The ticket raised from the interaction, when there is one. */
  ticketNumber?: string;
}

/**
 * Close Interaction, as a side drawer over the page. The interaction's own details are shown read-only (Activity #, MSISDN, Category, Area, dates, Ticket #, Created By); what the agent enters is
 * Topic, Sub-Topic, Language, Channel, Status, Contact Role, Description and Comments (all mandatory except Language).
 */
export function CloseInteractionDrawer({
  open,
  title,
  initial,
  facts,
  channels,
  contactRoles,
  languages,
  resolutions = INTERACTION_RESOLUTIONS,
  topics,
  subTopicsOf,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  initial: CloseInteractionDetails;
  facts: InteractionFacts;
  channels: string[];
  contactRoles: string[];
  languages: string[];
  /** The resolution statuses the agent may close with. */
  resolutions?: readonly InteractionResolution[];
  topics: string[];
  subTopicsOf: (topic: string) => string[];
  onClose: () => void;
  onSubmit: (d: CloseInteractionDetails) => void | Promise<void>;
}) {
  const [v, setV] = useState<CloseInteractionDetails>(initial);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  // The agent's first entry is the Description: the cursor is in it as the drawer opens (after the dialog has put focus on its own container).
  const detailsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = window.setTimeout(() => detailsRef.current?.querySelector('textarea')?.focus(), 80);
    return () => window.clearTimeout(t);
  }, []);
  const set = <K extends keyof CloseInteractionDetails>(k: K, value: CloseInteractionDetails[K]) => setV((p) => ({ ...p, [k]: value }));
  const withCurrent = (list: string[], cur: string) => (cur && !list.includes(cur) ? [cur, ...list] : list);
  const opts = (list: string[]) => list.map((o) => ({ value: o, label: o }));
  const missing = (['channel', 'contactRole', 'topic', 'subTopic', 'description', 'comments'] as const).filter((k) => !v[k].trim());
  const err = (k: (typeof missing)[number]) => (attempted && missing.includes(k) ? 'This field is required.' : undefined);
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
      <div className="stack gap-6">
        <section className="stack gap-3" aria-label="Interaction details">
          <h3 className="title title-md font-semibold">Interaction Details</h3>
          {/* The interaction's own details: the system's, so read-only text rather than fields. */}
          <dl className="data-rows-ruled card card-surface px-4" aria-label="Interaction facts">
            {[
              ['Activity #', facts.activityNumber],
              ['MSISDN #', facts.msisdn],
              ['Service MSISDN #', facts.serviceMsisdn],
              ['Category', facts.category],
              ['Area', facts.area],
              ['Transaction Date', facts.transactionDate ? formatDateTime(facts.transactionDate) : undefined],
              ['Ticket #', facts.ticketNumber],
              ['Created By', facts.createdBy],
              ['Last Modified Date', facts.lastModifiedDate ? formatDateTime(facts.lastModifiedDate) : undefined],
            ].map(([label, value]) => (
              <div key={label} className="split-top gap-4 data-row body-text">
                <dt className="text-secondary">{label}</dt>
                <dd className={value ? 'value-right font-semibold' : 'value-right text-muted'}>{value || '-'}</dd>
              </div>
            ))}
          </dl>
          <div className="fields fields-2">
            <Select
              label="Topic"
              required
              error={err('topic')}
              value={v.topic}
              onChange={(e) => setV((p) => ({ ...p, topic: e.target.value, subTopic: subTopicsOf(e.target.value).includes(p.subTopic) ? p.subTopic : '' }))}
              placeholder="Select a topic"
              options={opts(withCurrent(topics, v.topic))}
            />
            <Select label="Sub-Topic" required error={err('subTopic')} value={v.subTopic} onChange={(e) => set('subTopic', e.target.value)} placeholder="Select a sub-topic" options={opts(withCurrent(subTopicsOf(v.topic), v.subTopic))} />
            <Select label="Language" value={v.language} onChange={(e) => set('language', e.target.value)} placeholder="Select a language" options={opts(withCurrent(languages, v.language))} />
            <Select label="Channel" required error={err('channel')} value={v.channel} onChange={(e) => set('channel', e.target.value)} placeholder="Select a channel" options={opts(withCurrent(channels, v.channel))} />
            <Select label="Status" required value={v.resolution} onChange={(e) => set('resolution', e.target.value as InteractionResolution)} options={resolutions.map((r) => ({ value: r, label: r }))} />
            <Select label="Contact Role" required error={err('contactRole')} value={v.contactRole} onChange={(e) => set('contactRole', e.target.value)} placeholder="Select a contact role" options={opts(withCurrent(contactRoles, v.contactRole))} />
          </div>
          <div ref={detailsRef} className="stack gap-4">
            <Textarea label="Description" required error={err('description')} value={v.description} onChange={(e) => set('description', e.target.value)} />
            <Textarea label="Comments" required error={err('comments')} value={v.comments} onChange={(e) => set('comments', e.target.value)} />
          </div>
        </section>
      </div>
    </Drawer>
  );
}
