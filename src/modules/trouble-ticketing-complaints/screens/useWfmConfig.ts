import { useEffect, useState } from 'react';
import { loadConfigFile } from '../../../engines/configEngine';
import { DEFAULT_WFM_CONFIG } from '../appointmentModel';
import type { WfmAppointmentConfig } from '../appointmentModel';

let loaded: Promise<WfmAppointmentConfig> | undefined;

/** The technician-appointment rules from `wfm-appointment.json`; the built-in defaults until it is read, and for good if it cannot be. */
export function useWfmConfig(): WfmAppointmentConfig {
  const [cfg, setCfg] = useState<WfmAppointmentConfig>(DEFAULT_WFM_CONFIG);
  useEffect(() => {
    loaded ??= loadConfigFile<Partial<WfmAppointmentConfig>>('wfm-appointment.json').then((c) => ({ ...DEFAULT_WFM_CONFIG, ...c }), () => DEFAULT_WFM_CONFIG);
    let cancelled = false;
    void loaded.then((c) => !cancelled && setCfg(c));
    return () => {
      cancelled = true;
    };
  }, []);
  return cfg;
}
