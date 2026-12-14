import { useEffect, useRef, useState } from 'react';
import { Button, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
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

/**
 * Close Interaction, as a side drawer over the page: what the agent enters - Activity Type, Channel, Topic, Sub-Topic, Interaction Type, Resolution status,
 * Description and Comments (all mandatory).
 */
export function CloseInteractionDrawer({
  open,
  title,
  initial,
  activityTypes,
  channels,
  topics,
  subTopicsOf,
  interactionTypes,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  initial: CloseInteractionDetails;
  activityTypes: string[];
  channels: string[];
  topics: string[];
  subTopicsOf: (topic: string) => string[];
  interactionTypes: string[];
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
          <div className="split-nowrap gap-3">
            <h3 className="title title-md font-semibold">Interaction Details</h3>
            <span className="caption-secondary">Required fields are marked *</span>
          </div>
          <div className="fields fields-2">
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
          <div ref={detailsRef} className="stack gap-4">
            <Textarea label="Description" required error={err('description')} value={v.description} onChange={(e) => set('description', e.target.value)} />
            <Textarea label="Comments" required error={err('comments')} value={v.comments} onChange={(e) => set('comments', e.target.value)} />
          </div>
        </section>
      </div>
    </Drawer>
  );
}
