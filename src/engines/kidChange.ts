import { AVAILABILITY_STATUS, type AvailabilityBuilding, type AvailabilityStatusKey, type AvailabilityUnit } from '../data/reference/serviceAvailabilityData';
import type { HomeAddressValue } from '../modules/fixed-line-fibre/fixedActivation/installationAddress';
import { orderInProgressForKid, kidInUseOf } from './kidInUse';
import { planModificationPatch, type RequestOrder } from './connectionRequests';

// Changing the KID of an in-flight Fibre order from DXP: the agent searches the new address (Service Availability Search), picks a unit, the plans are checked again for that location, and the order is updated with the
// new KID, installation address and plan. Allowed only before network provisioning. Network, WFM and inventory systems are not wired to the app: what they would be told is recorded on the order.

interface PlanLike {
  productId: string;
  name: string;
  type: string;
  mrcQAR?: number;
  speedTierMbps?: number;
  iptvIncluded?: boolean;
}

/** A location that can be sold fibre: Ready For Service, unlimited or with limited capacity. */
export const isFibreLocation = (status: AvailabilityStatusKey): boolean => AVAILABILITY_STATUS[status]?.proceed === 'fibre';

/**
 * The fastest plan a location with LIMITED capacity (RFS Limited) can take. The feasibility response does not say which plans a limited building supports, so this is the prototype's stand-in: plans up to this speed
 * are eligible there, faster ones are not. An unlimited location takes every fibre plan.
 */
export const LIMITED_CAPACITY_MAX_MBPS = 500;

export interface PlanEligibility {
  plan: PlanLike;
  eligible: boolean;
  /** Why it is not (shown to the agent). */
  reason?: string;
}

/** Whether a plan can be sold at the location: a Fibre plan at a Fibre location, within the location's capacity. Unknown stays unknown: a plan with no speed on record is not judged by speed. */
export function planEligibilityAt(plan: PlanLike, status: AvailabilityStatusKey): PlanEligibility {
  if (plan.type !== 'Fixed Line Plan') return { plan, eligible: false, reason: 'Not a Fibre plan.' };
  if (!isFibreLocation(status)) return { plan, eligible: false, reason: 'Fibre is not available at this location.' };
  if (status === 'RFS_LIMITED' && typeof plan.speedTierMbps === 'number' && plan.speedTierMbps > LIMITED_CAPACITY_MAX_MBPS) {
    return { plan, eligible: false, reason: `Limited capacity here: plans up to ${LIMITED_CAPACITY_MAX_MBPS} Mbps only.` };
  }
  return { plan, eligible: true };
}

/** Every Fibre plan, judged for the location: the eligible ones (cheapest first) and the ones that are not, each with its reason. */
export function fibrePlansAt(plans: readonly PlanLike[], status: AvailabilityStatusKey): { eligible: PlanLike[]; ineligible: PlanEligibility[] } {
  const judged = plans.filter((p) => p.type === 'Fixed Line Plan').map((p) => planEligibilityAt(p, status));
  return { eligible: judged.filter((j) => j.eligible).map((j) => j.plan).sort((a, b) => (a.mrcQAR ?? 0) - (b.mrcQAR ?? 0)), ineligible: judged.filter((j) => !j.eligible) };
}

/** Why this unit cannot be the new KID, or undefined when it can: it is the order's own KID, it already carries a service, or another order is in progress on it. */
export function kidChangeBlocker(unit: AvailabilityUnit, order: RequestOrder, orders: readonly { orderId: string; kid?: string; status?: string; existingConnection?: { kid?: string; state?: string } }[]): string | undefined {
  if (unit.kid === order.kid) return 'This is the order\'s current KID.';
  const held = orderInProgressForKid(orders, unit.kid, order.orderId);
  if (held) return `Order ${held.orderId} is already in progress for this KID.`;
  const existing = kidInUseOf(unit, orders);
  if (existing) return `This KID already carries a ${existing.status} service (${existing.fln}).`;
  return undefined;
}

/** What the inventory holds against a KID and is let go when an order moves off it (the order keeps its fixed line number and billing record). */
export const KID_RESOURCES_RELEASED = ['KID', 'PON port', 'Fibre ONT / CPE'] as const;

export interface KidChange {
  building: AvailabilityBuilding;
  unit: AvailabilityUnit;
  status: AvailabilityStatusKey;
}

/**
 * What the order records for the change: the new KID and the installation address that goes with it (from the RFS data: zone, street, building, unit, floor, area, building name), a history entry naming the KID it
 * leaves and the resources released against it, and - when the plan changes - the new plan and rental (the plan's add-ons are cleared). Customer, billing, documents and everything else stand.
 */
export function kidChangePatch(order: RequestOrder, change: KidChange, plans: { from?: PlanLike; to?: PlanLike }, by: string | undefined, at: string = new Date().toISOString()): Record<string, unknown> {
  // The address is the new location's own, as the RFS data states it (an address searched without a unit has no unit, floor or VFID): nothing of the previous address is carried over.
  const { building, unit } = change;
  const address: HomeAddressValue = {
    zone: building.zone,
    streetNo: building.street,
    buildingNo: building.building,
    ...(unit.unit ? { aptFlatUnit: unit.unit } : {}),
    ...(unit.floor && unit.floor !== '-' ? { floor: unit.floor } : {}),
    area: building.area,
    buildingName: building.name,
    kidLocationId: unit.kid,
    ...(unit.vfid && unit.vfid !== '-' ? { vodafoneId: unit.vfid } : {}),
  };
  const history = Array.isArray(order.kidChanges) ? (order.kidChanges as unknown[]) : [];
  const released = order.kid ? [{ kid: order.kid, resources: [...KID_RESOURCES_RELEASED], at }] : [];
  const releasedBefore = Array.isArray(order.releasedKidResources) ? (order.releasedKidResources as unknown[]) : [];
  const planChanged = Boolean(plans.to && plans.from && plans.to.productId !== plans.from.productId);
  return {
    kid: change.unit.kid,
    vfid: change.unit.vfid,
    rfsStatus: change.status,
    installationAddress: address,
    address,
    buildingName: change.building.name,
    kidChanges: [...history, { fromKid: order.kid, toKid: change.unit.kid, toAddress: `${change.building.name}${change.unit.unit ? `, ${change.unit.unit}` : ''}`, at, by }],
    releasedKidResources: [...releasedBefore, ...released],
    ...(planChanged ? planModificationPatch(order, plans.from!, plans.to!, by, at) : {}),
  };
}
