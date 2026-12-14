// Evaluates the New Home Connection (Home Postpaid Activation) journey's own step rules for every scenario and prints the result as JSON.
// Consumed by build_home_activation_matrix.py. Run from the repository root:  node reference/scripts/home_activation_flow.mjs
//
// Nothing about a step is restated here: `skip` and `autoPass` are the step definitions' own predicates (fixedLineSteps), evaluated over draft values built the way Check RFS builds them (rfsDraftValues).
// The steps that belong to the home journey's shell rather than to fixedLineSteps (Contact, Address, Product, Service Feasibility, Recommended Offers) are named here with the rule read from
// connectionSteps.tsx / productStep.tsx / feasibilityStep.tsx; each carries its `source` so the workbook says where the rule lives.
import { boot, load, close } from '../../tests/harness.mjs';
import { storeApi } from '../../tests/storeTesting.mjs';

globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};

await boot();
await import('@vfq-it-stack/dxp-ui');
const steps = await load('/src/modules/fixed-line-fibre/fixedActivation/fixedSteps.tsx');
const rfs = await load('/src/modules/new-connection/rfsStart.ts');
const data = await load('/src/data/reference/serviceAvailabilityData.ts');
const model = await load('/src/modules/check-rfs/serviceAvailabilityModel.ts');
const store = await storeApi();
store.patch('persona', { activePersonaId: 'ROLE-01' }); // Retail Sales: a role that scans (device-scan), so Instant Activation is available

const building = (status) => data.AVAILABILITY_BUILDINGS.find((b) => b.status === status);
const stepOf = (list, key) => list.find((s) => s.key === key);

// ---- the five Service Feasibility outcomes (+ the choice an "Indoor & Outdoor" location asks for) --------------------------------------
const RFS = [
  { id: 'FU', label: 'Fiber Unlimited', status: 'RFS_UNLIMITED', service: 'fibre', unit: '101' },
  { id: 'FL', label: 'Fiber Limited', status: 'RFS_LIMITED', service: 'fibre', unit: '1402' },
  { id: 'FI', label: 'FWA Indoor', status: 'FWA_INDOOR', service: 'fwa', unit: 'Villa 1' },
  { id: 'FO', label: 'FWA Outdoor', status: 'FWA_OUTDOOR', service: 'fwa', unit: 'Villa 3' },
  { id: 'FB', label: 'FWA Indoor & Outdoor', status: 'FWA_BOTH', service: 'fwa', unit: 'Villa 5' },
];

// Instant Activation (Instant Activation) is offered only for Fiber and FWA Indoor, for a role that scans, and where the unit's own device is reusable and zero-touch (ServiceAvailability.tsx: canActivate).
function instantOffered(r, fwaType) {
  const service = rfs.fwaServiceTypeOf({ status: r.status, fwaType });
  const fiber = r.service === 'fibre';
  const indoor = service === 'fwa-indoor';
  if (!fiber && !indoor) return { offered: false, why: 'FWA Outdoor is never offered Instant Activation' };
  const unit = building(r.status).units.find((u) => u.unit === r.unit);
  const reuse = model.deviceReuseOf(unit);
  return reuse.status === 'zero-touch'
    ? { offered: true, why: `unit ${r.unit}: ${reuse.model} is reusable and supports Zero Touch` }
    : { offered: false, why: reuse.status === 'none' ? `unit ${r.unit} has no device at the location, so there is nothing to activate remotely` : `unit ${r.unit}: ${reuse.model} (${reuse.status})` };
}

const OFFER_PLAN = { fibre: { id: 'PROD-201', name: 'GigaHome Fiber Triple Play', offer: 'STD-new-home-1 (new-fixed-line)' }, fwa: { id: 'PROD-200', name: 'GigaHome Premium 5G Outdoor', offer: 'STD-new-home-2 (new-fwa)' } };
const OFFERS_TAB_PLAN = { fibre: { id: 'PROD-410', name: 'GigaHome Fiber Starter 100' }, fwa: { id: 'PROD-440', name: 'GigaHome 5G Indoor Starter' } };
const STANDARD_PLAN = { fibre: { id: 'PROD-412', name: 'Triple Play (Standard Plans card)' }, fwa: { id: 'PROD-451', name: '5G Indoor / Outdoor (Standard Plans card)' } };

