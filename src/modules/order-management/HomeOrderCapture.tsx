import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { APPOINTMENT_DOCUMENTS, dateShort, slotLabel } from '../../components/patterns/appointmentModel';
import { formatQar } from '../../engines/postpaidPricing';
import { isHomeConnectionOrder } from '../../engines/connectionRequests';
import { listEntities } from '../../services/entityOps';
import { DetailRow } from './OrderDetailParts';
import { stripCountryCode } from '../../components/domain/msisdnPickerModel';

// What a Home (Fibre / Fixed Line / FWA) order captured across the journey's steps, as rows for the Order Details page, which gathers them into its cards: identity and contact (Customer), the service and its devices
// (Plan & Service), the installation appointment (Installation) and the billing account (Billing & Charges). The Passport visa is not among them: the BRSD shows it in Customer 360 only. Each row is built from what the order
// (or the appointment / billing record it points to) holds, and is left out when there is no value: nothing here is assumed.

type Rec = Record<string, unknown>;
/** A DetailRow element: what the cards gather and look into for a value. */
export type DetailRowElement = ReactElement<{ value?: unknown }>;
const text = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

/** Whether the order is a Home order: the rows below belong to it (the journey is where these facts were captured). */
export const isHomeOrder = (order: { orderType?: string }): boolean => isHomeConnectionOrder(order.orderType) || order.orderType === 'New Fixed Line Activation';

const lines = (items: (string | undefined)[]): ReactNode => {
  const list = items.filter((x): x is string => Boolean(x));
  return list.length > 0 ? list.map((x) => <div key={x}>{x}</div>) : undefined;
};

/** Identity and contact: the details the agent confirmed at the Contact step, as the order recorded them. */
export function homeIdentityRows(order: Rec): DetailRowElement[] {
  if (!isHomeOrder(order as { orderType?: string })) return [];
  const link = order.idLink as { customerId?: string; via?: string; passportNumber?: string; qid?: string } | undefined;
  return [
    <DetailRow key="salutation" label="Salutation" value={text(order.customerSalutation)} />,
    <DetailRow key="idType" label="ID Type" value={text(order.customerIdType)} />,
    <DetailRow key="idExpiry" label="ID Expiry Date" value={text(order.customerIdExpiry)} />,
    <DetailRow key="dob" label="Date of Birth" value={text(order.customerDob)} />,
    <DetailRow key="gender" label="Gender" value={text(order.customerGender)} />,
    <DetailRow key="mobile" label="Mobile" value={text(order.customerMobile) && stripCountryCode(text(order.customerMobile)!)} />,
    <DetailRow key="workEmail" label="Work Email" value={text(order.customerWorkEmail)} />,
    <DetailRow key="language" label="Preferred Language" value={text(order.customerPreferredLanguage)} />,
    <DetailRow key="link" label="Linked Existing Customer" value={link ? lines([text(link.customerId), text(link.via) && `Through ${link.via}`, text(link.passportNumber) && `Passport ${link.passportNumber}`, text(link.qid) && `QID ${link.qid}`]) : undefined} />,
    <DetailRow
      key="representative"
      label="Placed By Representative"
      value={order.placedByRepresentative ? `${text(order.representativeName) ?? 'Representative'}${text(order.representativeIdNumber) ? ` (${text(order.representativeIdType) ?? 'ID'} ${order.representativeIdNumber})` : ''}` : undefined}
    />,
  ];
}

const ACTIVATION_LABEL: Record<string, string> = { instant: 'Instant Activation', installation: 'Installation by Field Engineer' };

