import { connectionTypeOfOrder } from './connectionEligibility';
import { canPerformFeature } from './personaEngine';
import { homeBundleOf, type HomePlay } from '../components/patterns/homePlanModel';
import { ORDER_IN_PROGRESS_STATUSES } from './kidInUse';
import { badgeVariantFor, type StatusBadgeVariant } from '../lib/statusTone';

// A home (Fibre / Fixed Line / FWA) connection the customer has asked for and that is not installed yet: the order, and the installation appointment that goes with it. Customer 360 lists these
// as the customer's connection requests, and the agent may reschedule the installation until the engineer has been.

export interface RequestOrder {
  orderId: string;
  orderType?: string;
  status?: string;
  customerId?: string;
  kid?: string;
  createdAt?: string;
  [key: string]: unknown;
}

export interface RequestAppointment {
  appointmentId: string;
  orderId?: string;
  status?: string;
  appointmentDate?: string;
  timeSlot?: string;
  cluster?: string;
  [key: string]: unknown;
}

export interface ConnectionRequest {
  order: RequestOrder;
  /** The installation appointment still ahead (not completed or cancelled), when one is booked. */
  appointment?: RequestAppointment;
}

/** An appointment the engineer has not completed and nobody cancelled: the only kind that can be moved. */
export const isOpenAppointment = (a: Pick<RequestAppointment, 'status'>): boolean => !/(complete|cancel)/i.test(String(a.status ?? ''));

/** Whether an order type is a home connection (Fibre, Fixed Line, FWA / 5G Home) - the one definition the eligibility gate uses for a fixed line. */
export const isHomeConnectionOrder = (orderType: string | undefined): boolean => connectionTypeOfOrder(orderType) === 'FIXED_FWA';

/**
 * The customer's home connection requests: a home order that is still on its way (submitted, awaiting information, open or in progress), or that has an installation appointment still ahead.
 * Newest first. A completed order with nothing left to install is not a request.
 */
export function connectionRequestsOf(orders: readonly RequestOrder[], appointments: readonly RequestAppointment[]): ConnectionRequest[] {
  return orders
    .filter((o) => isHomeConnectionOrder(o.orderType))
    .map((order) => ({ order, appointment: appointments.filter((a) => a.orderId === order.orderId && isOpenAppointment(a)).sort((a, b) => String(a.appointmentDate).localeCompare(String(b.appointmentDate)))[0] }))
    .filter((r) => ORDER_IN_PROGRESS_STATUSES.has(String(r.order.status)) || r.appointment)
    .sort((a, b) => String(b.order.createdAt ?? '').localeCompare(String(a.order.createdAt ?? '')));
}

// ---- In-flight home orders: what the agent may still do ---------------------------------------------------------------------------------------------------------------------------
// Reschedule the installation, cancel the order, or change the plan between Dual Play and Triple Play. What is left to do depends on how far the order has got and on who is asking.

export type ProvisioningStage = 'Not Started' | 'In Progress' | 'Completed' | 'Failed';

const todayIso = (now: Date = new Date()): string => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

/**
 * How far network provisioning has got. The order may say so itself (`provisioningStatus`); otherwise it is read from what the order shows: an order that is In Progress, or whose installation day has come, is being
 * provisioned (the engineer is on the way, the line is being built); one with nothing left to install is done. Until then it has not started. (The network is not wired to the app: this is the stand-in.)
 */
export function provisioningStageOf(request: ConnectionRequest, today: string = todayIso()): ProvisioningStage {
  const stated = String(request.order.provisioningStatus ?? '');
  if (stated === 'Completed' || stated === 'In Progress' || stated === 'Not Started' || stated === 'Failed') return stated;
  if (request.order.status === 'Failed') return 'Failed';
  if (request.order.status === 'Complete' && !request.appointment) return 'Completed';
  if (request.order.status === 'In Progress') return 'In Progress';
  if (request.appointment?.appointmentDate && String(request.appointment.appointmentDate) <= today) return 'In Progress';
  return 'Not Started';
}

