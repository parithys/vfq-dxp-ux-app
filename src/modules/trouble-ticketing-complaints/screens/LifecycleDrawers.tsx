import { useState } from 'react';
import { Button, CHECK, ChoiceCards, Input, Select, Textarea, X_CIRCLE, type ChoiceCard } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { PRIORITY_OPTIONS } from '../../../data/reference/ticketReferenceData';
import { REQUEST_KINDS, VERIFICATION_METHODS, type PendingKind } from '../ticketLifecycle';

const OUTCOMES: ChoiceCard<'yes' | 'no'>[] = [
  { key: 'yes', label: 'Confirmed', icon: CHECK, tone: 'success' },
  { key: 'no', label: 'Not Confirmed', icon: X_CIRCLE, tone: 'danger' },
];

/** WF-12 Validate Resolution: how it was verified, what was found, and whether the fix is confirmed. */
export function ValidateResolutionDrawer({
  open,
  openActivities,
  onClose,
  onSubmit,
}: {
  open: boolean;
  openActivities: number;
  onClose: () => void;
  onSubmit: (v: { method: string; notes: string; confirmed: boolean }) => Promise<unknown>;
}) {
  const [method, setMethod] = useState('');
  const [notes, setNotes] = useState('');
  const [outcome, setOutcome] = useState<'yes' | 'no'>();
  const blockedByActivities = outcome === 'yes' && openActivities > 0;
  const ready = !!method && !!notes.trim() && !!outcome && !blockedByActivities;
  const close = () => {
    setMethod('');
    setNotes('');
    setOutcome(undefined);
    onClose();
  };
  return (
    <Drawer open={open} onClose={close} title="Validate Resolution">
      <div className="space-y-3">
        <Select
          label="Verified By"
          required
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          placeholder="Select how"
          options={VERIFICATION_METHODS.map((m) => ({ value: m, label: m }))}
        />
        <Textarea label="What the Verification Found" required value={notes} onChange={(e) => setNotes(e.target.value)} />
        <ChoiceCards legend="Is the resolution confirmed?" name="Resolution confirmed" items={OUTCOMES} value={outcome} onChange={setOutcome} />
        {blockedByActivities && <p className="notice-warning p-3 body-text">Close the {openActivities} open activities before completing the ticket.</p>}
        {outcome === 'no' && <p className="caption-muted">The ticket stays Solved with this result recorded, for the owner to review.</p>}
      </div>
      <div className="actions-end mt-6">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button
          disabled={!ready}
          onClick={() =>
            void onSubmit({ method, notes, confirmed: outcome === 'yes' }).then((done) => {
              if (done) close();
            })
          }
        >
          Record Validation
        </Button>
      </div>
    </Drawer>
  );
}

/** A one-note action: WF-09 Return to Work, WF-08 Resume. */
export function NoteDrawer({
  open,
  title,
  label,
  placeholder,
  submitLabel,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  label: string;
  placeholder: string;
  submitLabel: string;
  onClose: () => void;
  onSubmit: (note: string) => Promise<unknown>;
}) {
  const [note, setNote] = useState('');
  const close = () => {
    setNote('');
    onClose();
  };
  return (
    <Drawer open={open} onClose={close} title={title}>
      <Textarea label={label} required value={note} onChange={(e) => setNote(e.target.value)} placeholder={placeholder} />
      <div className="actions-end mt-6">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button disabled={!note.trim()} onClick={() => void onSubmit(note).then((done) => done && close())}>
          {submitLabel}
        </Button>
      </div>
    </Drawer>
  );
}

