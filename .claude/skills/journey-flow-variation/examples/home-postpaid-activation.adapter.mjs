// Worked example: the adapter for New Home Connection (Home Postpaid Activation). Reproduces reference/outputs/Home_Postpaid_Activation_Flow_Variations.xlsx.
//
//   node .claude/skills/journey-flow-variation/scripts/evaluate_flow_variations.mjs .claude/skills/journey-flow-variation/examples/home-postpaid-activation.adapter.mjs > $TMPDIR/flow.json
//   python3 .claude/skills/journey-flow-variation/scripts/build_flow_variations_sheet.py $TMPDIR/flow.json reference/outputs/Home_Postpaid_Activation_Flow_Variations.xlsx --sheet "Home Postpaid Activation"
//
// Dimensions here: Service Feasibility outcome x activation mode x plan entry point. Copy this file for another journey and change the three things an adapter owns: which steps, which
// dimensions, and how a combination becomes draft values.

export default async function adapter({ load, store }) {
  const fixed = await load('/src/modules/fixed-line-fibre/fixedActivation/fixedSteps.tsx');
  const rfs = await load('/src/modules/new-connection/rfsStart.ts');
  const data = await load('/src/data/reference/serviceAvailabilityData.ts');
  const model = await load('/src/modules/check-rfs/serviceAvailabilityModel.ts');
  store.patch('persona', { activePersonaId: 'ROLE-01' }); // Retail Sales: a role that scans devices

  const building = (status) => data.AVAILABILITY_BUILDINGS.find((b) => b.status === status);
  const OUTCOMES = [
    { status: 'RFS_UNLIMITED', label: 'Fiber Unlimited', service: 'fibre', unit: '101' },
    { status: 'RFS_LIMITED', label: 'Fiber Limited', service: 'fibre', unit: '1402' },
    { status: 'FWA_INDOOR', label: 'FWA Indoor', service: 'fwa', unit: 'Villa 1' },
    { status: 'FWA_OUTDOOR', label: 'FWA Outdoor', service: 'fwa', unit: 'Villa 3' },
    { status: 'FWA_BOTH', label: 'FWA Indoor & Outdoor', service: 'fwa', unit: 'Villa 5', choices: ['Indoor', 'Outdoor'] },
  ];
  // Instant Activation only where the unit's own device is reusable and zero-touch (ServiceAvailability.tsx: canActivate).
  const instantOffered = (o, fwaType) => {
    const type = rfs.fwaServiceTypeOf({ status: o.status, fwaType });
    if (o.service !== 'fibre' && type !== 'fwa-indoor') return false;
    return model.deviceReuseOf(building(o.status).units.find((u) => u.unit === o.unit)).status === 'zero-touch';
  };
  const ENTRIES = [
    { id: 'RO', header: 'Plan from Recommended Offers' },
    { id: 'OF', header: 'Plan from Offers tab', plan: 'Offers & Plans: Offers tab (choose the plan card, then Continue)' },
    { id: 'SP', header: 'Plan from Standard Plans', plan: 'Offers & Plans: Standard Plans (choose the plan card, then Continue)' },
    { id: 'SC', header: 'Plan from Standard Plans + Customise Add-ons', plan: 'Offers & Plans: Standard Plans (choose the plan card, then Customise Add-ons)' },
  ];

  const variations = [];
  for (const o of OUTCOMES) {
    for (const fwaType of o.choices ?? [undefined]) {
      for (const mode of instantOffered(o, fwaType) ? ['instant', 'field'] : ['field']) {
        for (const e of ENTRIES) {
          const b = building(o.status);
          const unit = b.units.find((u) => u.unit === o.unit);
          const values = {
            ...rfs.rfsDraftValues({ service: o.service, status: o.status, ...(fwaType ? { fwaType } : {}), kid: unit.kid, activation: mode, address: { zone: b.zone, streetNo: b.street, buildingNo: b.building, aptFlatUnit: o.unit } }),
            msisdnSource: 'auto', msisdn: '+97444009900', // no number reserved: the system allocates one
            creditCheckPass: true,
            productId: e.id === 'RO' ? 'PROD-X' : 'PROD-Y',
            selectionSource: e.id === 'SP' || e.id === 'SC' ? 'PLAN' : 'OFFER',
            ...(e.id === 'SC' ? { customiseAddons: true } : {}),
            __planSettled: e.id === 'RO', // a carried offer's plan is settled (connectionSteps.tsx: offerPlanSettled), so Offers & Plans is passed over
          };
          const offer = o.service === 'fibre' ? 'GigaHome Fiber Triple Play' : 'GigaHome Premium 5G Outdoor';
          variations.push({
            // One header colour per outcome AND activation mode (Fiber Unlimited Instant Activation, Fiber Unlimited Continue (Field Engineer), ...), so each combination is told apart at a glance.
            group: `${o.status}-${fwaType ?? ''}-${mode}`,
            groupLabel: `${o.label}${fwaType ? `, agent chooses ${fwaType}` : ''} ${mode === 'instant' ? 'Instant Activation' : 'Continue (Field Engineer)'}`,
            header: [o.label + (fwaType ? `, agent chooses ${fwaType}` : ''), mode === 'instant' ? 'Instant Activation' : 'Continue (Field Engineer)', e.header],
            values,
            leadRows: [
              { text: 'Contact Verification', kind: 'page' },
              { text: 'Recommended Offers', kind: 'choice' },
              { text: e.id === 'RO' ? `Select Offer: ${offer}` : 'Start Another Journey: New Home', kind: 'choice' },
              { text: 'Service Feasibility (RFS)', kind: 'page' },
              { text: o.label + (fwaType ? `: agent chooses ${fwaType}` : ''), kind: 'choice' },
              { text: mode === 'instant' ? 'Instant Activation' : 'Continue (Field Engineer)', kind: 'choice' },
            ],
            pageLabels: e.plan ? { plan: e.plan } : {},
            tailRows: [{ text: 'Order Submitted', kind: 'page' }],
          });
        }
      }
    }
  }

  return {
    journey: 'Home Postpaid Activation',
    // The journey's real steps: fixedLineSteps with the offer-settled rule read from the draft values.
    steps: fixed.fixedLineSteps({ planSettled: (v) => v.__planSettled === true }),
    pages: [
      { key: 'deviceScan', label: 'CPE / ONT / Combo Box' },
      { key: 'plan', label: 'Offers & Plans' },
      { key: 'planExtras', label: 'Addons' },
      { key: 'number', label: 'Number Selection' },
      { key: 'fwaSim', label: 'SIM Selection (FWA)' },
      { key: 'installationAddress', label: 'Service/Installation Address' },
      { key: 'billingAccount', label: 'Billing' },
      { key: 'appointment', label: 'Book Appointment' },
      { key: 'checkout', label: 'Order Summary', always: true },
      { key: 'caf', label: 'CAF & Signature', always: true },
      { key: 'payment', label: 'Payment', always: true },
    ],
    variations,
    legend: [
      'Plan from Recommended Offers: the offer is chosen on Recommended Offers (Select Offer); its plan is settled, so Offers & Plans is skipped and Addons are passed over. Plan from Offers tab / Standard Plans / Standard Plans + Customise Add-ons: New Home from Start Another Journey, and the plan is chosen on Offers & Plans (a card only selects; Continue moves on).',
      'Assumptions: Retail Sales role (it scans devices); customer identified, not a Customer Representative order; the credit check passes; no Fixed Line Number reserved (Number Selection auto-proceeds; it is shown when a number is reserved).',
      'Instant Activation exists only for Fiber and FWA Indoor, and only where the unit\'s device is reusable and supports Zero Touch. FWA Outdoor and the Indoor & Outdoor location (no device) are Continue (Field Engineer) only.',
      'An offer of the wrong kind (a fibre offer at a 5G Home address, or the reverse) does not start the journey: Check RFS shows "The offer you chose does not fit this location" with no Activate buttons.',
      'If the credit check does not pass, Offers & Plans is shown even for a Recommended Offers plan (its panel is where a balance is acknowledged).',
    ],
  };
}
