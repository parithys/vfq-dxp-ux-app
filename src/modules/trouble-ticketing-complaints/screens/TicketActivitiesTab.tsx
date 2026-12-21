import { useMemo, useState } from 'react';
import { Badge, Button, DateInput, EmptyState, Input, Label, Modal, OptionToggle, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import type { BadgeVariant } from '@vfq-it-stack/dxp-ui';
import { formatDate, formatDateTime, formatTime } from '../../../lib/format';
import { CALLBACK_STATUSES, timeOptions } from '../ticketCallbackModel';
import { associableInteractions, canAssociateActivity, interactionTitle } from '../associateActivityModel';
import { useEntityRecords } from '../../../services/entityHooks';
import { CARD_IDLE, CARD_SELECTED, SelectedTick } from '../../../components/primitives/offerCardParts';
import { activityTimeline, initialsOf, type InteractionRecord, isSystemActor, stepStatusOf, type IntegrationRecord, type RecordTicket, type TimelineItem, type TimelineKind } from '../ticketRecordsModel';
import type { Activity, CallbackStatus } from './ticketDetailModel';
import { stripCountryCode } from '../../../components/domain/msisdnPickerModel';

interface Props {
  ticket: RecordTicket;
  messages: IntegrationRecord[];
  activities: Activity[];
  addNote: (text: string) => Promise<unknown> | void;
  closeActivity: (index: number) => void;
  addManualActivity: (text: string, dueAt?: string, activityAt?: string) => Promise<unknown> | void;
  addCallback: (at: string, title?: string, status?: CallbackStatus, dueAt?: string) => Promise<unknown> | void;
  setCallbackStatusOf: (index: number, status: CallbackStatus) => void;
  /** Associate existing interactions of the customer with the ticket. */
  associateActivity: (chosen: InteractionRecord[]) => Promise<unknown> | void;
}

interface Row {
  index: number;
  activity: Activity;
}

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const TYPES = ['General', 'Callback'] as const;
type Mode = 'note' | 'activity' | 'associate';
const MODES: { key: Mode; label: string }[] = [{ key: 'note', label: 'Add Note' }, { key: 'activity', label: 'Log Activity' }, { key: 'associate', label: 'Associate Activity' }];

// What each kind of entry is called on its badge, and its colour.
const KIND_BADGE: Record<TimelineKind, BadgeVariant> = { Milestone: 'filled-neutral', Activity: 'tag-blue', Callback: 'tag-violet', Note: 'tag-amber', 'SMS': 'tag-green', Interaction: 'filled-neutral' };
const SMS_BADGE = { Completed: 'success', Failed: 'danger', Retrying: 'warning', Pending: 'filled-neutral' } as const;

// BRSD TT-001-VEW-03/04/05: create an activity under the ticket, view every activity on it, and for a callback record its status and ask for another one.
// The work on the ticket reads as one timeline, newest first and grouped by day: its milestones, the work agents logged, callbacks, notes and the SMS sent to the customer.
export function TicketActivitiesTab({ ticket, messages, activities, addNote, closeActivity, addManualActivity, addCallback, setCallbackStatusOf, associateActivity }: Props) {
  const [mode, setMode] = useState<Mode>('note');
  // The customer's interactions that could be associated: their own, not yet on any ticket.
  const interactions = (useEntityRecords('customer-activities') ?? []) as unknown as (InteractionRecord & { ticketId?: string | null; linkedTicketId?: string | null; transactionDate?: string | null; draftCancelledAt?: string | null })[];
  const accounts = (useEntityRecords('accounts') ?? []) as unknown as { accountId: string; customerId?: string }[];
  const accountIds = useMemo(() => accounts.filter((a) => a.customerId === (ticket as { customerId?: string }).customerId).map((a) => a.accountId), [accounts, ticket]);
  const associable = useMemo(
    () => associableInteractions({ ...(ticket as unknown as Parameters<typeof associableInteractions>[0]), activities }, interactions, accountIds),
    [ticket, activities, interactions, accountIds],
  );
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const togglePick = (id: string) => setPicked((cur) => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const associate = async () => {
    const chosen = associable.filter((i) => picked.has(i.activityNumber));
    if (chosen.length === 0) return;
    await associateActivity(chosen);
    setPicked(new Set());
  };
  const [note, setNote] = useState('');
  const [type, setType] = useState<(typeof TYPES)[number]>('General');
  const [title, setTitle] = useState('');
  const [actDate, setActDate] = useState('');
  const [actTime, setActTime] = useState('');
  const [dueDate, setDueDate] = useState('');
  // The activity's own date and time (required); the due date is optional and ends that day.
  const activityAt = actDate && TIME.test(actTime) ? `${actDate}T${actTime}` : '';
  const due = dueDate ? `${dueDate}T23:59` : '';
  const [again, setAgain] = useState<Row | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const validTime = TIME.test(time);

  const canCreate = !!title.trim() && !!activityAt;
  const dirty = !!(title || actDate || actTime || dueDate);
  const reset = () => { setTitle(''); setActDate(''); setActTime(''); setDueDate(''); };

  const create = async () => {
    if (!canCreate) return;
    if (type === 'Callback') await addCallback(activityAt, title, undefined, due || undefined);
    else await addManualActivity(title, due || undefined, activityAt);
    reset();
  };

  const saveNote = async () => {
    if (!note.trim()) return;
    await addNote(note);
    setNote('');
  };

  const scheduleAgain = async () => {
    if (!again || !date || !validTime) return;
    await addCallback(`${date}T${time}`, again.activity.description);
    setAgain(null);
    setDate('');
    setTime('');
  };

  // The ticket's own activities are what the actions change, so the timeline is read from them (not a copy held on the ticket record).
  const items = useMemo(() => activityTimeline({ ...ticket, activities }, messages), [ticket, activities, messages]);
  const days = useMemo(() => {
    const out: { day: string; items: TimelineItem[] }[] = [];
    for (const it of items) {
      const day = formatDate(it.at);
      if (out.at(-1)?.day === day) out.at(-1)!.items.push(it);
      else out.push({ day, items: [it] });
    }
    return out;
  }, [items]);

  return (
    <div className="stack">
      {/* The composer: a note, or a logged activity (a general piece of work or a callback). */}
      <div className="activity-form">
        <div className="row-between gap-3">
          <h3 className="caption-heading">{mode === 'note' ? 'Add Note' : mode === 'associate' ? 'Associate Activity' : 'Create Activity'}</h3>
          <OptionToggle label="What To Add" items={MODES} active={mode} onChange={setMode} />
        </div>
        {mode === 'note' ? (
          <form className="stack" aria-label="Add Note" onSubmit={(e) => { e.preventDefault(); void saveNote(); }}>
            <Textarea aria-label="Note" placeholder="Add a note on this ticket…" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="actions-end">
              <Button type="submit" disabled={!note.trim()}>Add Note</Button>
            </div>
          </form>
        ) : mode === 'associate' ? (
          <div className="stack" aria-label="Associate Activity">
            {!canAssociateActivity(ticket) ? (
              <p className="caption-secondary">This ticket is {ticket.status.toLowerCase()}, so no activity can be associated with it.</p>
            ) : associable.length === 0 ? (
              <p className="caption-secondary">This customer has no interaction waiting to be associated with a ticket.</p>
            ) : (
              <>
                <p className="caption-secondary">Choose the customer's interactions to attach to this ticket.</p>
                <div className="stack gap-2" role="group" aria-label="Interactions to associate">
                  {associable.map((i) => {
                    const on = picked.has(i.activityNumber);
                    return (
                      <button key={i.activityNumber} type="button" role="checkbox" aria-checked={on} onClick={() => togglePick(i.activityNumber)} className={`option-card p-3 text-left ${on ? CARD_SELECTED : CARD_IDLE}`}>
                        {on && <SelectedTick />}
                        <span className="row-between gap-3">
                          <span className="font-semibold text-fg">{i.activityNumber} · {interactionTitle(i)}</span>
                          <span className="caption-secondary">{i.transactionDate ? formatDateTime(i.transactionDate) : ''}</span>
                        </span>
                        {i.comments && <span className="caption-secondary block">{i.comments}</span>}
                      </button>
                    );
                  })}
                </div>
                <div className="actions-end">
                  <Button type="button" onClick={() => void associate()} disabled={picked.size === 0}>{picked.size > 1 ? `Associate ${picked.size} Activities` : 'Associate Activity'}</Button>
                </div>
              </>
            )}
          </div>
        ) : (
          <form className="stack" aria-label="Create Activity" onSubmit={(e) => { e.preventDefault(); if (canCreate) void create(); }}>
            <div className="activity-form-main">
              <Select label="Type" required value={type} onChange={(e) => setType(e.target.value as (typeof TYPES)[number])} options={TYPES.map((t) => ({ value: t, label: t }))} />
              <Input label="Activity" required watermark="Enter activity details..." value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="fields fields-2">
              {/* The activity's date and its time are one required answer, so they share one label. */}
              <div className="stack gap-1" role="group" aria-labelledby="activity-when-label">
                <Label id="activity-when-label" className="text-[length:var(--fs-label)] text-fg">Date &amp; Time<span className="text-[var(--field-border-error)]" aria-hidden="true"> *</span></Label>
                <div className="row gap-2">
                  <div className="min-w-0 flex-1"><DateInput aria-label="Activity date" format="iso" required value={actDate} onChange={(e) => setActDate(e.target.value)} /></div>
                  <div className="w-32"><Select aria-label="Activity time (24-hour)" required value={actTime} onChange={(e) => setActTime(e.target.value)} options={timeOptions()} /></div>
                </div>
              </div>
              <DateInput label="Due (Optional)" format="iso" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="actions-end">
              {dirty && <Button type="button" variant="secondary" onClick={reset}>Clear</Button>}
              <Button type="submit" disabled={!canCreate}>Create Activity</Button>
            </div>
          </form>
        )}
      </div>
      {items.length === 0 ? (
        <EmptyState compact message="No activities logged yet." />
      ) : (
        <div className="stack" aria-label="Activity timeline">
          {days.map((d) => (
            <section key={d.day} aria-label={d.day}>
              <h4 className="eyebrow mb-3">{d.day}</h4>
              <ol className="flex flex-col">
                {d.items.map((it) => (
                  <li key={it.id} className="feed-item">
                    <span className={isSystemActor(it.actor) ? 'avatar avatar-system' : 'avatar'} aria-hidden="true">{initialsOf(it.actor)}</span>
                    <div className="feed-body">
                      <div className="feed-head">
                        <span className="body-text font-semibold">{it.actor}</span>
                        <Badge variant={KIND_BADGE[it.kind]}>{it.kind}</Badge>
                        {it.state && <Badge variant={SMS_BADGE[stepStatusOf(it.state)]}>{stepStatusOf(it.state) === 'Completed' ? 'Sent' : stepStatusOf(it.state)}</Badge>}
                        <time className="caption-secondary ml-auto" dateTime={it.at} title={formatDateTime(it.at)}>{formatTime(it.at)}</time>
                      </div>
                      <p className="body-text">{stripCountryCode(it.text)}</p>
                      <TimelineActions item={it} closeActivity={closeActivity} setCallbackStatusOf={setCallbackStatusOf} onAgain={setAgain} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      )}
      <Modal
        open={!!again}
        onClose={() => setAgain(null)}
        title="Another Callback"
        subtitle={again?.activity.description ? stripCountryCode(again.activity.description) : again?.activity.description}
        footer={
          <div className="actions-end">
            <Button variant="secondary" onClick={() => setAgain(null)}>Cancel</Button>
            <Button onClick={() => void scheduleAgain()} disabled={!date || !validTime}>Schedule Callback</Button>
          </div>
        }
      >
        <div className="fields fields-2 time-pick-room">
          <DateInput label="Callback Date" format="iso" required value={date} onChange={(e) => setDate(e.target.value)} />
          <Select label="Callback Time (24-Hour)" required tintedPanel value={time} onChange={(e) => setTime(e.target.value)} options={timeOptions()} />
        </div>
      </Modal>
    </div>
  );
}

// When it is for, when it is due, and what the agent can still do with it: close an open activity, or set a callback's status and ask for another.
function TimelineActions({ item, closeActivity, setCallbackStatusOf, onAgain }: { item: TimelineItem; closeActivity: (index: number) => void; setCallbackStatusOf: (index: number, status: CallbackStatus) => void; onAgain: (r: Row) => void }) {
  const a = item.activity as Activity | undefined;
  if (!a || item.index === undefined || item.kind === 'Milestone' || item.kind === 'Interaction') return null;
  const index = item.index;
  // When it is for, unless that is simply when it was logged (the timeline already shows that time).
  const at = a.activityAt ?? a.callback?.at;
  const when = at && Math.floor(Date.parse(at) / 60000) !== Math.floor(Date.parse(a.createdAt) / 60000) ? at : undefined;
  return (
    <div className="feed-meta">
      {when && <span className="caption-secondary">{a.callback ? 'Callback' : 'For'} {formatDateTime(when)}</span>}
      {a.dueAt && <span className="caption-secondary">Due {formatDateTime(a.dueAt)}</span>}
      {a.callback ? (
        <>
          <div className="w-40">
            <Select aria-label={`Callback status for ${a.description}`} value={a.callback.status} onChange={(e) => setCallbackStatusOf(index, e.target.value as CallbackStatus)} options={CALLBACK_STATUSES.map((s) => ({ value: s, label: s }))} />
          </div>
          <Button variant="secondary" size="sm" onClick={() => onAgain({ index, activity: a })}>Another Callback</Button>
        </>
      ) : a.open ? (
        <Button variant="secondary" size="sm" onClick={() => closeActivity(index)}>Close</Button>
      ) : (
        <Badge variant="filled-neutral">Closed</Badge>
      )}
    </div>
  );
}
