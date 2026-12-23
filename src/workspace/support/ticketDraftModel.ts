import type { CreateTicketContext } from './CreateTicketPage';
import { draftKey } from './createTicketModel';

/**
 * A ticket draft the agent saved with Save and Exit (ticket-drafts): everything needed to bring the Create Ticket page back exactly as it was left - the query's context and the
 * form's own values. The draft number is the ticket number the draft will become when it is submitted.
 */
export interface TicketDraftRecord {
  draftId: string;
  customerId: string;
  customerName: string;
  issueId: string;
  issueName: string;
  serviceType: string;
  /** The numbers selected on the draft, for the list. */
  msisdns: string[];
  savedAt: string;
  savedBy?: string;
  /** The query's context the Create Ticket page was opened with. */
  context: CreateTicketContext;
  /** The form's values (the page's Draft), exactly as stored under draftKey. */
  form: Record<string, unknown>;
}

/** The draft number to keep: the one the draft already has, unless another draft or ticket holds it - then the next free number of the same form (TT-nnnnnn). */
export function uniqueDraftNumber(candidate: string, taken: ReadonlySet<string>): string {
  if (!taken.has(candidate)) return candidate;
  const m = /^(.*?)(\d+)$/.exec(candidate);
  const prefix = m ? m[1] : `${candidate}-`;
  let n = m ? Number(m[2]) : 0;
  const width = m ? m[2].length : 0;
  do {
    n += 1;
  } while (taken.has(`${prefix}${String(n).padStart(width, '0')}`));
  return `${prefix}${String(n).padStart(width, '0')}`;
}

export function buildTicketDraftRecord(input: { draftId: string; context: CreateTicketContext; form: Record<string, unknown>; msisdns: string[]; savedAt: string; savedBy?: string }): TicketDraftRecord {
  const { context } = input;
  return {
    draftId: input.draftId,
    customerId: context.customer.customerId,
    customerName: context.customer.name ?? context.customer.customerId,
    issueId: context.issue.id,
    issueName: context.issue.name,
    serviceType: context.serviceType,
    msisdns: input.msisdns,
    savedAt: input.savedAt,
    savedBy: input.savedBy,
    context,
    form: { ...input.form, ticketId: input.draftId, savedAt: input.savedAt },
  };
}

/** The drafts a given agent saved, the latest first. */
export const draftsOfAgent = (drafts: readonly TicketDraftRecord[], agentId: string | undefined): TicketDraftRecord[] =>
  drafts.filter((d) => !agentId || !d.savedBy || d.savedBy === agentId).sort((a, b) => b.savedAt.localeCompare(a.savedAt));

/** Where a draft is stored while its page is open, so reopening it restores every value (the page reads this key as it opens). */
export const storageKeyOfDraft = (d: Pick<TicketDraftRecord, 'customerId' | 'issueId'>): string => draftKey(d.customerId, d.issueId);

export const CREATE_TICKET_PATH = '/trouble-ticketing-complaints/create-ticket';
/** A ticket's detail page; the ticket is named by `?id=`. */
export const TICKET_DETAIL_PATH = '/trouble-ticketing-complaints/ticket-detail-screen-public-notes-bell-icon-notifications';