/** WF-06 Request Information (from the customer or an internal team) and WF-07 Put on Hold (with what it waits on). */
export function PendingDrawer({
  mode,
  onClose,
  onSubmit,
}: {
  mode: 'request' | 'hold' | undefined;
  onClose: () => void;
  onSubmit: (v: { kind: PendingKind; reason: string; dependency?: string }) => Promise<unknown>;
}) {
  const [kind, setKind] = useState<PendingKind | ''>('');
  const [reason, setReason] = useState('');
  const [dependency, setDependency] = useState('');
  const hold = mode === 'hold';
  const chosen: PendingKind | '' = hold ? 'On Hold' : kind;
  const ready = !!chosen && !!reason.trim() && (!hold || !!dependency.trim());
  const close = () => {
    setKind('');
    setReason('');
    setDependency('');
    onClose();
  };
  return (
    <Drawer open={!!mode} onClose={close} title={hold ? 'Put on Hold' : 'Request Information'}>
      <div className="space-y-3">
        {!hold && (
          <Select
            label="Needed From"
            required
            value={kind}
            onChange={(e) => setKind(e.target.value as PendingKind)}
            placeholder="Select who"
            options={REQUEST_KINDS.map((k) => ({
              value: k,
              label: k === 'Pending Customer' ? 'Customer' : 'Internal Team',
            }))}
          />
        )}
        <Textarea label={hold ? 'Hold Reason' : 'Information Needed'} required value={reason} onChange={(e) => setReason(e.target.value)} />
        {hold && (
          <Input
            label="Waiting On"
            required
            value={dependency}
            onChange={(e) => setDependency(e.target.value)}
            placeholder="The dependency, e.g. a vendor fix"
          />
        )}
        <p className="caption-muted">The status stays Assigned; the ticket shows as {chosen || 'pending'} until it is resumed. The SLA keeps running.</p>
      </div>
      <div className="actions-end mt-6">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button
          disabled={!ready || !chosen}
          onClick={() =>
            chosen &&
            void onSubmit({
              kind: chosen,
              reason,
              dependency: hold ? dependency : undefined,
            }).then((done) => done && close())
          }
        >
          {hold ? 'Put on Hold' : 'Request Information'}
        </Button>
      </div>
    </Drawer>
  );
}

/** WF-10 Change Priority: the new priority and why. The status is kept. */
export function ChangePriorityDrawer({
  open,
  current,
  onClose,
  onSubmit,
}: {
  open: boolean;
  current: string;
  onClose: () => void;
  onSubmit: (v: { priority: string; reason: string }) => Promise<unknown>;
}) {
  const [priority, setPriority] = useState('');
  const [reason, setReason] = useState('');
  const close = () => {
    setPriority('');
    setReason('');
    onClose();
  };
  return (
    <Drawer open={open} onClose={close} title="Change Priority">
      <div className="space-y-3">
        <p className="body-text">Current priority: {current}</p>
        <Select
          label="New Priority"
          required
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          placeholder="Select a priority"
          options={PRIORITY_OPTIONS.filter((p) => p !== current).map((p) => ({ value: p, label: p }))}
        />
        <Textarea label="Reason for the Change" required value={reason} onChange={(e) => setReason(e.target.value)} />
        <p className="caption-muted">The status and the SLA due time stay as they are.</p>
      </div>
      <div className="actions-end mt-6">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button disabled={!priority || !reason.trim()} onClick={() => void onSubmit({ priority, reason }).then((done) => done && close())}>
          Change Priority
        </Button>
      </div>
    </Drawer>
  );
}

/** WF-16 Link Duplicate Tickets: another ticket of the same customer, and why it is a duplicate. Neither ticket is closed. */
export function LinkDuplicateDrawer({
  open,
  candidates,
  onClose,
  onSubmit,
}: {
  open: boolean;
  candidates: { ticketId: string; status: string; issue: string }[];
  onClose: () => void;
  onSubmit: (v: { targetId: string; reason: string }) => Promise<unknown>;
}) {
  const [targetId, setTargetId] = useState('');
  const [reason, setReason] = useState('');
  const close = () => {
    setTargetId('');
    setReason('');
    onClose();
  };
  return (
    <Drawer open={open} onClose={close} title="Link Duplicate Ticket">
      <div className="space-y-3">
        {candidates.length === 0 ? (
          <p className="muted-body">This customer has no other ticket to link.</p>
        ) : (
          <Select
            label="Duplicate Ticket"
            required
            value={targetId}
            onChange={(e) => setTargetId(e.target.value)}
            placeholder="Select a ticket"
            options={candidates.map((c) => ({ value: c.ticketId, label: `${c.ticketId} · ${c.status} · ${c.issue}` }))}
          />
        )}
        <Textarea label="Why It Is a Duplicate" required value={reason} onChange={(e) => setReason(e.target.value)} />
        <p className="caption-muted">Both tickets show the link. Neither is closed.</p>
      </div>
      <div className="actions-end mt-6">
        <Button variant="secondary" onClick={close}>
          Cancel
        </Button>
        <Button disabled={!targetId || !reason.trim()} onClick={() => void onSubmit({ targetId, reason }).then((done) => done && close())}>
          Link Tickets
        </Button>
      </div>
    </Drawer>
  );
}
