import { useEffect, useState } from 'react';
import { loadConfigFile } from '../../../engines/configEngine';

// The Ticket Detail View's configurable rules (BRSD: SLA thresholds, escalation stages, ITSM fields, resolution lists, survey exclusions). One place, read from public/config/ticket-detail-rules.json over
// these defaults; the values are prototype defaults, marked "to confirm" in the file.

export interface EscalationLevel {
  level: number;
  atPercentOfSla: number;
  team: string;
}

export interface TicketDetailRules {
  sla: { amberAtPercent: number; redAtPercent: number };
  itsm: { priorities: string[]; teams: string[]; backOfficeTeam: string; refreshSequence: string[] };
  escalation: { levels: EscalationLevel[]; pauseMaxDays: number };
  resolution: {
    issueScopeByQueue: Record<string, string[]>;
    categoriesByIssue: Record<string, string[]>;
    defaultCategories: string[];
    subcategoriesByCategory: Record<string, string[]>;
  };
  survey: { excludedSegments: string[] };
  /** Statuses in which a note cannot be added (BRSD RES-04: Closed, Rejected, Resolved, Cancelled), in the app's own status words. */
  notes: { blockedStatuses: string[] };
}

export const DEFAULT_TICKET_DETAIL_RULES: TicketDetailRules = {
  sla: { amberAtPercent: 75, redAtPercent: 90 },
  itsm: { priorities: ['P1 - Critical', 'P2 - High', 'P3 - Medium', 'P4 - Low'], teams: ['Core Network', 'Roll Out', 'Transmission', 'IT Operations'], backOfficeTeam: 'Back Office', refreshSequence: ['New', 'In Progress', 'Resolved'] },
  escalation: {
    levels: [
      { level: 1, atPercentOfSla: 100, team: 'Team Lead' },
      { level: 2, atPercentOfSla: 125, team: 'Supervisor' },
      { level: 3, atPercentOfSla: 150, team: 'Manager' },
    ],
    pauseMaxDays: 14,
  },
  resolution: { issueScopeByQueue: {}, categoriesByIssue: {}, defaultCategories: [], subcategoriesByCategory: {} },
  survey: { excludedSegments: ['VIP', 'VVIP', 'Royal Family', 'Black', 'Government', 'Black Elite', 'Red VIP', 'Red XL'] },
  notes: { blockedStatuses: ['Solved', 'Completed', 'Closed', 'Cancelled'] },
};

/** The file's values over the defaults; a section the file leaves out keeps its default. */
export function mergeTicketDetailRules(file: Partial<TicketDetailRules> | undefined): TicketDetailRules {
  const d = DEFAULT_TICKET_DETAIL_RULES;
  return {
    sla: { ...d.sla, ...file?.sla },
    itsm: { ...d.itsm, ...file?.itsm },
    escalation: { ...d.escalation, ...file?.escalation },
    resolution: { ...d.resolution, ...file?.resolution },
    survey: { ...d.survey, ...file?.survey },
    notes: { ...d.notes, ...file?.notes },
  };
}

let loaded: Promise<TicketDetailRules> | undefined;
export function useTicketDetailRules(): TicketDetailRules {
  const [rules, setRules] = useState(DEFAULT_TICKET_DETAIL_RULES);
  useEffect(() => {
    loaded ??= loadConfigFile<Partial<TicketDetailRules>>('ticket-detail-rules.json').then(mergeTicketDetailRules, () => DEFAULT_TICKET_DETAIL_RULES);
    let cancelled = false;
    void loaded.then((r) => !cancelled && setRules(r));
    return () => {
      cancelled = true;
    };
  }, []);
  return rules;
}
