import { useId, useRef } from 'react';
import { Badge, Button, Card, CHECK, Checkbox, ChoiceCards, Icon, Input, UPLOAD_ICON, Textarea, X_CIRCLE, type ChoiceCard } from '@vfq-it-stack/dxp-ui';
import type { FieldError } from './troubleshootingEngine';
import type { TicketField, TroubleshootingRecord } from './troubleshootingTypes';

const YES_NO: ChoiceCard[] = [
  { key: 'Yes', label: 'Yes', icon: CHECK, tone: 'neutral' },
  { key: 'No', label: 'No', icon: X_CIRCLE, tone: 'neutral' },
];

function FieldControl({ field, value, error, onChange }: { field: TicketField; value: string; error?: string; onChange: (v: string) => void }) {
  const label = field.label;
  switch (field.type) {
    case 'textarea':
      return <Textarea label={label} required={field.required} value={value} error={error} onChange={(e) => onChange(e.target.value)} />;
    case 'yesno':
      return (
        <div className="choice-compact">
          <ChoiceCards legend={`${label}${field.required ? ' *' : ''}`} name={label} items={YES_NO} value={value || undefined} onChange={onChange} />
          {error && <p className="field-message text-danger">{error}</p>}
        </div>
      );
    case 'attachment':
      return <AttachmentField field={field} value={value} error={error} onChange={onChange} />;
    case 'date':
    case 'datetime-local':
      return <Input label={label} type={field.type} required={field.required} value={value} error={error} onChange={(e) => onChange(e.target.value)} />;
    default:
      return <Input label={label} required={field.required} value={value} error={error} helperText={field.hint} onChange={(e) => onChange(e.target.value)} />;
  }
}

/** An attachment field keeps only the chosen file's name as a local reference: nothing is uploaded anywhere. */
function AttachmentField({ field, value, error, onChange }: { field: TicketField; value: string; error?: string; onChange: (v: string) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const labelId = useId();
  return (
    <div className="stack" role="group" aria-labelledby={labelId}>
      <span id={labelId} className="caption-strong">
        {field.label}
        {field.required ? ' *' : ''}
      </span>
      <input ref={picker} type="file" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onChange(e.target.files?.[0]?.name ?? '')} />
      <div className="row">
        <Button variant="secondary" size="sm" onClick={() => picker.current?.click()}>
          <Icon path={UPLOAD_ICON} className="icon-sm" />
          {value ? 'Replace File' : 'Choose File'}
        </Button>
        <span className="caption-muted">{value ? `Attached locally: ${value}` : 'Only the file name is kept; nothing is uploaded.'}</span>
      </div>
      {error && <p className="field-message text-danger">{error}</p>}
    </div>
  );
}

/** The id of the ticket form: its Create Ticket button sits in the page's floating action bar, outside the form, and submits it by this id. */
export const TICKET_FORM_ID = 'trouble-ticket-form';

/** The ticket form for the guide's TT Template: its fields as the source writes them, with the routing from the source record. */
export function TroubleTicketTemplateForm({
  record,
  values,
  errors,
  onChange,
  onSubmit,
  confirmed,
  onConfirm,
}: {
  record: TroubleshootingRecord;
  values: Record<string, string>;
  errors: FieldError[];
  onChange: (fieldId: string, value: string) => void;
  onSubmit: () => void;
  confirmed: boolean;
  onConfirm: (confirmed: boolean) => void;
}) {
  const s = record.structured;
  const errorOf = (id: string) => errors.find((e) => e.fieldId === id)?.message;
  const routing = [
    ['TT Category', record.ttCategory],
    ['Area', record.area],
    ['Sub-Area', record.subArea],
    ['Source', record.source],
    ['Template', s.title],
    ['Guide Record', record.id],
  ];

  if (s.fields.length === 0) {
    return (
      <Card className="p-5">
        <h2 className="title title-sm">Trouble Ticket</h2>
        <p role="status" className="notice-warning mt-3 p-3 body-text">
          The source guide has no TT Template for this issue, so no ticket form can be built from it. Record the outcome in the journey and refer the case for
          business review.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <div className="row-between">
        <h2 className="title title-sm">Trouble Ticket</h2>
        <Badge variant="filled-neutral">Local Simulation</Badge>
      </div>
      <dl className="fields-2 mt-3">
        {routing.map(([k, v]) => (
          <div key={k}>
            <dt className="caption-muted">{k}</dt>
            <dd className="body-text">{v || '—'}</dd>
          </div>
        ))}
      </dl>
      {errors.length > 0 && (
        <div role="alert" className="notice-danger-edge mt-4 p-3">
          <p className="caption-strong">Complete {errors.length === 1 ? 'this field' : `these ${errors.length} fields`} to create the ticket:</p>
          <ul className="bullet-list caption-secondary">
            {errors.map((e) => (
              <li key={e.fieldId}>{e.message}</li>
            ))}
          </ul>
        </div>
      )}
      <form
        id={TICKET_FORM_ID}
        noValidate
        className="stack mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (confirmed) onSubmit();
        }}
      >
        {s.fields.map((f) => (
          <FieldControl key={f.id} field={f} value={values[f.id] ?? ''} error={errorOf(f.id)} onChange={(v) => onChange(f.id, v)} />
        ))}
        {s.templateNotes.length > 0 && (
          <ul className="bullet-list caption-muted">
            {s.templateNotes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        )}
        <p className="caption-muted">Fields marked required are those the source template marks MANDATORY.</p>
        <label className="row-start body-text">
          <Checkbox checked={confirmed} onCheckedChange={(v) => onConfirm(v === true)} aria-label="Confirm the ticket" />I confirm troubleshooting is complete
          and this issue needs a ticket.
        </label>
      </form>
    </Card>
  );
}
