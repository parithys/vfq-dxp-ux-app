import { isHomeConnectionOrder } from './connectionRequests';
import { closeOpenOrderTasks } from './orderTasks';
import { cancelHeldPortIn, submitHeldPortInToNpas, type PortInRecord } from './portInEngine';

// What a decision on a held order does to the records behind it - the one place it is written, so the direct path, an approval and a rejection agree.
//   fulfilOrder   an order's lines come into being: the connection (installed asset) Customer 360 lists, the number and SIM it uses, a Multi-SIM line, the port request sent to NPAS.
//   releaseOrder  an order that will not complete lets go of what it held: Multi-SIM lines, the reserved SIM, the port request, the installation appointment.
// Both are safe to run twice (a connection already written for the order is not written again), and neither throws on a record that is not there: unknown stays unknown.

type Rec = Record<string, unknown>;

/** The reads and writes the outcome needs; the caller supplies them from the API layer (entityOps / the screen's own hooks). */
export interface OutcomeOps {
  list: (kind: string) => Promise<Rec[]>;
  update: (kind: string, idField: string, id: string, patch: Rec) => Promise<unknown>;
  create: (kind: string, record: Rec) => Promise<unknown>;
}

export interface OutcomeOrder {
  orderId: string;
  orderType?: string;
  [key: string]: unknown;
}

export interface FulfilResult {
  /** The status the order moves to on approval when it is not Complete (an MNP order goes on to NPAS). */
  nextStatus?: string;
  /** What was done, for the order's activity history. */
  notes: string[];
}

const str = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined);
let sequence = 0;
const newId = (prefix: string) => `${prefix}-${Date.now().toString().slice(-6)}${(sequence += 1)}`;
const today = (now: Date) => now.toISOString().slice(0, 10);

/** The order types that put a mobile or home line on the customer's account. */
const POSTPAID = 'New Postpaid Activation';
const PREPAID = 'New Prepaid Activation';
const FIXED = 'New Fixed Line Activation';
const isMnp = (t: string | undefined) => t === 'MNP Prepaid Port-In' || t === 'MNP Postpaid Port-In';

async function accountOf(order: OutcomeOrder, ops: OutcomeOps): Promise<string | undefined> {
  if (str(order.accountId)) return str(order.accountId);
  const profileId = str(order.billingProfileId);
  if (!profileId) return undefined;
  return str((await ops.list('billing-profiles')).find((b) => b.billingProfileId === profileId)?.accountId);
}

async function setNumber(ops: OutcomeOps, msisdn: string | undefined, status: string): Promise<void> {
  if (!msisdn) return;
  const known = (await ops.list('numbers')).some((n) => n.msisdn === msisdn);
  if (known) await ops.update('numbers', 'msisdn', msisdn, { status });
}

async function setSim(ops: OutcomeOps, serial: string | undefined, stockStatus: string): Promise<void> {
  if (!serial) return;
  const known = (await ops.list('sims')).some((s) => s.simSerial === serial);
  if (known) await ops.update('sims', 'simSerial', serial, { stockStatus, reservedForOrderId: undefined });
}

/** Writes the connection an order created, once: the installed asset Customer 360 lists under Products & Services. */
async function writeConnection(order: OutcomeOrder, ops: OutcomeOps, now: Date, line: { productId?: string; msisdn?: string; price?: number; simSerial?: string; simType?: string }, extra: Rec = {}): Promise<boolean> {
  const assets = await ops.list('installed-assets');
  if (assets.some((a) => a.orderNumber === order.orderId && (line.msisdn === undefined || a.msisdn === line.msisdn))) return false;
  const accountId = await accountOf(order, ops);
  if (!accountId) return false;
  const plan = (await ops.list('products')).find((p) => p.productId === line.productId);
  await ops.create('installed-assets', {
    installedAssetId: newId('IA'),
    accountId,
    ...(str(order.billingProfileId) ? { billingProfileId: order.billingProfileId, billingProfile: order.billingProfileId } : {}),
    productServiceName: str(plan?.name) ?? 'Service',
    serviceId: newId('SVC'),
    status: 'Active',
    effectiveFrom: today(now),
    effectiveTo: null,
    price: line.price ?? (typeof plan?.mrcQAR === 'number' ? plan.mrcQAR : 0),
    promotion: line.productId,
    orderDate: today(now),
    orderNumber: order.orderId,
    orderType: order.orderType,
    msisdn: line.msisdn,
    simSerial: line.simSerial,
    simType: line.simType,
    ...extra,
  });
  return true;
}

