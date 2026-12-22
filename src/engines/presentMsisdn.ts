import { mobileMatches } from './qnomyQueueEngine';
import { isActiveService, listCustomerServices, type ServiceSources } from './customerServicesEngine';
import type { CustomerRecord } from './customer360Engine';

// The number the customer is "present" on: the one an agent should recognise among the customer's other active lines.
//  - Retail Sales: the mobile number recorded on the Qnomy queue ticket in hand (the kiosk-entered number the store retains for the interaction).
//  - Customer Care: the calling number of the customer's call in progress, from the CTI feed (cti-calls).
// A Qnomy number, when the agent holds one, comes first; no ticket in hand and no call in progress means there is no present number.
// Nothing is inferred from the customer's own record (their primary phone is not "present" just because it is on file).

export interface CtiCallRecord {
  ctiCallId: string;
  customerId: string | null;
  callerMsisdn: string;
  receivedAt: string;
  callStatus: string;
}

export type PresentSource = 'qnomy' | 'call';
export interface PresentMsisdn {
  msisdn: string;
  source: PresentSource;
  /** The Qnomy ticket number or the CTI call reference the number came from. */
  reference?: string;
}

export const CALL_IN_PROGRESS = 'In Progress';

export function presentMsisdn(input: {
  kioskMobileNumber: string | null | undefined;
  assignedQTicketId: string | null | undefined;
  /** Only a role that takes calls passes its call feed; a role without it passes nothing. */
  calls?: readonly CtiCallRecord[];
  customerId: string | null | undefined;
}): PresentMsisdn | undefined {
  if (input.kioskMobileNumber) {
    return { msisdn: input.kioskMobileNumber, source: 'qnomy', reference: input.assignedQTicketId ?? undefined };
  }
  if (!input.customerId) return undefined;
  const current = (input.calls ?? [])
    .filter((c) => c.customerId === input.customerId && c.callStatus === CALL_IN_PROGRESS && c.callerMsisdn)
    .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))[0];
  return current ? { msisdn: current.callerMsisdn, source: 'call', reference: current.ctiCallId } : undefined;
}

/** Whether one of the customer's lines is the present number (digit match, as the Qnomy ticket and the line may be written differently). */
export const isPresentLine = (identifier: string | null | undefined, present: PresentMsisdn | undefined): boolean =>
  !!present && mobileMatches(present.msisdn, identifier);

/** The Channel an interaction started from: the counter (a Qnomy ticket) or a call. `setBy` is how the form names what set it. */
export const CHANNEL_OF_SOURCE: Record<PresentSource, { channel: string; setBy: string }> = {
  qnomy: { channel: 'Store', setBy: 'the Qnomy ticket' },
  call: { channel: 'Call Center', setBy: 'the incoming call' },
};

/** How the present number is described to the agent: a customer on the phone (Customer Care) or at the counter (Retail Sales, from the Qnomy ticket). */
export const PRESENT_LABEL: Record<PresentSource, string> = { call: 'Calling now', qnomy: 'At counter' };

/** The line's status as shown in the list: "Active", or "Active · Calling now" / "Active · At counter" for the present number. */
export const lineStatusLabel = (status: string | null | undefined, presentSource?: PresentSource): string =>
  `${status ?? 'Active'}${presentSource ? ` · ${PRESENT_LABEL[presentSource]}` : ''}`;

/**
 * Whether the customer's own number is one of their active mobile lines. Only such a customer can stand at the counter on a number the Selected MSISDN
 * list will show, so the walk-in kiosk issues tickets for these customers only: one with no active Vodafone mobile line, or whose number is not on
 * their account, is not handed to an agent.
 */
export const ownNumberIsActiveMobileLine = (customer: CustomerRecord, sources: ServiceSources): boolean =>
  !!customer.phone && listCustomerServices(customer, sources).some((s) => s.tab === 'mobile' && isActiveService(s) && mobileMatches(customer.phone, s.identifier));

// ---- Verifying the present number against the customer's account ---------------------------------------------------------------------------------
//
// Is the number the customer is on (the Qnomy ticket's, or the incoming call's) a registered Vodafone number under THIS customer's account?
//   'on-account'     one of the customer's live mobile lines and Active: verified.
//   'not-active'     one of the customer's lines, but not Active (Suspended): registered, but the agent should know.
//   'other-account'  a Vodafone number registered to someone else (another customer's number or line): not this customer's.
//   'not-registered' matches no Vodafone number on file (another operator, or a typo at the kiosk).
// Nothing is guessed: a number is only 'on-account' when one of the customer's own lines carries it.

export type NumberMatch = 'on-account' | 'not-active' | 'other-account' | 'not-registered';

export function verifyPresentNumber(
  present: PresentMsisdn | undefined,
  /** The customer's own mobile lines (every live status, as Customer 360 lists them). */
  customerLines: readonly { identifier: string; status?: string }[],
  /** Every Vodafone number registered to anyone else: other customers' numbers and the lines on other accounts. */
  otherNumbers: readonly (string | null | undefined)[],
): NumberMatch | undefined {
  if (!present) return undefined;
  const own = customerLines.find((l) => mobileMatches(present.msisdn, l.identifier));
  if (own) return !own.status || /^active/i.test(own.status) ? 'on-account' : 'not-active';
  return otherNumbers.some((n) => mobileMatches(present.msisdn, n)) ? 'other-account' : 'not-registered';
}

/** What the agent reads, said for where the number came from ("the Qnomy ticket" / "the incoming call"). */
export function numberMatchMessage(match: NumberMatch, present: PresentMsisdn): { tone: 'success' | 'warn'; text: string } {
  const from = present.source === 'qnomy' ? 'the Qnomy ticket' : 'the incoming call';
  switch (match) {
    case 'on-account':
      return { tone: 'success', text: `Verified: ${present.msisdn} (from ${from}) is a registered Vodafone number on this customer's account.` };
    case 'not-active':
      return { tone: 'warn', text: `${present.msisdn} (from ${from}) is on this customer's account, but the line is not Active.` };
    case 'other-account':
      return { tone: 'warn', text: `Not verified: ${present.msisdn} (from ${from}) is a Vodafone number, but it is registered to a different customer, not this account.` };
    default:
      return { tone: 'warn', text: `Not verified: ${present.msisdn} (from ${from}) is not a registered Vodafone number on file.` };
  }
}
