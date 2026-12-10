import { useState } from 'react';
import { Button, Input, Modal, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { INTERACTION_RESOLUTIONS } from './interactionModel';
import type { InteractionResolution } from './interactionModel';

/** What the agent enters to close the interaction. */
export interface CloseInteractionDetails {
  resolution: InteractionResolution;
  activityType: string;
  channel: string;
  topic: string;
  subTopic: string;
  interactionType: string;
  description: string;
  comments: string;
}

export interface ClosePrefill {
  account?: string;
  serviceIdentifier?: string;
  plan?: string;
  product?: string;
  segment?: string;
  language?: string;
}

const NOT_ON_FILE = 'Not on file';

/**
 * Close Interaction: the values filled from the Account Overview (read-only), then what the agent enters - Activity Type, Channel, Topic, Sub-Topic, Interaction Type,
 * Resolution status, Description and Comments (all mandatory). The outcome line says what closing does for the chosen status.
 */
export function CloseInteractionModal({
  open,
  title,
  prefill,
  initial,
  activityTypes,
  channels,
  topics,
  subTopicsOf,
  interactionTypes,
  autoClosureDays,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  prefill: ClosePrefill;
  initial: CloseInteractionDetails;
  activityTypes: string[];
  channels: string[];
  topics: string[];
  subTopicsOf: (topic: string) => string[];
  interactionTypes: string[];
  autoClosureDays: number | null;
  onClose: () => void;
  onSubmit: (d: CloseInteractionDetails) => void | Promise<void>;
}) {
  const [v, setV] = useState<CloseInteractionDetails>(initial);
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof CloseInteractionDetails>(k: K, value: CloseInteractionDetails[K]) => setV((p) => ({ ...p, [k]: value }));
  const withCurrent = (list: string[], cur: string) => (cur && !list.includes(cur) ? [cur, ...list] : list);
  const opts = (list: string[]) => list.map((o) => ({ value: o, label: o }));
  const missing = (['activityType', 'channel', 'topic', 'subTopic', 'interactionType', 'description', 'comments'] as const).filter((k) => !v[k].trim());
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
    <Modal
      open={open}
      onClose={onClose}
      title="Close Interaction"
      subtitle={title}
      widthClassName="max-w-4xl"
      footer={
        <div className="actions-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => void submit()} disabled={saving}>Close Interaction</Button>
        </div>
      }
    >
      <div className="stack gap-6">
        <section className="stack gap-3" aria-label="Pre-Filled from Account Overview">
          <div className="split-nowrap gap-3">
            <h3 className="title title-md font-semibold">Pre-Filled from Account Overview</h3>
            <span className="caption-secondary">Read-only - change it in the Account Overview</span>
          </div>
          <div className="fields fields-3">
            {([['Account', prefill.account], ['Service Identifier', prefill.serviceIdentifier], ['Plan', prefill.plan], ['Product', prefill.product], ['Customer Segment', prefill.segment], ['Preferred Language', prefill.language]] as const).map(([label, value]) => (
              <Input key={label} label={label} value={value || NOT_ON_FILE} disabled readOnly />
            ))}
          </div>
        </section>

        <section className="stack gap-3" aria-label="Interaction details">
          <div className="split-nowrap gap-3">
            <h3 className="title title-md font-semibold">Interaction Details</h3>
            <span className="caption-secondary">Required fields are marked *</span>
          </div>
          <div className="fields fields-3">
            <Select label="Activity Type" required error={err('activityType')} value={v.activityType} onChange={(e) => set('activityType', e.target.value)} placeholder="Select an activity type" options={opts(withCurrent(activityTypes, v.activityType))} />
            <Select label="Channel" required error={err('channel')} value={v.channel} onChange={(e) => set('channel', e.target.value)} placeholder="Select a channel" options={opts(withCurrent(channels, v.channel))} />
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
            <Select label="Interaction Type" required error={err('interactionType')} value={v.interactionType} onChange={(e) => set('interactionType', e.target.value)} placeholder="Select an interaction type" options={opts(withCurrent(interactionTypes, v.interactionType))} />
            <Select label="Resolution Status" required value={v.resolution} onChange={(e) => set('resolution', e.target.value as InteractionResolution)} options={INTERACTION_RESOLUTIONS.map((r) => ({ value: r, label: r }))} />
          </div>
          <div className="fields fields-2">
            <Textarea label="Description" required error={err('description')} value={v.description} onChange={(e) => set('description', e.target.value)} />
            <Textarea label="Comments" required error={err('comments')} value={v.comments} onChange={(e) => set('comments', e.target.value)} />
          </div>
        </section>

        <div className={v.resolution === 'Resolved' ? 'notice-success p-3' : 'notice-warning p-3'} role="status">
          {v.resolution === 'Resolved'
            ? 'Outcome: Resolved - the interaction is closed as an Activity and no ticket is created.'
            : 'Outcome: Unresolved - the interaction is closed as an Activity. If a ticket is needed, create it from Preview Details.'}
        </div>
        <p className="caption-secondary">Auto-closure: an open interaction closes automatically after {autoClosureDays ?? 'X'} days, or when its linked ticket is closed.</p>
      </div>
    </Modal>
  );
}
