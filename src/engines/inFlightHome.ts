import { AVAILABILITY_STATUS, type AvailabilityStatusKey } from '../data/reference/serviceAvailabilityData';
import { buildingAt, unitOfKid } from '../modules/fixed-line-fibre/fixedActivation/installationAddress';
import { fibrePlansAt, type PlanEligibility } from './kidChange';
import { homeBundleOf, type HomePlay } from '../components/patterns/homePlanModel';
import { isFibreOrder, otherFwaType, playOfPlan, type FwaType, type RequestOrder } from './connectionRequests';

// What the agent may change on an in-flight Fibre or 5G Home (FWA) order from DXP, apart from the installation itself: the plan (within its category), the add-ons, and - for an FWA order - the FWA type (Outdoor to Indoor).
// Plans are checked against the order's location again before they are offered: its KID for Fibre, its ZSB (zone, street, building) for FWA.

interface PlanLike {
  productId: string;
  name: string;
  type: string;
  mrcQAR?: number;
  iptvIncluded?: boolean;
  fwaType?: string;
}

export interface OrderLocation {
  /** What the plans are checked against: the KID (Fibre) or the ZSB (FWA). */
  basis: 'KID' | 'ZSB';
  /** The service the location can take, from the RFS data; undefined when the order's KID / address is not in it (never assumed). */
  status?: AvailabilityStatusKey;
  buildingName?: string;
}

type AddressLike = { zone?: string; streetNo?: string; buildingNo?: string };
const addressOf = (order: RequestOrder): AddressLike | undefined => (order.installationAddress ?? order.address) as AddressLike | undefined;

/** Where the order's service is going and what that location can take: by its KID for a Fibre order, by its ZSB for an FWA one. */
export function orderLocationOf(order: RequestOrder): OrderLocation {
  if (isFibreOrder(order)) {
    const found = unitOfKid(typeof order.kid === 'string' ? order.kid : undefined);
    const building = found?.building ?? buildingAt(addressOf(order));
    return { basis: 'KID', status: building?.status, buildingName: building?.name };
  }
  const building = buildingAt(addressOf(order));
  return { basis: 'ZSB', status: building?.status, buildingName: building?.name };
}

/** Whether the order's location can take FWA of the given type, from the RFS data: Indoor where it offers FWA Indoor (or both), Outdoor where it offers FWA Outdoor (or both). A location the data does not know can take neither (never assumed). */
export function canAmendFwaTypeHere(order: RequestOrder, target: FwaType): boolean {
  const status = orderLocationOf(order).status;
  return status === 'FWA_BOTH' || status === (target === 'Indoor' ? 'FWA_INDOOR' : 'FWA_OUTDOOR');
}

/** FWA plans a location can take: Indoor plans where it offers FWA Indoor (or both), Outdoor plans where it offers FWA Outdoor (or both). */
export function fwaPlansAt(plans: readonly PlanLike[], status: AvailabilityStatusKey): { eligible: PlanLike[]; ineligible: PlanEligibility[] } {
  const takes = (p: PlanLike) => (p.fwaType === 'indoor' ? status === 'FWA_INDOOR' || status === 'FWA_BOTH' : p.fwaType === 'outdoor' ? status === 'FWA_OUTDOOR' || status === 'FWA_BOTH' : false);
  const judged = plans.filter((p) => p.type === 'FWA 5G Home Plan').map((p): PlanEligibility => (takes(p) ? { plan: p, eligible: true } : { plan: p, eligible: false, reason: AVAILABILITY_STATUS[status] ? `This location is ${AVAILABILITY_STATUS[status].label}.` : 'Not available at this location.' }));
  return { eligible: judged.filter((j) => j.eligible).map((j) => j.plan).sort((a, b) => (a.mrcQAR ?? 0) - (b.mrcQAR ?? 0)), ineligible: judged.filter((j) => !j.eligible) };
}

export interface OrderPlanEligibility {
  basis: 'KID' | 'ZSB';
  /** The location is known to the RFS data: the check could be made. */
  known: boolean;
  eligible: PlanLike[];
  ineligible: PlanEligibility[];
}

/** Every plan of the order's kind, judged again for the order's location. A location the RFS data does not know judges nothing (no plan is offered): unknown stays unknown. */
export function eligiblePlansForOrder(order: RequestOrder, plans: readonly PlanLike[]): OrderPlanEligibility {
  const location = orderLocationOf(order);
  if (!location.status) return { basis: location.basis, known: false, eligible: [], ineligible: [] };
  const judged = isFibreOrder(order) ? fibrePlansAt(plans, location.status) : fwaPlansAt(plans, location.status);
  return { basis: location.basis, known: true, ...judged };
}

/**
 * The plans an order may be CHANGED to: of its kind (Fibre, or 5G Home of the same FWA type), in the play asked for - its own category by default, or the other one (Dual Play to Triple Play and back) - that the location can take,
 * and not the plan it is on.
 */
