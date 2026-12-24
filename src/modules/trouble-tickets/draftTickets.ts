import { issueNameOf } from './troubleshootingEngine';
import { meaningful } from '../../workspace/customer360/queryFlow/queryFlowModel';
import { troubleTicketDraftPath } from './troubleTicketRoutes';
import type { JourneyDraft, TroubleshootingRecord } from './troubleshootingTypes';

/** A ticket that is being raised but not submitted yet: a guide the agent took to Create Ticket and saved (its number was reserved at that point), shown with the customer's tickets as Draft. */
export interface DraftTicket {
  ticketId: string;
  recordId: string;
  customerId: string;
  /** The Actual Issue the agent has on the ticket (the one they chose, else the guide's own). */
  issue: string;
  ticketType: string;
  area?: string;
  msisdn?: string;
  interactionId?: string;
  /** When its number was reserved, and when it was last saved (ms). */
  openedAt: number;
  savedAt: number;
  /** Where Resume takes the agent: the Create Ticket step with the draft's entries. */
  resumePath: string;
}

const ms = (iso: string | undefined): number => {
  const t = new Date(iso ?? '').getTime();
  return Number.isNaN(t) ? 0 : t;
};

/**
 * The customer's ticket drafts, newest first. A guide is a ticket draft once Create Ticket was chosen (it holds a reserved ticket number); a guide still being worked, a guide that
 * was closed or has raised its ticket (its draft is gone) and a ticket that was cancelled (its number is released) are not. Drafts of other customers are never listed.
 */
export function draftTicketsOf(drafts: Record<string, JourneyDraft>, customerId: string, records: readonly TroubleshootingRecord[]): DraftTicket[] {
  return Object.values(drafts)
    .filter((d) => d.customerId === customerId && !!d.ticketId)
    .map((d): DraftTicket => {
      const record = records.find((r) => r.id === d.recordId);
      const cls = d.ticketForm?.classification;
      return {
        ticketId: d.ticketId as string,
        recordId: d.recordId,
        customerId: d.customerId,
        issue: cls?.issue?.trim() || (record ? issueNameOf(record) : d.recordId),
        ticketType: (record && meaningful(cls?.ttCategory ?? record.ttCategory)?.trim()) || '-',
        area: record ? meaningful(cls?.area ?? record.area)?.trim() : undefined,
        msisdn: d.msisdn,
        interactionId: d.interactionId,
        openedAt: ms(d.ticketOpenedAt) || ms(d.startedAt),
        savedAt: ms(d.updatedAt),
        resumePath: troubleTicketDraftPath(d.customerId, d.recordId),
      };
    })
    .sort((a, b) => b.savedAt - a.savedAt);
}