/**
 * What the agent sees of the order's activation, in the card's own words and tone: not started (neutral), in progress (info), activated (success) or failed (danger, with the reason the order states - never one made up).
 * The order status (submitted, approved, rejected, cancelled ...) is shown beside it; this is the network / installation side of the same order.
 */
export interface ActivationStatus {
  stage: ProvisioningStage;
  label: string;
  variant: 'filled-neutral' | 'info' | 'success' | 'danger';
  /** Why it failed, from the order (`failureReason`); undefined when the order does not say. */
  reason?: string;
}
const ACTIVATION: Record<ProvisioningStage, Pick<ActivationStatus, 'label' | 'variant'>> = {
  'Not Started': { label: 'Not Started', variant: 'filled-neutral' },
  'In Progress': { label: 'In Progress', variant: 'info' },
  Completed: { label: 'Activated', variant: 'success' },
  Failed: { label: 'Failed', variant: 'danger' },
};
export function activationStatusOf(request: ConnectionRequest, today?: string): ActivationStatus {
  const stage = provisioningStageOf(request, today);
  const reason = stage === 'Failed' && typeof request.order.failureReason === 'string' && request.order.failureReason ? request.order.failureReason : undefined;
  return { stage, ...ACTIVATION[stage], reason };
}

/** Whether the order is still waiting to be approved (or returned for more information): until then nothing is being activated. */
export const isAwaitingApproval = (order: RequestOrder): boolean =>
  ['Draft', 'Submitted for Approval', 'Missing Information'].includes(String(order.status ?? '')) || String(order.approvalStatus ?? '') === 'Pending';

/**
 * The ONE status a connection request shows. Until the order is approved it is the order's own stage (Submitted for Approval, Missing Information ...); once it is approved the activation begins and it is the activation
 * stage (Activation: Not Started / In Progress / Activated / Failed). `reason` is why an activation failed, when the order says.
 */
export interface RequestStatus {
  phase: 'Order' | 'Activation';
  label: string;
  variant: StatusBadgeVariant;
  reason?: string;
}
export function requestStatusOf(request: ConnectionRequest, today?: string): RequestStatus {
  if (isAwaitingApproval(request.order)) return { phase: 'Order', label: String(request.order.status ?? 'Pending'), variant: badgeVariantFor(request.order.status) };
  const a = activationStatusOf(request, today);
  return { phase: 'Activation', label: `Activation: ${a.label}`, variant: a.variant, reason: a.reason };
}

/**
 * Home orders that have reached an end: installed (Complete), rejected, cancelled or failed - newest first. They are not requests (nothing is left to do on them), but the agent still sees how each one ended, and why when the
 * order says (a rejection or return comment, the cancellation reason, the failure reason).
 */
export interface HomeOrderOutcome {
  order: RequestOrder;
  outcome: 'Completed' | 'Rejected' | 'Cancelled' | 'Failed';
  reason?: string;
}
export function homeOrderOutcomesOf(orders: readonly RequestOrder[], appointments: readonly RequestAppointment[]): HomeOrderOutcome[] {
  const live = new Set(connectionRequestsOf(orders, appointments).map((r) => r.order.orderId));
  const text = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
  return orders
    .filter((o) => isHomeConnectionOrder(o.orderType) && !live.has(o.orderId))
    .flatMap((order): HomeOrderOutcome[] => {
      const status = String(order.status ?? '');
      if (/^cancel/i.test(status)) return [{ order, outcome: 'Cancelled', reason: text(order.cancelReason) }];
      if (/^reject/i.test(status)) return [{ order, outcome: 'Rejected', reason: text(order.rejectComment) ?? text(order.returnComment) }];
      if (/^fail/i.test(status)) return [{ order, outcome: 'Failed', reason: text(order.failureReason) }];
      if (/^complete/i.test(status)) return [{ order, outcome: 'Completed' }];
      return [];
    })
    .sort((a, b) => String(b.order.createdAt ?? '').localeCompare(String(a.order.createdAt ?? '')));
}