/** The service as sold: its type, how it is activated, IPTV, extenders, devices, the SIM and Indoor Unit, and the connection it replaces. */
export function homeServiceRows(order: Rec, nameOf: (id: string) => string | undefined): DetailRowElement[] {
  if (!isHomeOrder(order as { orderType?: string })) return [];
  const iptv = order.iptv as { enabled?: boolean; planIncluded?: boolean; bundleId?: string; stb?: string; stbSerial?: string; stbQuantity?: number; extraStbs?: number; extraStbSerials?: string[] } | undefined;
  const ext = order.extenders as { quantity?: number; free?: number; chargeable?: number; billing?: string; unitPriceQAR?: number } | undefined;
  const devices = Array.isArray(order.devices) ? (order.devices as { name?: string; serial?: string }[]) : [];
  const scanned = Array.isArray(order.scannedDevices) ? (order.scannedDevices as { device?: string; serial?: string; brand?: string; model?: string }[]) : [];
  const existing = order.existingConnection as { kid?: string; fln?: string; status?: string; pon?: string; state?: string } | undefined;
  const mode = text(order.activationMode);
  const indoor = [text(order.indoorUnitBrand), text(order.indoorUnitModel)].filter(Boolean).join(' ');
  return [
    <DetailRow key="product" label="Home Product" value={text(order.homeProduct)} />,
    <DetailRow key="serviceType" label="Service Type" value={text(order.serviceType)} />,
    <DetailRow key="activation" label="Activation" value={mode ? (ACTIVATION_LABEL[mode] ?? mode) : undefined} />,
    <DetailRow
      key="iptv"
      label="IPTV"
      value={
        iptv?.enabled
          ? lines([
              iptv.planIncluded ? 'Included in the plan' : 'Added to the plan',
              iptv.bundleId ? `Bundle: ${nameOf(iptv.bundleId) ?? iptv.bundleId}` : undefined,
              text(iptv.stb) && iptv.stbQuantity !== 0 ? `Set-top box: ${iptv.stb}${text(iptv.stbSerial) ? ` (${iptv.stbSerial})` : ''}` : undefined,
              typeof iptv.extraStbs === 'number' && iptv.extraStbs > 0 ? `Additional set-top boxes: ${iptv.extraStbs}${iptv.extraStbSerials?.length ? ` (${iptv.extraStbSerials.join(', ')})` : ''}` : undefined,
            ])
          : undefined
      }
    />,
    <DetailRow
      key="extenders"
      label="Wi-Fi Extenders"
      value={
        ext && num(ext.quantity)
          ? lines([`${ext.quantity} requested: ${ext.free ?? 0} free with the plan, ${ext.chargeable ?? 0} chargeable`, ext.chargeable ? `${formatQar(ext.unitPriceQAR ?? 0)} each, billed ${text(ext.billing) ?? 'with the bill'}` : undefined])
          : undefined
      }
    />,
    <DetailRow key="devices" label="Devices" value={devices.length > 0 ? lines(devices.map((d) => `${d.name ?? 'Device'}${d.serial ? ` - ${d.serial}` : ''}`)) : undefined} />,
    <DetailRow key="scanned" label="Scanned Devices" value={scanned.length > 0 ? lines(scanned.map((d) => `${[d.device, d.brand, d.model].filter(Boolean).join(' ')}${d.serial ? ` - ${d.serial}` : ''}`)) : undefined} />,
    <DetailRow key="indoor" label="Indoor Unit" value={indoor || text(order.indoorUnitSerial) ? `${indoor}${text(order.indoorUnitSerial) ? `${indoor ? ' ' : ''}(${order.indoorUnitSerial})` : ''}` : undefined} />,
    <DetailRow key="iccid" label="SIM ICCID" value={text(order.simIccid)} />,
    <DetailRow
      key="existing"
      label="Replaces Existing Connection"
      value={existing ? lines([`${text(existing.fln) ?? 'Service'}${text(existing.status) ? ` (${existing.status})` : ''} on ${existing.kid ?? 'the KID'}`, text(existing.pon) ? `PON ${existing.pon}` : undefined, text(existing.state)]) : undefined}
    />,
  ];
}

interface AppointmentRec {
  appointmentId: string;
  orderId?: string;
  status?: string;
  appointmentDate?: string;
  timeSlot?: string;
  cluster?: string;
  notes?: string;
  documentsToCollect?: string[];
  requestedDate?: string;
  requestedTime?: string;
  futureDated?: boolean;
}