export function changeablePlansForOrder(order: RequestOrder, current: PlanLike | undefined, plans: readonly PlanLike[], targetPlay?: HomePlay): OrderPlanEligibility {
  const all = eligiblePlansForOrder(order, plans);
  const play = targetPlay ?? playOfPlan(current);
  const wanted = (p: PlanLike) => Boolean(current) && p.productId !== current!.productId && p.type === current!.type && playOfPlan(p) === play && (p.fwaType ?? undefined) === (current!.fwaType ?? undefined);
  return { ...all, eligible: all.eligible.filter(wanted), ineligible: all.ineligible.filter((i) => wanted(i.plan)) };
}

// ---- Add-ons -------------------------------------------------------------------------------------------------------------------------------------------------------------------

export interface AddonRecord {
  addonDiscountId: string;
  name: string;
  /** The monthly charge. */
  price?: number;
}

export interface AddonSelectionState {
  addonIds: string[];
  addonBilling?: Record<string, unknown>;
  addonTerms?: Record<string, unknown>;
  iptv?: unknown;
  extenders?: unknown;
}

const monthlyOf = (ids: readonly string[], catalogue: readonly AddonRecord[]): number => ids.reduce((sum, id) => sum + (catalogue.find((a) => a.addonDiscountId === id)?.price ?? 0), 0);

/**
 * What changing the add-ons writes on the order: the new add-on selection (with its billing, terms, IPTV and extender choices), the monthly rental moved by what was added and taken off, and a history entry that names both.
 * Nothing else changes: the plan, KID, address, customer and documents stand.
 */
export function addonModificationPatch(order: RequestOrder, next: AddonSelectionState, catalogue: readonly AddonRecord[], by: string | undefined, at: string = new Date().toISOString()): Record<string, unknown> {
  const before = Array.isArray(order.addonIds) ? (order.addonIds as string[]) : [];
  const added = next.addonIds.filter((id) => !before.includes(id));
  const removed = before.filter((id) => !next.addonIds.includes(id));
  const name = (id: string) => catalogue.find((a) => a.addonDiscountId === id)?.name ?? id;
  const monthly = typeof order.monthlyRecurringQAR === 'number' ? order.monthlyRecurringQAR : undefined;
  const history = Array.isArray(order.addonModifications) ? (order.addonModifications as unknown[]) : [];
  return {
    addonIds: next.addonIds,
    addonBilling: next.addonBilling,
    addonTerms: next.addonTerms,
    iptv: next.iptv,
    extenders: next.extenders,
    ...(monthly !== undefined ? { monthlyRecurringQAR: Math.max(0, monthly + monthlyOf(added, catalogue) - monthlyOf(removed, catalogue)) } : {}),
    addonModifications: [...history, { added: added.map(name), removed: removed.map(name), monthlyDeltaQAR: monthlyOf(added, catalogue) - monthlyOf(removed, catalogue), at, by }],
  };
}

/** Whether the selection differs from what the order has. */
export const addonsChanged = (order: RequestOrder, nextIds: readonly string[]): boolean => {
  const before = Array.isArray(order.addonIds) ? (order.addonIds as string[]) : [];
  return before.length !== nextIds.length || before.some((id) => !nextIds.includes(id));
};

// ---- FWA Indoor <-> Outdoor ---------------------------------------------------------------------------------------------------------------------------------------------

/**
 * The plans an FWA order may move to when its type changes: the 5G Home plans of the new type, those of the plan's own category (Dual / Triple Play) first, then cheapest. No location check: the authorised agent's
 * override stands in for the ZSB validation.
 */
export function fwaTypePlanOptions(current: PlanLike | undefined, plans: readonly PlanLike[], target: FwaType): PlanLike[] {
  const play = homeBundleOf(current);
  return plans
    .filter((p) => p.type === 'FWA 5G Home Plan' && p.fwaType === target.toLowerCase())
    .sort((a, b) => Number(homeBundleOf(b) === play) - Number(homeBundleOf(a) === play) || (a.mrcQAR ?? 0) - (b.mrcQAR ?? 0));
}

/**
 * What switching an FWA order to the other type writes: the FWA type and service type, the new plan and rental (the old plan's add-ons are cleared), and a history entry that says ZSB validation was not run - the
 * authorised agent overrode the service recommendation. The location, customer and documents stand.
 */
export function fwaTypeChangePatch(order: RequestOrder, from: PlanLike | undefined, to: PlanLike, target: FwaType, by: string | undefined, at: string = new Date().toISOString(), validated: boolean = false): Record<string, unknown> {
  const history = Array.isArray(order.fwaTypeChanges) ? (order.fwaTypeChanges as unknown[]) : [];
  return {
    fwaType: target,
    serviceType: `FWA ${target}`,
    productId: to.productId,
    productIds: [to.productId],
    monthlyRecurringQAR: to.mrcQAR ?? 0,
    addonIds: [],
    iptv: undefined,
    fwaTypeChanges: [...history, { from: otherFwaType(target), to: target, fromPlan: from?.name, toPlan: to.name, zsbValidation: validated ? `Passed - the location can take FWA ${target}` : 'Not run - authorised override of the service recommendation', at, by }],
  };
}
