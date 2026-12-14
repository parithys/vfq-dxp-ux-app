---
name: journey-flow-variation
description: Document every flow variation of any guided journey (wizard) in one Excel sheet - one column per variation, pages top to bottom, showing which pages are displayed, skipped or auto-proceed. Use when asked for a "flow matrix", "scenario matrix", "navigation matrix", "page flow for each scenario/entry point/option", "which pages are skipped when ...", or to audit how a journey's pages change with an entry point, a branching outcome, an activation mode, a product, or a role. Works for any journey built from step definitions with skip / autoPass rules (New Connection, Home Postpaid Activation, MNP, Prepaid, service changes ...), not one journey.
---

# Journey flow variations

Produce a **single-sheet Excel file** that shows, for every combination of the journey's branching choices, the exact pages the agent meets, in order, and which pages are shown, skipped or passed over by themselves. The statuses come from the journey's **own rules**, evaluated by code, never from memory or hand-typing.

Format (the team's `Service_Feasibility_Scenario_Matrix` reference):

- One column per **flow variation**; the header is three plain-word lines (no codes), coloured per group (for example per branching outcome).
- Rows top to bottom: the pages in the order the agent meets them.
- **Yellow** row: a choice the agent makes. **White**: a page the agent sees. **Grey**: a page the agent does not see, suffixed `(Skipped)` (not in this order's journey) or `(Auto-proceeds)` (in the journey but passed over by itself).
- A legend under the table: how to read it, header colours, assumptions, conditions a column does not meet.
- Font Tenorite 14, wrap text, frozen header row.

## When this applies, and what you need

The journey must expose its pages as step definitions with `key`, `label`, and optionally `skip(values)` / `autoPass` (boolean or `(values) => boolean`), like the wizard steps in this repository. Find them first: grep for the journey's step-list builder (`export function ...Steps`) or the component that passes `steps={[...]}` to the wizard. If a journey's rules live elsewhere (routing, guards), say so in the legend and mark those pages `Unknown`; never guess a status.

Run from the repository root. The scripts use `tests/harness.mjs` (Vite SSR loader with fetch / storage stubbed), so no browser or dev server is needed for the evaluation.

## Workflow

1. **Understand the journey.** Read the step builder and every `skip` / `autoPass` rule. List the real pages in order, including pages that belong to a shell around the steps (for example identification and offers pages that sit before the step list, or hand-offs between journeys). Note which pages a rule cannot evaluate (always shown, or decided outside the step list).
2. **Choose the dimensions.** One per way the page flow can change: entry point (where the plan or product is chosen), branching outcomes (a check's result), modes (instant vs scheduled), product or kind, role, and flags a rule reads (for example "customise add-ons pressed", "offer carried", "credit check passed"). Combine them into variations. Drop combinations the app cannot produce (for example a mode a unit never offers) and say why in the legend. Prefer one column per distinct page sequence over padding.
3. **Write an adapter** (`examples/home-postpaid-activation.adapter.mjs` is the template; copy and change it). The adapter owns three things only: which steps, which dimensions, and how a combination becomes draft values. Build draft values with the app's own helpers (the function the app uses to seed the draft from the branching result), not hand-made objects, so rules read what they would read at runtime. If a rule is a closure built per variation (for example "plan settled"), pass the fact through the values and read it in the builder's predicate.
4. **Evaluate.**
   ```bash
   node .claude/skills/journey-flow-variation/scripts/evaluate_flow_variations.mjs <adapter.mjs> > $TMPDIR/flow.json
   ```
   A page with no step is reported as a warning and marked `Unknown`; resolve it rather than leaving it.
5. **Build the sheet.**
   ```bash
   python3 .claude/skills/journey-flow-variation/scripts/build_flow_variations_sheet.py $TMPDIR/flow.json reference/outputs/<Journey>_Flow_Variations.xlsx --sheet "<Journey>"
   ```
   Add a small project script next to the other generators (see `reference/scripts/build_home_activation_flow_sheet.py`) so the file regenerates with one command and is "generated, never hand-edited".
6. **Verify against the running app.** Statuses derived from rules can still be wrong if the app routes around them. Drive a representative variation per distinct sequence in the preview and compare the page order. Record what was driven and what is derived only; put that in the legend or a note to the user.
7. **Deliver.** Send the file, then state: the dimensions, the number of variations, the assumptions, what was verified in the app, and what is derived from rules only. Do not claim a variation was checked if it was not.

## Adapter contract

```js
export default async function adapter({ load, store }) {
  return {
    journey: 'Journey name',
    steps: [...],                                   // the journey's real WizardStep[]
    pages: [{ key, label, always? }],               // rows after the lead rows; always:true = shown whenever reached. Optional per variation: a `pages` list inside a variation overrides this
                                                    // (products that order their pages differently). Derive it from the steps the product would show WITHOUT the toggled flags, then evaluate WITH them,
                                                    // so pages a flag passes over appear as (Skipped) in the product's own order. Steps that share a key (one `plan` step per product) are fine:
                                                    // the active one for the values is used.
    variations: [{
      group, groupLabel,                            // header colour group and its legend name
      header: ['line 1', 'line 2', 'line 3'],       // plain words, no codes
      values: { ... },                              // draft values for this variation
      leadRows: [{ text, kind: 'page' | 'choice' }],// pages / choices before `pages` (identification, the branching choice, activation ...)
      pageLabels: { key: 'label for this variation' },
      tailRows: [{ text, kind }],                   // after `pages` (for example "Order Submitted")
    }],
    legend: ['assumptions and conditions, as plain sentences'],
  };
}
```

`store.patch('persona', { activePersonaId: ... })` sets the role when a rule reads it (device scanning, feature grants). Pick a role that exercises the journey and say which in the legend.

## Rules that keep the sheet honest

- **Statuses come from rules.** `skip` true = `(Skipped)`; `autoPass` true = `(Auto-proceeds)`; otherwise shown. Never override a status in the adapter; fix the rule's inputs instead.
- **Say what a column assumes.** Every condition the columns do not vary (role, customer type, a check that passes, a number that is or is not reserved) goes in the legend. A page whose status flips under such a condition is named there.
- **No codes, no jargon in headers.** Three plain lines: the branching outcome, the mode, how the plan/product is chosen.
- **One page, one row.** Every column lists the same pages in the same row positions so columns compare at a glance. A page that never applies to any column is left out.
- **Pages must not repeat within one flow.** If a column would show a page twice (for example an offers page before and after a hand-off), that is a defect to report, not something to hide in the sheet. `reference/scripts/audit_repeated_pages.mjs` checks step lists for duplicate keys and labels.
- **Dead or unreachable variations.** If a combination cannot be produced by the app, omit it and note it; do not draw a flow nobody can take.
- **Keep generated files generated.** Edit the adapter, regenerate. Do not edit the workbook by hand.

## Pitfalls seen while driving journeys in the preview

- Router state is kept per URL in `sessionStorage` and survives reloads: an old Check-RFS-style hand-off can be replayed when you reload the same URL. Clear `sessionStorage` (and the draft) between variations, and enter journeys the way a user does (menu link) rather than by deep link when state matters.
- Several page scripts running at once interleave and move the page under each other. Drive one variation at a time, poll for elements, and read the step title (`Step N of M: ...`) to see where you are.
- The mock back end adds 200-600 ms per call, so pass-through pages can take a second or more; wait for the step title to settle before concluding a page was skipped.
- A page that is passed over may still flash on screen for a moment before moving on. That is a UX note, not a repeated page.
- Do not infer what a role may do from the demo user; check the grant (persona config) and state the role you used.

## Files

- `scripts/evaluate_flow_variations.mjs` - runs an adapter, evaluates every page's status per variation, prints JSON.
- `scripts/build_flow_variations_sheet.py` - lays the JSON out as the single-sheet workbook (needs `openpyxl`).
- `examples/home-postpaid-activation.adapter.mjs` - worked example 1 (Home Postpaid Activation: 5 Service Feasibility outcomes x activation mode x plan entry point = 36 variations, one shared page list). `reference/scripts/build_home_activation_flow_sheet.py` runs it.
- `examples/new-connection.adapter.mjs` - worked example 2 (New Connection: product x offer chosen or not = 8 variations, each product with its own page order and steps that share keys). Shows the per-variation `pages` form.

## Reading the result

Treat the sheet as a finding list as well as a document. A page that is displayed where the product rule says it should be passed over, a page that appears twice, or a status of `Unknown` is a discrepancy to report to the user (and, if asked, to fix), not to smooth over. Say which discrepancies came from the rules alone and which you confirmed in the running app.
