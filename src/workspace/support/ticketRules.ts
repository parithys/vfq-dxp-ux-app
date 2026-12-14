import { useEffect, useState } from 'react';
import { loadConfigFile } from '../../engines/configEngine';
import { DEFAULT_TICKET_RULES, mergeTicketRules } from './createTicketModel';
import type { TicketRules } from './createTicketModel';

let loaded: Promise<TicketRules> | undefined;

/** The Create Ticket rules from `ticket-rules.json` over the defaults; undefined until read (a missing or unreadable file means the defaults). */
export function useTicketRules(): TicketRules | undefined {
  const [rules, setRules] = useState<TicketRules | undefined>();
  useEffect(() => {
    loaded ??= loadConfigFile<Partial<TicketRules>>('ticket-rules.json').then(mergeTicketRules, () => DEFAULT_TICKET_RULES);
    let cancelled = false;
    void loaded.then((r) => !cancelled && setRules(r));
    return () => {
      cancelled = true;
    };
  }, []);
  return rules;
}