const ENTRY = {
  RO: { label: 'Recommended Offers', how: 'Select Offer on a New Home offer (New Connection > Recommended Offers); it is carried through Check RFS' },
  OF: { label: 'Offers', how: 'Offers & Plans > Offers tab > choose the plan card (pre-bundled plan)' },
  SP: { label: 'Standard Plans', how: 'Offers & Plans > Standard Plans tab > choose the plan card, then Continue' },
  SC: { label: 'Standard Plans + Customise Add-ons', how: 'Offers & Plans > Standard Plans tab > choose the plan card, then Customise Add-ons' },
};

const PAGES = [
  { key: 'checkRfs', label: 'Check RFS: Service Feasibility', kind: 'screen', source: 'src/modules/check-rfs/ServiceAvailability.tsx' },
  { key: 'contact', label: 'Contact (customer identification)', kind: 'shell', source: 'connectionSteps.tsx: customerQualificationStep' },
  { key: 'representative', label: 'Authorized Person (Customer Representative)', kind: 'shell', source: 'connectionSteps.tsx: representativeContactStep (skip: isRepresentativeOrder is false)' },
  { key: 'address', label: 'Address', kind: 'shell', source: 'connectionSteps.tsx: homeAddressStep, skip: rfsStarted' },
  { key: 'productSelection', label: 'Product Selection cards', kind: 'shell', source: 'productStep.tsx: skip: rfsStarted' },
  { key: 'feasibility', label: 'Service Feasibility (journey step)', kind: 'shell', source: 'steps/feasibilityStep.tsx (the journey opens past it)' },
  { key: 'deviceScan', label: 'CPE / ONT / Combo Box', kind: 'fixed', source: 'fixedSteps.tsx: deviceScanStep skip: !scansInJourney || not fiber' },
  { key: 'homeOffers', label: 'Recommended Offers (home)', kind: 'shell', source: 'productStep.tsx: homeOffersStep; ProductSelection.tsx advance / waitsForOfferPlan' },
  { key: 'plan', label: 'Offers & Plans', kind: 'fixed', source: 'fixedSteps.tsx: fixedLineSteps({ planSettled }) skip: planSettled' },
  { key: 'planExtras', label: 'Add-ons', kind: 'fixed', source: 'AddonsSelection/step.tsx: homeAddonsStep autoPass' },
  { key: 'number', label: 'Number Selection', kind: 'fixed', source: 'fixedSteps.tsx: fixedNumberStep autoPass: isFixedNumberAutoAllocated' },
  { key: 'fwaSim', label: 'SIM Selection (FWA)', kind: 'fixed', source: 'fixedSteps.tsx: fwaSimStep skip: !isFwaService || !scansInJourney' },
  { key: 'installationAddress', label: 'Service / Installation Address', kind: 'fixed', source: 'fixedSteps.tsx: homeInstallationAddressStep autoPass: installationAddressConfirmed' },
  { key: 'billingAccount', label: 'Billing', kind: 'fixed', source: 'Billing/step.tsx autoPass: true' },
  { key: 'appointment', label: 'Book Appointment', kind: 'fixed', source: 'fixedSteps.tsx: fixedAppointmentStep skip: scansInJourney' },
  { key: 'checkout', label: 'Order Summary', kind: 'fixed', source: 'checkoutSummaryStep' },
  { key: 'caf', label: 'CAF & Signature', kind: 'fixed', source: 'cafSignatureStep' },
  { key: 'payment', label: 'Payment', kind: 'fixed', source: 'paymentStep({ submitOnPaid: true })' },
];

const D = 'Displayed', S = 'Skipped', A = 'Auto-proceeds', C = 'Conditional';

