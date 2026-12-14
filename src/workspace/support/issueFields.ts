import { useEffect, useState } from 'react';
import { loadConfigFile } from '../../engines/configEngine';
import type { IssueFieldsConfig } from './createTicketModel';

let loaded: Promise<IssueFieldsConfig | undefined> | undefined;

/** The issue-specific field definitions from `ticket-issue-fields.json`; undefined until read, and for good if the file cannot be read (no extra fields then). */
export function useIssueFieldsConfig(): { config: IssueFieldsConfig | undefined; ready: boolean } {
  const [state, setState] = useState<{ config: IssueFieldsConfig | undefined; ready: boolean }>({ config: undefined, ready: false });
  useEffect(() => {
    loaded ??= loadConfigFile<IssueFieldsConfig>('ticket-issue-fields.json').catch(() => undefined);
    let cancelled = false;
    void loaded.then((config) => !cancelled && setState({ config, ready: true }));
    return () => {
      cancelled = true;
    };
  }, []);
  return state;
}
