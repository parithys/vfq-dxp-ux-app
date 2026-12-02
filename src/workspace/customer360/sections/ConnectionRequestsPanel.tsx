import { useEffect, useState } from 'react';
import { Badge, Button, Select, Textarea } from '@vfq-it-stack/dxp-ui';
import { Drawer } from '../../../capabilities';
import { AppointmentBookingStep, type AppointmentBookingValue } from '../../../components/patterns/AppointmentBookingStep';
import { dateShort, slotLabel } from '../../../components/patterns/appointmentModel';
import { connectionRequestsOf, homeOrderActionsFor, fwaTypeOf, orderPlanId, otherFwaType, planModificationPatch, playOfPlan, type ConnectionRequest, type RequestAppointment, type RequestOrder } from '../../../engines/connectionRequests';
import { addonModificationPatch, addonsChanged, changeablePlansForOrder, fwaTypeChangePatch, fwaTypePlanOptions, orderLocationOf, type AddonRecord } from '../../../engines/inFlightHome';
import { HomeAddonsStep } from '../../../capabilities/AddonsSelection/HomeAddonsStep';
import { cancelInFlightOrder } from '../../../engines/orderOutcome';
import { fibrePlansAt, kidChangeBlocker, kidChangePatch, KID_RESOURCES_RELEASED } from '../../../engines/kidChange';
import { ServiceAvailabilitySearch, type ServiceAvailabilityChoice } from '../../../modules/check-rfs/ServiceAvailabilitySearch';
import { formatQar } from '../../../lib/format';
import { logActivity } from '../../../engines/activityEngine';
import { badgeVariantFor } from '../../../lib/statusTone';
import { Link } from '../../../lib/router';
import { listEntities } from '../../../services/entityOps';
import { useEntityOps, useEntityRecords } from '../../../services/entityHooks';
import { notificationActions } from '../../../stores/notificationSlice';
import { useAction, useAppSelector } from '../../../stores/hooks';
import { currentAgentId } from '../../../stores/currentAgent';
import type { Customer360Data } from '../../../engines/customer360Engine';
import { Panel } from './C360Kit';
import { IC } from './c360KitModel';

interface PlanRecord {
  productId: string;
  name: string;
  type: string;
  mrcQAR?: number;
  iptvIncluded?: boolean;
  fwaType?: string;
  speedTierMbps?: number;
}

const CANCEL_REASONS = ['Customer changed their mind', 'Customer moved or the address changed', 'Duplicate order', 'Order entered in error', 'Other'];

const orderPath = (orderId: string) => `/order-management/order-approval-detail-attachments-order-details-activities-a?id=${orderId}`;

/**
 * The customer's home connection requests (Fibre, Fixed Line, FWA): the order, where it stands and its installation appointment. The agent may reschedule the installation (or book it, when none is booked yet) until the
 * engineer has been; that needs the appointment booking grant at Create or above. Nothing is drawn when the customer has no request.
 */
