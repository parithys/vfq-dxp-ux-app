import { useEffect, useState } from 'react';
import { Input, Select } from '@vfq-it-stack/dxp-ui';
import { loadConfigFile } from '../../engines/configEngine';

export interface DataModelField {
  name: string;
  control: 'text' | 'lookup' | 'select';
  options?: string[];
}

interface DataModelConfig {
  fields: DataModelField[];
}

let loaded: Promise<DataModelField[]> | undefined;

/** The Trouble Ticket data model's fields from `ticket-data-model.json`; none until read, and for good if the file cannot be read. */
function useDataModelFields(): DataModelField[] {
  const [fields, setFields] = useState<DataModelField[]>([]);
  useEffect(() => {
    loaded ??= loadConfigFile<DataModelConfig>('ticket-data-model.json').then((c) => c.fields, () => []);
    let cancelled = false;
    void loaded.then((f) => !cancelled && setFields(f));
    return () => {
      cancelled = true;
    };
  }, []);
  return fields;
}

/**
 * Every field of the Trouble Ticket data model, read-only, in a collapsed section. A field the form already holds a value for shows it (`values`, by field name);
 * the rest stay empty - nothing is guessed. A field that has its own control elsewhere on the page is not repeated here.
 */
export function AllTicketAttributes({ values }: { values: Record<string, string | undefined> }) {
  const fields = useDataModelFields();
  if (fields.length === 0) return null;
  return (
    <details className="ticket-accordion">
      <summary>All Ticket Attributes (Trouble Ticket data model)</summary>
      <div className="fields fields-3 ticket-accordion-body">
        {fields.map((f) =>
          f.control === 'select' ? (
            <Select key={f.name} label={f.name} disabled value={values[f.name] ?? ''} placeholder="- Select -" options={(f.options ?? []).map((o) => ({ value: o, label: o }))} onChange={() => undefined} />
          ) : (
            <Input key={f.name} label={f.name} disabled readOnly value={values[f.name] ?? ''} placeholder={f.control === 'lookup' ? 'Search…' : undefined} />
          )
        )}
      </div>
    </details>
  );
}
