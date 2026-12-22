// System checks the customer's own records can answer. A check is matched by its source text (like customerAccountChecks.ts); a check nobody has mapped, or one the records cannot
// settle, has no answer here and stays a manual check - the absence of a record is only reported where the records would hold it.

import type { DiagnosticFixtureRow } from './troubleshootingTypes';

type Row = Record<string, unknown>;

/** What the checks read: the customer's orders and transfer-of-ownership cases (as Customer 360 loads them) and the line the agent chose. */
export interface CheckRecords {
  orders: Row[];
  tonCases: Row[];
  msisdn?: string;
}

/** The order type the app writes for a change of plan (e.g. the Pre2Post conversion). */
export const PLAN_CHANGE_ORDER_TYPE = 'Plan Change';
/** A TON case that has finished; any other status is still open. */
const TON_DONE = 'completed';

const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const digits = (v: unknown) => String(v ?? '').replace(/\D/g, '');

/** Plan Change orders for the customer; with a line chosen, those on that line (an order with no line of its own belongs to the customer, so it stays). */
function planChangeOrders(r: CheckRecords): Row[] {
  const line = digits(r.msisdn).slice(-8);
  return r.orders
    .filter((o) => o.orderType === PLAN_CHANGE_ORDER_TYPE)
    .filter((o) => !line || !o.msisdn || digits(o.msisdn).slice(-8) === line)
    .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
}

const describeOrder = (o: Row) => `${String(o.orderId)} (${String(o.status ?? 'status unknown')}${o.createdAt ? `, ${String(o.createdAt).slice(0, 10)}` : ''})`;

const MANUAL: undefined = undefined;

const CHECKS: [string, (r: CheckRecords) => DiagnosticFixtureRow | undefined][] = [
  [
    'Verify any modification on the plan customer has requested previously.',
    (r) => {
      const found = planChangeOrders(r);
      return found.length
        ? { status: 'Pass', result: `${found.length} plan-change order${found.length > 1 ? 's' : ''} found: latest ${describeOrder(found[0])}` }
        : { status: 'Pass', result: 'No plan-change order on file' };
    },
  ],
  [
    // Disconnection requests are not recorded as orders anywhere, so an empty search cannot rule one out: only a plan change can be reported.
    'Check for any plan change or disconnection request/order made or not.',
    (r) => {
      const found = planChangeOrders(r);
      return found.length ? { status: 'Pass', result: `Plan-change order found: ${describeOrder(found[0])}. Disconnection requests are not on file: verify manually` } : MANUAL;
    },
  ],
  [
    'Check if there is any TON request.',
    (r) => {
      const open = r.tonCases.filter((t) => String(t.status ?? '').toLowerCase() !== TON_DONE);
      if (open.length) return { status: 'Fail', result: `Open TON request: ${open.map((t) => `${String(t.id)} (${String(t.status)})`).join(', ')}` };
      return r.tonCases.length
        ? { status: 'Pass', result: `No open TON request; ${r.tonCases.length} completed (${r.tonCases.map((t) => String(t.id)).join(', ')})` }
        : { status: 'Pass', result: 'No TON request on file' };
    },
  ],
  [
    // Whether an order matches what the customer asked for cannot be judged from the order alone; with no order there is nothing to judge.
    'Check if the requested modification was raised correctly.',
    (r) => (planChangeOrders(r).length ? MANUAL : { status: 'Not Applicable', result: 'No plan-change order to check' }),
  ],
];

/** The answer the customer's records give for a system check, or undefined when they cannot answer it (the agent verifies it manually). */
export function recordCheckResult(checkText: string, records: CheckRecords): DiagnosticFixtureRow | undefined {
  const t = norm(checkText);
  return CHECKS.find(([k]) => norm(k) === t)?.[1](records);
}

/** Check texts a record check is written for, for the test that each one is still a check in the guide catalogue. */
export const recordCheckTexts = (): string[] => CHECKS.map(([k]) => k);
