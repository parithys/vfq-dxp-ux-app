import { useEffect, useState } from 'react';
import { loadConfigFile } from '../../../engines/configEngine';

/** The lists the form offers that no record holds (public/config/interaction-closure.json); none until read, and for good if the file cannot be read. */
export interface InteractionClosureConfig {
  channels: string[];
  activityTypes: string[];
  contactRoles: string[];
  languages: string[];
  /** The Language a closing form starts with when the interaction carries none. */
  defaultLanguage: string;
}
let closureConfig: Promise<InteractionClosureConfig | undefined> | undefined;
export function useInteractionClosureConfig(): InteractionClosureConfig | undefined {
  const [cfg, setCfg] = useState<InteractionClosureConfig | undefined>();
  useEffect(() => {
    closureConfig ??= loadConfigFile<Partial<InteractionClosureConfig>>('interaction-closure.json').then((c) => ({ channels: c.channels ?? [], activityTypes: c.activityTypes ?? [], contactRoles: c.contactRoles ?? [], languages: c.languages ?? [], defaultLanguage: c.defaultLanguage ?? '' }), () => undefined);
    let cancelled = false;
    void closureConfig.then((c) => !cancelled && setCfg(c));
    return () => {
      cancelled = true;
    };
  }, []);
  return cfg;
}