/** The installation is done: an order can no longer be cancelled or changed. */
export const isInstalled = (request: ConnectionRequest, today?: string): boolean => provisioningStageOf(request, today) === 'Completed';

/**
 * A Fibre home order, by what the order itself says: its type names Fibre (New Home Connection - Fibre) or its service type is Fiber (a Fixed Line Activation records it). A 5G Home (FWA) order is not one, and one that says
 * neither is not assumed to be (unknown stays unknown).
 */
export const isFibreOrder = (order: RequestOrder): boolean => isHomeConnectionOrder(order.orderType) && (/\bfibre\b/i.test(String(order.orderType)) || String(order.serviceType ?? '').toLowerCase() === 'fiber');

/** A 5G Home order, by what it says (its type names FWA or its service type is an FWA one). Fibre is the other home order. */
export const isFwaOrder = (order: RequestOrder): boolean =>
  isHomeConnectionOrder(order.orderType) && !isFibreOrder(order) && (/\bfwa\b/i.test(String(order.orderType)) || String(order.serviceType ?? '').toUpperCase().startsWith('FWA'));

export type FwaType = 'Indoor' | 'Outdoor';

/** The FWA type an order is: its type, service type or recorded FWA type says Indoor or Outdoor; undefined when it says neither (never assumed). */
export function fwaTypeOf(order: RequestOrder): FwaType | undefined {
  if (!isFwaOrder(order)) return undefined;
  const said = `${order.fwaType ?? ''} ${order.serviceType ?? ''} ${order.orderType ?? ''}`;
  // An amended order's recorded type wins over the words of its original order type.
  const recorded = String(order.fwaType ?? '').toLowerCase();
  if (recorded === 'indoor' || recorded === 'outdoor') return recorded === 'indoor' ? 'Indoor' : 'Outdoor';
  const outdoor = /outdoor/i.test(said);
  const indoor = /indoor/i.test(said);
  return outdoor && !indoor ? 'Outdoor' : indoor && !outdoor ? 'Indoor' : undefined;
}

/** The other FWA type: what an FWA order may be amended to. */
export const otherFwaType = (t: FwaType): FwaType => (t === 'Indoor' ? 'Outdoor' : 'Indoor');

/** The authorised Fulfilment roles - the ones that run installations (the booking grant at Edit or above) - may amend an FWA order's type, overriding the service recommendation. */
export const canOverrideFwaType = (personaId: string): boolean => canPerformFeature(personaId, 'fwa.appointment-booking', 'Edit');

export interface HomeOrderActions {
  stage: ProvisioningStage;
  /** Move the installation appointment (or book it when none is): until the engineer has been. */
  reschedule: boolean;
  /** Cancel the order: at any point before the installation is completed. */
  cancel: boolean;
  /** Change the plan between Dual Play and Triple Play: only while network provisioning has not started. */
  modifyPlan: boolean;
  /** Move a Fibre order to another KID (and so another installation address): also only while network provisioning has not started. */
  changeKid: boolean;
  /** Add or remove add-ons on a Fibre or 5G Home order: only while network provisioning has not started. */
  modifyAddons: boolean;
  /** An FWA order moved to the other type (Outdoor to Indoor, Indoor to Outdoor): the same limit, and only for the authorised Fulfilment roles. */
  changeFwaType: boolean;
  /** The FWA type change for a role that may work Home orders but may not override the service recommendation (Retail Sales): offered only where the order's location can take the other type (see canAmendFwaTypeHere). */
  changeFwaTypeValidated: boolean;
}

/** Who sells and looks after home connections: the roles that may start one (Fixed Line or 5G Home wizard) - they may reschedule, cancel and change the plan. */
const mayWorkHomeOrders = (personaId: string): boolean => canPerformFeature(personaId, 'fixedline.new-fixed-line-wizard', 'Create') || canPerformFeature(personaId, 'fwa.new-fwa-wizard', 'Create');
/** The roles that run installations (booking grant): they may reschedule, and (Edit and above) cancel. */
const mayRunInstallations = (personaId: string, level: 'Create' | 'Edit'): boolean => canPerformFeature(personaId, 'fwa.appointment-booking', level);