export function ConnectionRequestsPanel({ data }: { data: Customer360Data }) {
  const personaId = useAppSelector((s) => s.persona.activePersonaId);
  const { createRecord, updateRecord } = useEntityOps();
  const pushToast = useAction(notificationActions.pushToast);
  const [appointments, setAppointments] = useState<RequestAppointment[]>([]);
  const [plans, setPlans] = useState<PlanRecord[]>([]);
  // The customer's orders, live: a plan change or a cancellation made here shows at once (Customer 360's own copy is a snapshot).
  const liveOrders = useEntityRecords('orders') as unknown as RequestOrder[] | undefined;
  const orders = liveOrders ? liveOrders.filter((o) => o.customerId === data.customer.customerId) : (data.orders as unknown as RequestOrder[]);
  const [editing, setEditing] = useState<ConnectionRequest | null>(null);
  const [modifying, setModifying] = useState<ConnectionRequest | null>(null);
  const [newPlanId, setNewPlanId] = useState('');
  const [addonRequest, setAddonRequest] = useState<ConnectionRequest | null>(null);
  const [addonState, setAddonState] = useState<{ addonIds: string[]; addonBilling?: Record<string, never>; addonTerms?: Record<string, number>; iptv?: unknown; extenders?: unknown }>({ addonIds: [] });
  const [addonCatalogue, setAddonCatalogue] = useState<AddonRecord[]>([]);
  const [fwaRequest, setFwaRequest] = useState<ConnectionRequest | null>(null);
  const [fwaPlanId, setFwaPlanId] = useState('');
  const [kidRequest, setKidRequest] = useState<ConnectionRequest | null>(null);
  const [kidChoice, setKidChoice] = useState<ServiceAvailabilityChoice | undefined>();
  const [kidPlanId, setKidPlanId] = useState('');
  const [cancelling, setCancelling] = useState<ConnectionRequest | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelComment, setCancelComment] = useState('');
  const [booking, setBooking] = useState<AppointmentBookingValue>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let live = true;
    void listEntities<RequestAppointment>('appointments').then((a) => live && setAppointments(a));
    void listEntities<PlanRecord>('products').then((p) => live && setPlans(p));
    void listEntities<AddonRecord>('addons-discounts').then((a) => live && setAddonCatalogue(a));
    return () => {
      live = false;
    };
  }, []);

  const requests = connectionRequestsOf(orders, appointments);
  if (requests.length === 0) return null;

  const open = (r: ConnectionRequest) => {
    setBooking(r.appointment ? { cluster: r.appointment.cluster, date: r.appointment.appointmentDate, timeSlot: r.appointment.timeSlot, comments: typeof r.appointment.notes === 'string' ? r.appointment.notes : undefined } : {});
    setEditing(r);
  };

  const unchanged = Boolean(editing?.appointment && booking.date === editing.appointment.appointmentDate && booking.timeSlot === editing.appointment.timeSlot && booking.cluster === editing.appointment.cluster);
  const ready = Boolean(booking.cluster && booking.date && booking.timeSlot) && !unchanged;

  const save = async () => {
    if (!editing || !ready || saving) return;
    setSaving(true);
    try {
      const { order, appointment } = editing;
      const now = new Date().toISOString();
      const next = { appointmentDate: booking.date, timeSlot: booking.timeSlot, cluster: booking.cluster, notes: booking.comments };
      if (appointment) {
        await updateRecord('appointments', 'appointmentId', appointment.appointmentId, {
          ...next,
          rescheduledFrom: `${appointment.appointmentDate} ${appointment.timeSlot}`,
          rescheduledAt: now,
          rescheduledBy: currentAgentId(),
          rescheduleCount: (typeof appointment.rescheduleCount === 'number' ? appointment.rescheduleCount : 0) + 1,
        });
      } else {
        await createRecord('appointments', { appointmentId: `APT-${Date.now().toString().slice(-6)}`, orderId: order.orderId, status: 'pending', channel: 'Customer 360', ...next });
      }
      await logActivity({
        trigger: 'workflow-event',
        journey: 'Home Connection',
        name: appointment ? 'Installation Rescheduled' : 'Installation Appointment Booked',
        reason: appointment
          ? `Installation for ${order.orderId} moved from ${appointment.appointmentDate} ${appointment.timeSlot} to ${booking.date} ${booking.timeSlot}.`
          : `Installation for ${order.orderId} booked for ${booking.date} ${booking.timeSlot}.`,
        orderId: order.orderId,
        customerId: data.customer.customerId,
        customerName: data.customer.name,
      });
      setAppointments(await listEntities<RequestAppointment>('appointments'));
      pushToast('success', appointment ? 'Installation rescheduled' : 'Installation booked', { detail: `${order.orderId}: ${booking.date} ${booking.timeSlot ? slotLabel(booking.timeSlot) : ''}` });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  const planById = (id: string | undefined) => plans.find((p) => p.productId === id);
  const changeableFor = (r: ConnectionRequest) => changeablePlansForOrder(r.order, planById(orderPlanId(r.order)), plans);
  const modifyCheck = modifying ? changeableFor(modifying) : undefined;
  const modifyOptions = modifyCheck?.eligible ?? [];
  const chosenPlan = modifyOptions.find((p) => p.productId === newPlanId);

  const openModify = (r: ConnectionRequest) => {
    setNewPlanId(changeableFor(r).eligible[0]?.productId ?? '');
    setModifying(r);
  };

  const saveModify = async () => {
    if (!modifying || !chosenPlan || saving) return;
    const from = planById(orderPlanId(modifying.order));
    if (!from) return;
    setSaving(true);
    try {
      await updateRecord('orders', 'orderId', modifying.order.orderId, planModificationPatch(modifying.order, from, chosenPlan, currentAgentId()));
      await logActivity({
        trigger: 'workflow-event',
        journey: 'Home Connection',
        name: 'Plan Modified',
        reason: `Plan on ${modifying.order.orderId} changed from ${from.name} to ${chosenPlan.name} (both ${playOfPlan(from) === 'triple' ? 'Triple' : 'Dual'} Play), checked against the order's ${modifyCheck?.basis ?? 'location'}, before network provisioning started.`,
        orderId: modifying.order.orderId,
        customerId: data.customer.customerId,
        customerName: data.customer.name,
      });
      pushToast('success', 'Plan changed', { detail: `${modifying.order.orderId}: ${chosenPlan.name}` });
      setModifying(null);
    } finally {
      setSaving(false);
    }
  };


  // ---- Change KID (Fibre, before network provisioning) ----
  const kidPlans = kidChoice ? fibrePlansAt(plans, kidChoice.status) : undefined;
  const currentPlan = kidRequest ? planById(orderPlanId(kidRequest.order)) : undefined;
  const kidPlan = kidPlans?.eligible.find((p) => p.productId === kidPlanId);
  const pickKid = (c: ServiceAvailabilityChoice | undefined) => {
    setKidChoice(c);
    if (!c || !kidRequest) return setKidPlanId('');
    const now = fibrePlansAt(plans, c.status).eligible;
    // The plan the order is on stays selected while it is still eligible at the new location; otherwise the agent chooses.
    setKidPlanId(now.some((p) => p.productId === currentPlan?.productId) ? currentPlan!.productId : '');
  };
  const closeKid = () => {
    setKidRequest(null);
    setKidChoice(undefined);
    setKidPlanId('');
  };
  const saveKid = async () => {
    if (!kidRequest || !kidChoice || !kidPlan || saving) return;
    setSaving(true);
    try {
      const { order } = kidRequest;
      await updateRecord('orders', 'orderId', order.orderId, kidChangePatch(order, kidChoice, { from: currentPlan, to: kidPlan }, currentAgentId()));
      await logActivity({
        trigger: 'workflow-event',
        journey: 'Home Connection',
        name: 'KID Changed',
        reason: [
          `KID on ${order.orderId} changed from ${order.kid ?? 'none'} to ${kidChoice.unit.kid} (${kidChoice.building.name}${kidChoice.unit.unit ? `, ${kidChoice.unit.unit}` : ''}) before network provisioning started.`,
          kidPlan.productId !== currentPlan?.productId ? `Plan changed from ${currentPlan?.name ?? 'the previous plan'} to ${kidPlan.name}.` : `Plan ${kidPlan.name} kept (eligible at the new location).`,
          order.kid ? `Released against ${order.kid}: ${KID_RESOURCES_RELEASED.join(', ')}.` : '',
        ].filter(Boolean).join(' '),
        orderId: order.orderId,
        customerId: data.customer.customerId,
        customerName: data.customer.name,
      });
      pushToast('success', 'KID changed', { detail: `${order.orderId}: ${kidChoice.unit.kid}, ${kidChoice.building.name}` });
      closeKid();
    } finally {
      setSaving(false);
    }
  };


  // ---- Add-ons (Fibre or 5G Home, before network provisioning) ----
  const openAddons = (r: ConnectionRequest) => {
    const o = r.order;
    setAddonState({
      addonIds: Array.isArray(o.addonIds) ? (o.addonIds as string[]) : [],
      addonBilling: (o.addonBilling as Record<string, never> | undefined) ?? undefined,
      addonTerms: (o.addonTerms as Record<string, number> | undefined) ?? undefined,
      iptv: o.iptv,
      extenders: o.extenders,
    });
    setAddonRequest(r);
  };
  const saveAddons = async () => {
    if (!addonRequest || saving || !addonsChanged(addonRequest.order, addonState.addonIds)) return;
    setSaving(true);
    try {
      const { order } = addonRequest;
      const patch = addonModificationPatch(order, addonState, addonCatalogue, currentAgentId());
      await updateRecord('orders', 'orderId', order.orderId, patch);
      const last = (patch.addonModifications as { added: string[]; removed: string[] }[]).at(-1)!;
      await logActivity({
        trigger: 'workflow-event',
        journey: 'Home Connection',
        name: 'Add-ons Modified',
        reason: `Add-ons on ${order.orderId} changed before network provisioning started.${last.added.length ? ` Added: ${last.added.join(', ')}.` : ''}${last.removed.length ? ` Removed: ${last.removed.join(', ')}.` : ''}`,
        orderId: order.orderId,
        customerId: data.customer.customerId,
        customerName: data.customer.name,
      });
      pushToast('success', 'Add-ons updated', { detail: order.orderId });
      setAddonRequest(null);
    } finally {
      setSaving(false);
    }
  };

  // ---- FWA Outdoor to Indoor (authorised Fulfilment roles, before network provisioning) ----
  const fwaFrom = fwaRequest ? planById(orderPlanId(fwaRequest.order)) : undefined;
  const fwaCurrent = fwaRequest ? fwaTypeOf(fwaRequest.order) : undefined;
  const fwaTarget = fwaCurrent ? otherFwaType(fwaCurrent) : 'Indoor';
  const fwaOptions = fwaRequest ? fwaTypePlanOptions(fwaFrom, plans, fwaTarget) : [];
  const fwaTo = fwaOptions.find((p) => p.productId === fwaPlanId);
  const saveFwaType = async () => {
    if (!fwaRequest || !fwaTo || saving) return;
    setSaving(true);
    try {
      const { order } = fwaRequest;
      await updateRecord('orders', 'orderId', order.orderId, fwaTypeChangePatch(order, fwaFrom, fwaTo, fwaTarget, currentAgentId()));
      await logActivity({
        trigger: 'workflow-event',
        journey: 'Home Connection',
        name: 'FWA Type Changed',
        reason: `${order.orderId} amended from FWA ${otherFwaType(fwaTarget)} to FWA ${fwaTarget}, plan ${fwaFrom?.name ?? 'previous'} to ${fwaTo.name}. ZSB validation was not run: the authorised Fulfilment agent overrode the service recommendation.`,
        orderId: order.orderId,
        customerId: data.customer.customerId,
        customerName: data.customer.name,
      });
      pushToast('success', `Order amended to FWA ${fwaTarget}`, { detail: `${order.orderId}: ${fwaTo.name}` });
      setFwaRequest(null);
      setFwaPlanId('');
    } finally {
      setSaving(false);
    }
  };

  const cancelReady = Boolean(cancelReason) && (cancelReason !== 'Other' || cancelComment.trim().length > 0);
  const saveCancel = async () => {
    if (!cancelling || !cancelReady || saving) return;
    setSaving(true);
    try {
      const reason = cancelComment.trim() ? `${cancelReason}: ${cancelComment.trim()}` : cancelReason;
      const released = await cancelInFlightOrder(
        cancelling.order,
        {
          list: (kind) => listEntities(kind as never) as unknown as Promise<Record<string, unknown>[]>,
          update: (kind, idField, id, patch) => updateRecord(kind as never, idField, id, patch as never),
          create: (kind, record) => createRecord(kind as never, record as never),
        },
        reason,
        currentAgentId(),
      );
      await logActivity({
        trigger: 'workflow-event',
        journey: 'Home Connection',
        name: 'Order Cancelled',
        reason: [`Order ${cancelling.order.orderId} cancelled by the agent before installation: ${reason}.`, ...released].join(' '),
        orderId: cancelling.order.orderId,
        customerId: data.customer.customerId,
        customerName: data.customer.name,
      });
      setAppointments(await listEntities<RequestAppointment>('appointments'));
      pushToast('success', 'Order cancelled', { detail: `${cancelling.order.orderId} was cancelled.` });
      setCancelling(null);
      setCancelReason('');
      setCancelComment('');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Panel icon={IC.box} title="Connection Requests">
        <ul className="divide-y divide-border-soft">
          {requests.map(({ order, appointment }) => {
            const actions = homeOrderActionsFor({ order, appointment }, personaId);
            const plan = planById(orderPlanId(order));
            const play = playOfPlan(plan);
            return (
              <li key={order.orderId} className="py-3 first:pt-0 last:pb-0">
                <div className="row-between">
                  <div className="min-w-0">
                    <div className="row gap-2">
                      <Link to={orderPath(order.orderId)} className="link font-medium">{order.orderId}</Link>
                      <span className="value-text">{order.orderType}</span>
                      <Badge variant={badgeVariantFor(String(order.status))}>{String(order.status)}</Badge>
                    </div>
                    <p className="caption-secondary mt-1">
                      {plan ? `${plan.name}${play ? ` (${play === 'triple' ? 'Triple' : 'Dual'} Play)` : ''} · ` : ''}
                      {order.kid ? `KID ${order.kid} · ` : ''}
                      {typeof order.buildingName === 'string' ? `${order.buildingName} · ` : ''}
                      {appointment
                        ? `Installation ${dateShort(String(appointment.appointmentDate))}${appointment.timeSlot ? `, ${slotLabel(String(appointment.timeSlot))}` : ''}${appointment.cluster ? ` · ${appointment.cluster}` : ''}`
                        : 'No installation appointment booked'}
                    </p>
                    <p className="caption-muted mt-0.5">Network provisioning: {actions.stage}</p>
                  </div>
                  <div className="wrap-loose justify-end gap-2">
                    {actions.reschedule && (
                      <Button variant="secondary" size="sm" onClick={() => open({ order, appointment })}>
                        {appointment ? 'Reschedule' : 'Book Installation'}
                      </Button>
                    )}
                    {actions.modifyPlan && changeableFor({ order, appointment }).eligible.length > 0 && (
                      <Button variant="secondary" size="sm" onClick={() => openModify({ order, appointment })}>
                        Modify Plan
                      </Button>
                    )}
                    {actions.modifyAddons && (
                      <Button variant="secondary" size="sm" onClick={() => openAddons({ order, appointment })}>
                        Modify Add-ons
                      </Button>
                    )}
                    {actions.changeFwaType && (() => {
                      const target = otherFwaType(fwaTypeOf(order)!);
                      return (
                        <Button variant="secondary" size="sm" onClick={() => { setFwaPlanId(fwaTypePlanOptions(planById(orderPlanId(order)), plans, target)[0]?.productId ?? ''); setFwaRequest({ order, appointment }); }}>
                          Change to FWA {target}
                        </Button>
                      );
                    })()}
                    {actions.changeKid && (
                      <Button variant="secondary" size="sm" onClick={() => setKidRequest({ order, appointment })}>
                        Change KID
                      </Button>
                    )}
                    {actions.cancel && (
                      <Button variant="secondary" size="sm" onClick={() => setCancelling({ order, appointment })}>
                        Cancel Order
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Drawer open={Boolean(editing)} onClose={() => setEditing(null)} title={editing?.appointment ? `Reschedule Installation - ${editing.order.orderId}` : `Book Installation - ${editing?.order.orderId ?? ''}`}>
        {editing && (
          <>
            {editing.appointment && (
              <p className="caption-secondary mb-3">
                Currently {dateShort(String(editing.appointment.appointmentDate))}, {slotLabel(String(editing.appointment.timeSlot))}. Pick the new date and time.
              </p>
            )}
            <AppointmentBookingStep value={booking} onChange={setBooking} />
            <div className="actions-end mt-6">
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={() => void save()} disabled={!ready || saving}>{editing.appointment ? 'Confirm New Time' : 'Book Installation'}</Button>
            </div>
          </>
        )}
      </Drawer>

      <Drawer open={Boolean(modifying)} onClose={() => setModifying(null)} title={`Modify Plan - ${modifying?.order.orderId ?? ''}`}>
        {modifying && (() => {
          const from = planById(orderPlanId(modifying.order));
          const fromPlay = playOfPlan(from);
          const category = fromPlay === 'triple' ? 'Triple Play' : 'Dual Play';
          return (
            <>
              <p className="caption-secondary mb-3">
                Currently {from?.name ?? 'the selected plan'} ({category}), {formatQar(from?.mrcQAR ?? 0)}/month. The plan can be changed to another {category} plan until network provisioning starts.
                The plans offered are checked again against the order's {modifyCheck?.basis === 'ZSB' ? 'ZSB (zone, street, building)' : 'KID'}. The plan's add-ons are cleared and chosen again for the new plan; nothing else on the order changes.
              </p>
              {modifyCheck && !modifyCheck.known ? (
                <p className="notice-warning pad-row" role="status">The order's {modifyCheck.basis === 'ZSB' ? 'ZSB' : 'KID'} is not in the availability data, so plan eligibility cannot be checked and no plan is offered.</p>
              ) : (
                <Select
                  label={`Change to Another ${category} Plan`}
                  value={newPlanId}
                  onChange={(e) => setNewPlanId(e.target.value)}
                  options={modifyOptions.map((p) => ({ value: p.productId, label: `${p.name} - ${formatQar(p.mrcQAR ?? 0)}/month` }))}
                />
              )}
              {modifyCheck?.known && modifyCheck.ineligible.length > 0 && (
                <p className="caption-secondary mt-2">{modifyCheck.ineligible.length} other {category} plan(s) are not eligible here ({modifyCheck.ineligible[0].reason}).</p>
              )}
              {chosenPlan && from && (
                <p className="caption-secondary mt-3">
                  Monthly rental {(chosenPlan.mrcQAR ?? 0) >= (from.mrcQAR ?? 0) ? 'increases' : 'decreases'} by {formatQar(Math.abs((chosenPlan.mrcQAR ?? 0) - (from.mrcQAR ?? 0)))}.
                </p>
              )}
              <div className="actions-end mt-6">
                <Button variant="secondary" onClick={() => setModifying(null)}>Cancel</Button>
                <Button onClick={() => void saveModify()} disabled={!chosenPlan || saving}>Confirm Plan Change</Button>
              </div>
            </>
          );
        })()}
      </Drawer>

      <Drawer open={Boolean(addonRequest)} onClose={() => setAddonRequest(null)} title={`Modify Add-ons - ${addonRequest?.order.orderId ?? ''}`}>
        {addonRequest && (
          <>
            <p className="caption-secondary mb-3">
              The add-ons available are those the order's plan ({planById(orderPlanId(addonRequest.order))?.name ?? 'plan'}) carries. Add or remove them until network provisioning starts; the plan, KID and address do not change.
            </p>
            <HomeAddonsStep
              planId={orderPlanId(addonRequest.order)}
              addonIds={addonState.addonIds}
              onAddonsChange={(ids) => setAddonState((c) => ({ ...c, addonIds: ids }))}
              addonBilling={addonState.addonBilling as never}
              onBillingChange={(b) => setAddonState((c) => ({ ...c, addonBilling: b as never }))}
              addonTerms={addonState.addonTerms}
              onTermsChange={(t) => setAddonState((c) => ({ ...c, addonTerms: t }))}
              iptv={addonState.iptv as never}
              onIptvChange={(i) => setAddonState((c) => ({ ...c, iptv: i }))}
              extenders={addonState.extenders as never}
              onExtendersChange={(e) => setAddonState((c) => ({ ...c, extenders: e }))}
              deviceSerials={false}
            />
            <div className="actions-end mt-6">
              <Button variant="secondary" onClick={() => setAddonRequest(null)}>Cancel</Button>
              <Button onClick={() => void saveAddons()} disabled={saving || !addonsChanged(addonRequest.order, addonState.addonIds)}>Confirm Add-ons</Button>
            </div>
          </>
        )}
      </Drawer>

      <Drawer open={Boolean(fwaRequest)} onClose={() => setFwaRequest(null)} title={`Change to FWA ${fwaTarget} - ${fwaRequest?.order.orderId ?? ''}`}>
        {fwaRequest && (
          <>
            <p className="caption-secondary mb-3">
              Amends the order from FWA {fwaCurrent ?? 'the current type'} to FWA {fwaTarget}, on a 5G Home {fwaTarget} plan, until network provisioning starts. As an authorised Fulfilment agent you are overriding the service recommendation for this address, so the ZSB is not validated.
              The old plan's add-ons are cleared and chosen again for the new plan.
            </p>
            <p className="caption-secondary mb-3">Currently {fwaFrom?.name ?? 'the selected plan'}, {formatQar(fwaFrom?.mrcQAR ?? 0)}/month ({orderLocationOf(fwaRequest.order).buildingName ?? 'location not on file'}).</p>
            <Select
              label={`FWA ${fwaTarget} Plan`}
              value={fwaPlanId}
              onChange={(e) => setFwaPlanId(e.target.value)}
              placeholder="Select a plan"
              options={fwaOptions.map((p) => ({ value: p.productId, label: `${p.name} - ${formatQar(p.mrcQAR ?? 0)}/month` }))}
            />
            <div className="actions-end mt-6">
              <Button variant="secondary" onClick={() => setFwaRequest(null)}>Cancel</Button>
              <Button onClick={() => void saveFwaType()} disabled={!fwaTo || saving}>Confirm Change</Button>
            </div>
          </>
        )}
      </Drawer>

      <Drawer open={Boolean(kidRequest)} onClose={closeKid} title={`Change KID - ${kidRequest?.order.orderId ?? ''}`}>
        {kidRequest && (
          <>
            <p className="caption-secondary mb-3">
              Currently {kidRequest.order.kid ?? 'no KID'}. Search the new address, choose its KID and a Fibre plan eligible there. The installation address, KID and plan on the order are updated and the previous KID is released.
              Possible only before network provisioning starts.
            </p>
            <ServiceAvailabilitySearch
              fibreOnly
              chosenKid={kidChoice?.unit.kid}
              onChoose={pickKid}
              blockedReason={(u) => kidChangeBlocker(u, kidRequest.order, orders as unknown as Parameters<typeof kidChangeBlocker>[2])}
            />
            {kidChoice && kidPlans && (
              <div className="stack gap-3 mt-4">
                <h4 className="title title-sm font-semibold">Plan at the New Location</h4>
                <p className="caption-secondary">
                  {kidPlans.eligible.length} Fibre plan(s) are eligible at {kidChoice.building.name}
                  {kidPlans.ineligible.length > 0 ? `; ${kidPlans.ineligible.length} are not (${kidPlans.ineligible[0].reason})` : ''}.
                  {currentPlan && !kidPlans.eligible.some((p) => p.productId === currentPlan.productId) ? ` The current plan, ${currentPlan.name}, is not eligible there: choose another.` : ''}
                </p>
                <Select
                  label="Fibre Plan"
                  value={kidPlanId}
                  onChange={(e) => setKidPlanId(e.target.value)}
                  placeholder="Select a plan"
                  options={kidPlans.eligible.map((p) => ({ value: p.productId, label: `${p.name} - ${formatQar(p.mrcQAR ?? 0)}/month${p.productId === currentPlan?.productId ? ' (current)' : ''}` }))}
                />
                {kidPlan && currentPlan && kidPlan.productId !== currentPlan.productId && (
                  <p className="caption-secondary">The plan's add-ons are cleared and chosen again for the new plan. Monthly rental {(kidPlan.mrcQAR ?? 0) >= (currentPlan.mrcQAR ?? 0) ? 'increases' : 'decreases'} by {formatQar(Math.abs((kidPlan.mrcQAR ?? 0) - (currentPlan.mrcQAR ?? 0)))}.</p>
                )}
              </div>
            )}
            <div className="actions-end mt-6">
              <Button variant="secondary" onClick={closeKid}>Cancel</Button>
              <Button onClick={() => void saveKid()} disabled={!kidChoice || !kidPlan || saving}>Update Order</Button>
            </div>
          </>
        )}
      </Drawer>

      <Drawer open={Boolean(cancelling)} onClose={() => setCancelling(null)} title={`Cancel Order - ${cancelling?.order.orderId ?? ''}`}>
        {cancelling && (
          <>
            <p className="caption-secondary mb-3">
              The order is cancelled and its installation appointment is released. This cannot be undone; a new order is needed to connect the customer. An order can be cancelled until its installation is completed.
            </p>
            <Select label="Reason" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Select a reason" options={CANCEL_REASONS.map((r) => ({ value: r, label: r }))} />
            <div className="mt-3">
              <Textarea label={cancelReason === 'Other' ? 'Comment (required)' : 'Comment (optional)'} value={cancelComment} onChange={(e) => setCancelComment(e.target.value)} />
            </div>
            <div className="actions-end mt-6">
              <Button variant="secondary" onClick={() => setCancelling(null)}>Keep Order</Button>
              <Button onClick={() => void saveCancel()} disabled={!cancelReady || saving}>Cancel Order</Button>
            </div>
          </>
        )}
      </Drawer>
    </>
  );
}
