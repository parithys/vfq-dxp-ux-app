// Second worked example: New Connection (mobile) - Postpaid, Prepaid and MNP (onto Postpaid or Prepaid), each with and without an accepted Recommended Offer.
// Shows the adapter shape for a journey whose pages are one flat step list (buildConnectionSteps) and whose variations are product x offer.
//
//   node .claude/skills/journey-flow-variation/scripts/evaluate_flow_variations.mjs .claude/skills/journey-flow-variation/examples/new-connection.adapter.mjs > $TMPDIR/flow.json
//   python3 .claude/skills/journey-flow-variation/scripts/build_flow_variations_sheet.py $TMPDIR/flow.json $TMPDIR/New_Connection_Flow_Variations.xlsx --sheet "New Connection"

export default async function adapter({ load }) {
  const conn = await load('/src/modules/new-connection/connectionSteps.tsx');
  const base = { wizardId: 'new-connection', flow: 'new', existingCustomerId: undefined, guardedContactChange: () => {}, applyCrossSales: () => {}, navigate: () => {}, createRecord: async () => {}, products: [], customerBenefits: undefined, familyLines: [], familyOrders: [] };
  const steps = conn.buildConnectionSteps({ ...base, journey: 'connection', device: 'web' });

  const PRODUCTS = [
    { id: 'postpaid', label: 'New Postpaid', values: { product: 'postpaid' }, offerJourney: 'new-postpaid' },
    { id: 'prepaid', label: 'New Prepaid', values: { product: 'prepaid' }, offerJourney: 'new-prepaid' },
    { id: 'mnp-post', label: 'Port-in onto Postpaid', values: { product: 'mnp', mnpType: 'postpaid' }, offerJourney: 'mnp-postpaid' },
    { id: 'mnp-pre', label: 'Port-in onto Prepaid', values: { product: 'mnp', mnpType: 'prepaid' }, offerJourney: 'mnp-prepaid' },
  ];
  // A product's page list is the steps it would show WITHOUT the offer (its own order, nothing typed): statuses are then evaluated WITH the offer, so a page the offer passes over shows as (Skipped).
  const pagesOf = (values) => steps.filter((s) => !s.skip?.(values) && s.key !== 'contact' && s.key !== 'product').map((s) => ({ key: s.key, label: typeof s.label === 'string' ? s.label : s.key }));

  const variations = [];
  for (const p of PRODUCTS) {
    for (const offer of [true, false]) {
      variations.push({
        group: p.id,
        groupLabel: p.label,
        header: [p.label, offer ? 'Offer chosen on Recommended Offers' : 'Journey chosen from Start Another Journey', offer ? 'Plan settled by the offer' : 'Plan chosen on Offers & Plans'],
        values: { ...p.values, ...(offer ? { crossSales: { decision: 'accepted', journey: p.offerJourney } } : {}) },
        pages: pagesOf(p.values),
        leadRows: [{ text: 'Contact Verification', kind: 'page' }, { text: 'Recommended Offers', kind: 'choice' }, { text: offer ? 'Select Offer' : `Start Another Journey: ${p.label}`, kind: 'choice' }],
      });
    }
  }

  return {
    journey: 'New Connection',
    steps,
    variations: variations.map((v) => ({ ...v, tailRows: [{ text: 'Order Submitted', kind: 'page' }] })),
    legend: [
      'Assumptions: customer identified and eligible; no Family Package line; web device. The "product" step is the Recommended Offers page itself (the first two rows), so it is not repeated as a page row.',
      'Statuses are the journey\'s own skip / autoPass rules evaluated for each variation (reference/scripts/audit_repeated_pages.mjs lists the same step lists).',
    ],
  };
}