export function homeOrderActionsFor(request: ConnectionRequest, personaId: string, today?: string): HomeOrderActions {
  const stage = provisioningStageOf(request, today);
  const inFlight = isHomeConnectionOrder(request.order.orderType) && request.order.status !== 'Cancelled' && request.order.status !== 'Rejected' && stage !== 'Completed';
  return {
    stage,
    reschedule: inFlight && (mayWorkHomeOrders(personaId) || mayRunInstallations(personaId, 'Create')),
    cancel: inFlight && (mayWorkHomeOrders(personaId) || mayRunInstallations(personaId, 'Edit')),
    modifyPlan: inFlight && stage === 'Not Started' && mayWorkHomeOrders(personaId),
    changeKid: inFlight && stage === 'Not Started' && mayWorkHomeOrders(personaId) && isFibreOrder(request.order),
    modifyAddons: inFlight && stage === 'Not Started' && mayWorkHomeOrders(personaId) && (isFibreOrder(request.order) || isFwaOrder(request.order)),
    changeFwaType: inFlight && stage === 'Not Started' && canOverrideFwaType(personaId) && fwaTypeOf(request.order) !== undefined,
    changeFwaTypeValidated: inFlight && stage === 'Not Started' && !canOverrideFwaType(personaId) && mayWorkHomeOrders(personaId) && fwaTypeOf(request.order) !== undefined,
  };
}

interface PlanLike {
  productId: string;
  name: string;
  type: string;
  mrcQAR?: number;
  iptvIncluded?: boolean;
  /** A 5G Home plan's kind: indoor or outdoor. */
  fwaType?: string;
}

/** The home plan an order is on: its first product. */
export const orderPlanId = (order: RequestOrder): string | undefined => (typeof order.productId === 'string' ? order.productId : Array.isArray(order.productIds) ? String(order.productIds[0] ?? '') || undefined : undefined);

/** Dual Play or Triple Play (the plan carries IPTV), for a fibre or a 5G Home plan. */
export const playOfPlan = (plan: PlanLike | undefined): HomePlay | undefined => homeBundleOf(plan);

/**
 * The plans an order may be changed to: another plan of the SAME category - Dual Play to a different Dual Play plan, Triple Play to a different Triple Play plan - of the same kind of plan (Fibre, or 5G Home of the same
 * FWA type), never the plan it is already on, cheapest first. Which of them the location can take is a separate check (`engines/inFlightHome.ts`); this is only the category rule.
 */
export function planChangeOptions(current: PlanLike | undefined, plans: readonly PlanLike[]): PlanLike[] {
  const play = playOfPlan(current);
  if (!current || !play) return [];
  return plans
    .filter((p) => p.type === current.type && p.productId !== current.productId && playOfPlan(p) === play && (p.fwaType ?? undefined) === (current.fwaType ?? undefined))
    .sort((a, b) => (a.mrcQAR ?? 0) - (b.mrcQAR ?? 0));
}

/**
 * What changing the plan writes on the order: the new plan and its rental in place of the old, the plan-bound add-ons and the IPTV choice dropped (they belong to the old plan; the customer chooses again for the new one),
 * and a history entry saying who changed it and from what. Nothing else on the order changes - its customer, address, billing and documents stand.
 */
export function planModificationPatch(order: RequestOrder, from: PlanLike, to: PlanLike, by: string | undefined, at: string = new Date().toISOString()): Record<string, unknown> {
  const history = Array.isArray(order.planModifications) ? (order.planModifications as unknown[]) : [];
  return {
    productId: to.productId,
    productIds: [to.productId],
    monthlyRecurringQAR: to.mrcQAR ?? 0,
    addonIds: [],
    iptv: undefined,
    planModifications: [...history, { fromProductId: from.productId, fromPlan: from.name, toProductId: to.productId, toPlan: to.name, rentalDeltaQAR: (to.mrcQAR ?? 0) - (from.mrcQAR ?? 0), at, by }],
  };
}
