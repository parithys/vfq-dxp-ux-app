import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// New Home Connection > Offers & Plans > Offers: an Offers-tab plan is pre-bundled, so choosing one moves straight on and the Add-ons page is passed over.
let addons;
before(async () => {
  await boot();
  addons = await load('/src/capabilities/AddonsSelection/step.tsx');
});
after(close);

test('the Add-ons page is passed over for an Offers-tab plan, even when a Customise Add-ons flag was left behind', () => {
  const step = addons.homeAddonsStep();
  assert.equal(step.autoPass({}), true, 'no Customise Add-ons press: passed over');
  assert.equal(step.autoPass({ customiseAddons: true, selectionSource: 'PLAN' }), false, 'a Standard Plan the agent customised: shown');
  assert.equal(step.autoPass({ customiseAddons: true, selectionSource: 'OFFER' }), true, 'an Offers plan takes no add-ons: still passed over');
});

test('choosing a plan card (Offers, Standard Plans, Special Offers) only selects it: nothing on the plan step moves on by itself', () => {
  const step = fs.readFileSync('src/capabilities/PlanSelection/step.tsx', 'utf8');
  assert.doesNotMatch(step, /AdvanceOnOfferChosen/);
  const cards = fs.readFileSync('src/components/patterns/FixedPlanStep.tsx', 'utf8');
  assert.doesNotMatch(cards, /goNext/, 'the plan cards never advance the journey');
  assert.ok(!fs.existsSync('src/capabilities/PlanSelection/AdvanceOnOfferChosen.tsx'));
});

test('a home offer that does not fit the service Check RFS found starts like Start Another Journey: no warning, the offer is dropped and the result decides the service', () => {
  const rfs = fs.readFileSync('src/modules/check-rfs/ServiceAvailability.tsx', 'utf8');
  assert.match(rfs, /carriedOffer\?\.decision === 'accepted' && carriedOffer\.journey !== offerJourneyOfRfs\(proceed\)/);
  assert.doesNotMatch(rfs, /Offer Does Not Fit This Location|does not fit this location/);
  assert.ok(rfs.indexOf('const offerMismatch') < rfs.indexOf("const startTarget = startTargetFor('field')"), 'offerMismatch is declared before startTargetFor first runs (a closure reading it earlier fails at runtime, not in tsc)');
  assert.match(rfs, /offerMismatch \? \{ \.\.\.homeStart\?\.values, crossSales: undefined, serviceJourney: undefined \}/, 'the mismatched offer is not carried');
  const sel = fs.readFileSync('src/modules/new-connection/steps/ProductSelection.tsx', 'utf8');
  assert.doesNotMatch(sel, /applyCrossSales\(setValue, \{ decision: 'declined' \}\);\s*setValue\('productPreselected', false\)/, 'the offers page does not re-open itself for a carried offer');
});

test('a plan card has no Select plan / Selected button: the whole card is the control', () => {
  const cards = fs.readFileSync('src/components/patterns/FixedPlanStep.tsx', 'utf8');
  assert.doesNotMatch(cards, /Select plan|'Selected'/);
  assert.match(cards, /role="button"[\s\S]*?aria-pressed=\{selected\}[\s\S]*?onClick=\{toggle\}/, 'clicking anywhere on the card toggles it');
  assert.match(cards, /\{selected && <SelectedTick \/>\}/, 'the selected card still shows its tick');
});