/** The installation appointment booked for the order (a separate record the order points to by its id), as rows: the latest one when several were booked. */
export function useHomeAppointmentRows(order: Rec): DetailRowElement[] {
  const [appointments, setAppointments] = useState<AppointmentRec[]>([]);
  const orderId = text(order.orderId);
  useEffect(() => {
    if (orderId) void listEntities<AppointmentRec>('appointments').then((all) => setAppointments(all.filter((a) => a.orderId === orderId && a.status !== 'cancelled')));
  }, [orderId]);
  const a = [...appointments].sort((x, y) => String(y.appointmentDate).localeCompare(String(x.appointmentDate)))[0];
  if (!isHomeOrder(order as { orderType?: string }) || !a) return [];
  const labelOf = (id: string) => APPOINTMENT_DOCUMENTS.find((d) => d.id === id)?.label ?? id;
  return [
    <DetailRow key="appt" label="Appointment" value={`${a.appointmentId}${text(a.status) ? ` (${a.status!.charAt(0).toUpperCase()}${a.status!.slice(1)})` : ''}`} />,
    <DetailRow key="date" label="Date And Time" value={a.appointmentDate ? `${dateShort(a.appointmentDate)}${a.timeSlot ? `, ${slotLabel(a.timeSlot)}` : ''}` : undefined} />,
    <DetailRow key="cluster" label="Cluster" value={text(a.cluster)} />,
    <DetailRow key="requested" label="Requested Date And Time" value={text(a.requestedDate) ? `${dateShort(a.requestedDate!)}${text(a.requestedTime) ? `, ${a.requestedTime}` : ''}` : undefined} />,
    <DetailRow key="future" label="Future-Dated Order" value={a.futureDated ? 'Yes' : undefined} />,
    <DetailRow key="collect" label="Technician Collects" value={a.documentsToCollect && a.documentsToCollect.length > 0 ? lines(a.documentsToCollect.map(labelOf)) : undefined} />,
    <DetailRow key="notes" label="Appointment Notes" value={text(a.notes)} />,
  ];
}

interface BillingProfileRec {
  billingProfileId: string;
  name?: string;
  billingCycle?: string;
  billingType?: string;
  billMedium?: string;
  billType?: string;
  billLanguage?: string;
  billingAddress?: string;
  billingContactName?: string;
  billingContactPhone?: string;
  billingContactEmail?: string;
  creditLimitQAR?: number;
  vatRegistrationNumber?: string;
  vatExpiryDate?: string;
}

/** The billing account the order bills to, as rows: its cycle, bill type and language, address, contact, credit limit and VAT (read from the billing profile the order points to). */
export function useHomeBillingRows(order: Rec): DetailRowElement[] {
  const [profile, setProfile] = useState<BillingProfileRec | undefined>();
  const id = text(order.billingProfileId);
  useEffect(() => {
    if (id) void listEntities<BillingProfileRec>('billing-profiles').then((all) => setProfile(all.find((p) => p.billingProfileId === id)));
  }, [id]);
  if (!isHomeOrder(order as { orderType?: string }) || !profile) return [];
  return [
    <DetailRow key="profile" label="Billing Profile" value={`${profile.name ? `${profile.name} ` : ''}(${profile.billingProfileId})`} />,
    <DetailRow key="cycle" label="Bill Cycle" value={text(profile.billingCycle)} />,
    <DetailRow key="billingType" label="Billing Type" value={text(profile.billingType)} />,
    <DetailRow key="billType" label="Bill Type" value={text(profile.billType)} />,
    <DetailRow key="language" label="Bill Language" value={text(profile.billLanguage)} />,
    <DetailRow key="medium" label="Bill Medium" value={text(profile.billMedium)} />,
    <DetailRow key="address" label="Billing Address" value={text(profile.billingAddress)} />,
    <DetailRow key="contact" label="Billing Contact" value={lines([text(profile.billingContactName), text(profile.billingContactPhone) && stripCountryCode(text(profile.billingContactPhone)!), text(profile.billingContactEmail)])} />,
    <DetailRow key="credit" label="Credit Limit" value={num(profile.creditLimitQAR) !== undefined ? formatQar(profile.creditLimitQAR!) : undefined} />,
    <DetailRow key="vat" label="VAT Registration" value={text(profile.vatRegistrationNumber) ? `${profile.vatRegistrationNumber}${text(profile.vatExpiryDate) ? `, expires ${profile.vatExpiryDate}` : ''}` : undefined} />,
  ];
}
