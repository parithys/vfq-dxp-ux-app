# Verification and Acceptance Tests

## Handoff verified
- Full source guide: exact original local copy; 814720 bytes, 35115 lines, 404 records, ten original fields each.
- JSON records correspond to consecutive source rows 2–405 with stable IDs. All 37 ticket types retained.
- Five prototype scenario IDs: TT-002, TT-004, TT-007, TT-008, TT-388. Sample dictionary and traceability intentionally cover those only.
- Version 4 HTML is the actual latest saved prototype: inline CSS, data, JavaScript; no external runtime assets. Previous static syntax/component validation passed; full browser interaction was not verified in ChatGPT environment.
- 18 workflow catalogue is proposed; Word document rendered and visually inspected. Full executable rule normalization and full catalogue scenario tests are not yet done.

## Required Claude Code acceptance tests
1. Run the existing project's local development command and open localhost. Check console and network: no 404/500, unhandled promise rejection or off-origin runtime calls. Inspect all locally bundled assets.
2. Search all 404 catalogue IDs; verify exactly 37 original ticket type groups and multiple distinct templates for duplicate taxonomy.
3. Launch each of the five sample workflow variants; automatic read-only check results, rerun, unavailable condition and preserved timestamp/evidence. No editable generated output.
4. Verify single-choice cards use radio behavior and keyboard focus; compound probing captures both parts; free-text retains existing values. Check Guided Actions completion and clear behavior.
5. Refresh mid-journey: draft and mock customer context retained. Test storage denied/corrupt state fallback.
6. Fill each source template: source-explicit mandatory markers, conditional fields and correct routing; reject missing or invalid evidence. For reviewed source-specific questions and branches, verify guard and fallback behavior.
7. Confirm successful resolution without escalation and unresolved case raising one local ticket. Verify ticket's evidence snapshot and source ID.
8. Validate every approved workflow transition and role, including invalid actions, pending → resume, escalated → investigation, resolve → validate → close, reopen, cancel and duplicate link. Confirm immutable local history and state after reload.
9. Confirm responsive desktop/tablet layouts, keyboard navigation, clear text status indicators, form labels, focus and inline error handling.
10. Add a reviewed acceptance case per normalized rule, cross-guide target and ticket template; track pending business review rather than claiming coverage based only on the existence of raw records.

Use existing project test commands and fixtures. Do not add external runtime services, CI/CD or secret/environment files.