export async function fulfilOrder(order: OutcomeOrder, ops: OutcomeOps, now: Date = new Date()): Promise<FulfilResult> {
  const notes: string[] = [];
  const type = order.orderType;

  if (type === POSTPAID) {
    const msisdn = str(order.msisdn);
    const made = await writeConnection(order, ops, now, { productId: str(order.productId), msisdn, price: typeof order.monthlyRecurringQAR === 'number' ? order.monthlyRecurringQAR : undefined, simSerial: str(order.simSerial), simType: str(order.simType) }, { postpaidActivationDate: today(now) });
    if (made) notes.push(`Postpaid line ${msisdn ?? ''} activated on the customer's account.`);
    for (const id of Array.isArray(order.multiSimLineIds) ? (order.multiSimLineIds as string[]) : []) await ops.update('multi-sim-lines', 'id', id, { status: 'Active' });
    await setNumber(ops, msisdn, 'Assigned');
    await setSim(ops, str(order.simSerial), 'Issued');
    return { notes };
  }

  if (type === PREPAID) {
    const lines = Array.isArray(order.lines) ? (order.lines as Rec[]) : [];
    const accountId = await accountOf(order, ops);
    for (const l of lines) {
      const msisdn = str(l.msisdn);
      const made = await writeConnection(order, ops, now, { productId: str(l.productId), msisdn, price: typeof l.starterPackChargeQAR === 'number' ? l.starterPackChargeQAR : undefined, simSerial: str(l.simSerial), simType: l.prePaired ? 'Pre-Paired SIM' : str(l.simKind) ?? str(l.simType) }, { barringStatus: l.prePaired ? 'Removed' : 'None' });
      if (made) {
        const plan = (await ops.list('products')).find((p) => p.productId === l.productId);
        await ops.create('in-platform-balances', {
          balanceId: newId('INB'), accountId, customerId: order.customerId, msisdn, mainBalanceQAR: null, dataBalanceGB: typeof plan?.dataAllowanceGB === 'number' ? plan.dataAllowanceGB : null, voiceBalanceMinutes: null, smsBalanceCount: null, asOf: now.toISOString(),
        });
        notes.push(`Prepaid line ${msisdn ?? ''} activated.`);
      }
      await setNumber(ops, msisdn, 'Assigned');
      await setSim(ops, str(l.simSerial), 'Issued');
    }
    return { notes };
  }

  if (isMnp(type)) {
    const request = (await ops.list('mnp-portin-orders')).find((r) => r.orderId === order.orderId) as unknown as PortInRecord | undefined;
    const change = request ? submitHeldPortInToNpas(request, now) : undefined;
    if (request && change) {
      await ops.update('mnp-portin-orders', 'id', request.id, change.patch as Rec);
      notes.push(`Port request ${request.id} sent to NPAS (${change.patch.npasReference}).`);
      return { nextStatus: change.orderStatus, notes };
    }
    return { notes };
  }

  if (type === FIXED && order.activationMode === 'instant') {
    const made = await writeConnection(order, ops, now, { productId: str(order.productId), msisdn: str(order.msisdn), price: typeof order.monthlyRecurringQAR === 'number' ? order.monthlyRecurringQAR : undefined, simSerial: str(order.simSerial), simType: str(order.simType) }, str(order.kid) ? { kid: order.kid } : {});
    if (made) notes.push('Home service activated on the customer\'s account.');
    // An instant activation completes the order at once: the order tasks still open are closed with it.
    const closed = await closeOpenOrderTasks(ops, order.orderId, 'Order completed', undefined, now);
    if (closed) notes.push(`${closed} open order task${closed === 1 ? '' : 's'} closed.`);
  }
  return { notes };
}

export async function releaseOrder(order: OutcomeOrder, ops: OutcomeOps, reason: string, now: Date = new Date()): Promise<string[]> {
  const notes: string[] = [];
  const type = order.orderType;

  if (type === POSTPAID) {
    for (const id of Array.isArray(order.multiSimLineIds) ? (order.multiSimLineIds as string[]) : []) await ops.update('multi-sim-lines', 'id', id, { status: 'Rejected' });
    if (Array.isArray(order.multiSimLineIds) && order.multiSimLineIds.length) notes.push('Multi-SIM lines released.');
    return notes;
  }

  if (type === PREPAID) {
    for (const l of Array.isArray(order.lines) ? (order.lines as Rec[]) : []) {
      await setSim(ops, str(l.simSerial), 'Available');
      if (str(l.simSerial)) notes.push(`SIM ${l.simSerial} returned to stock.`);
    }
    return notes;
  }

  if (isMnp(type)) {
    const request = (await ops.list('mnp-portin-orders')).find((r) => r.orderId === order.orderId) as unknown as PortInRecord | undefined;
    const change = request ? cancelHeldPortIn(request, reason, now) : undefined;
    if (request && change) {
      await ops.update('mnp-portin-orders', 'id', request.id, change.patch as Rec);
      if (change.simRelease) await ops.update('sims', 'simSerial', change.simRelease.simSerial, { stockStatus: change.simRelease.restoreTo, reservedForOrderId: undefined });
      notes.push(`Port request ${request.id} cancelled${change.simRelease ? `; SIM ${change.simRelease.simSerial} returned to stock` : ''}.`);
    }
    return notes;
  }

  if (type === FIXED || isHomeConnectionOrder(type)) {
    const closed = await closeOpenOrderTasks(ops, order.orderId, `Order ended: ${reason}`, undefined, now);
    if (closed) notes.push(`${closed} open order task${closed === 1 ? '' : 's'} closed.`);
    for (const a of (await ops.list('appointments')).filter((x) => x.orderId === order.orderId && x.status !== 'cancelled')) {
      await ops.update('appointments', 'appointmentId', String(a.appointmentId), { status: 'cancelled' });
      notes.push(`Installation appointment ${a.appointmentId} cancelled.`);
    }
  }
  return notes;
}

/**
 * The agent cancels an in-flight order (before its installation is done): the order is Cancelled with the reason, what it held is let go (its installation appointment, Multi-SIM lines, reserved SIM), and nothing
 * is activated. The caller logs the activity and tells the agent.
 */
export async function cancelInFlightOrder(order: OutcomeOrder, ops: OutcomeOps, reason: string, by: string | undefined, now: Date = new Date()): Promise<string[]> {
  const released = await releaseOrder(order, ops, reason, now);
  await ops.update('orders', 'orderId', order.orderId, { status: 'Cancelled', approvalStatus: 'Cancelled', cancelReason: reason, cancelledAt: now.toISOString(), cancelledBy: by, assignedApproverId: null });
  return released;
}