function evaluate({ r, mode, fwaType, entry, mismatch }) {
  const planKind = mismatch ? OFFER_PLAN[r.service === 'fibre' ? 'fwa' : 'fibre'] : entry === 'RO' ? OFFER_PLAN[r.service] : entry === 'OF' ? OFFERS_TAB_PLAN[r.service] : STANDARD_PLAN[r.service];
  const check = { service: r.service, status: r.status, ...(fwaType ? { fwaType } : {}), kid: building(r.status).units.find((u) => u.unit === r.unit).kid, address: { zone: building(r.status).zone, streetNo: building(r.status).street, buildingNo: building(r.status).building, aptFlatUnit: r.unit }, activation: mode };
  const base = rfs.rfsDraftValues(check);
  // The offer's plan is settled in the draft only when it is a plan of this connection's kind and its credit check passed (connectionSteps.tsx: offerPlanSettled).
  const settled = entry === 'RO' && !mismatch;
  const values = {
    ...base,
    msisdnSource: 'auto', msisdn: '+97444009900', // no number was reserved for the customer: the system allocates one
    productId: mismatch ? undefined : planKind.id,
    creditCheckPass: true,
    selectionSource: entry === 'SP' || entry === 'SC' ? 'PLAN' : 'OFFER',
    ...(entry === 'RO' ? { offerCarried: true, productPreselected: true, crossSales: { decision: 'accepted', journey: mismatch ? (r.service === 'fibre' ? 'new-fwa' : 'new-fixed-line') : (r.service === 'fibre' ? 'new-fixed-line' : 'new-fwa') } } : {}),
    ...(entry === 'SC' ? { customiseAddons: true } : {}),
  };
  const list = steps.fixedLineSteps({ planSettled: () => settled });
  const fixedStatus = (key) => {
    const st = stepOf(list, key);
    if (st.skip?.(values)) return S;
    const ap = typeof st.autoPass === 'function' ? st.autoPass(values) : st.autoPass;
    return ap ? A : D;
  };
  const flowStatus = {};
  for (const p of PAGES) {
    if (p.kind === 'fixed') flowStatus[p.key] = fixedStatus(p.key);
  }
  // The home journey's own opening: Check RFS is where the scenario is picked; the journey then opens past Contact, Address, Product cards and its own Service Feasibility marker.
  flowStatus.checkRfs = D;
  flowStatus.contact = 'Completed before';
  flowStatus.representative = C; // shown only for a Customer Representative order; not part of these scenarios
  flowStatus.address = S;
  flowStatus.productSelection = S;
  flowStatus.feasibility = A;
  // The home Recommended Offers page: with an offer carried it passes through once its plan is settled (or after the 2.5 s fallback); with none, the journey opens past it.
  flowStatus.homeOffers = A;
  // Number Selection: auto-allocated here; the page is shown when a number was reserved for the customer.
  const numberAuto = flowStatus.number === A;
  return { values, flowStatus, planKind, settled, numberAuto };
}

// What the page does for the agent, and what it leads to (the "next page" is filled by the builder from the landing order).
const SCENARIOS = [];
const sid = (...p) => p.join('-');
for (const r of RFS) {
  const variants = r.id === 'FB' ? [{ fwaType: 'Indoor' }, { fwaType: 'Outdoor' }] : [{}];
  for (const v of variants) {
    const indoor = rfs.fwaServiceTypeOf({ status: r.status, fwaType: v.fwaType }) ;
    const io = instantOffered(r, v.fwaType);
    const modes = io.offered ? ['instant', 'field'] : ['field'];
    for (const mode of modes) {
      for (const entry of ['RO', 'OF', 'SP', 'SC']) {
        const ev = evaluate({ r, mode, fwaType: v.fwaType, entry });
        SCENARIOS.push({
          id: sid(r.id + (v.fwaType ? v.fwaType[0] : ''), mode === 'instant' ? 'NOW' : 'LATER', entry),
          rfs: r.label + (v.fwaType ? ` (agent chooses ${v.fwaType})` : ''),
          rfsStatus: r.status,
          service: r.service === 'fibre' ? 'Fibre' : `5G Home (${indoor === 'fwa-indoor' ? 'Indoor' : 'Outdoor'})`,
          unit: r.unit,
          activation: mode === 'instant' ? 'Instant Activation' : 'Continue (Field Engineer)',
          activationNote: io.why,
          entry: ENTRY[entry].label,
          entryHow: ENTRY[entry].how,
          plan: ev.planKind.name,
          kind: 'standard',
          flowStatus: ev.flowStatus,
          numberAuto: ev.numberAuto,
        });
      }
    }
  }
}
// Not a flow: a Recommended Offers offer of the other kind (a fibre offer at a 5G Home address, or the reverse) never starts the journey. Check RFS shows the notice and no Instant Activation / Continue (ServiceAvailability.tsx: offerMismatch).

const out = {
  generatedFrom: { steps: 'src/modules/fixed-line-fibre/fixedActivation/fixedSteps.tsx: fixedLineSteps', persona: 'ROLE-01 (Retail Sales)', rfsData: 'src/data/reference/serviceAvailabilityData.ts' },
  statuses: { D, S, A, C },
  pages: PAGES,
  rfs: RFS.map((r) => ({ ...r, units: building(r.status).units.map((u) => ({ unit: u.unit, device: u.device?.model ?? null, deviceReuse: model.deviceReuseOf(u).status })), instant: instantOffered(r, r.id === 'FB' ? 'Indoor' : undefined) })),
  entries: ENTRY,
  scenarios: SCENARIOS,
};
console.log(JSON.stringify(out));
await close();
process.exit(0);
