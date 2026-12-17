# Vodafone Qatar DXP Troubleshooting Claude Code Handoff

Use this package in the existing Vodafone Qatar DXP repository. It includes the original guide data, an exact field-level transcription into JSON, a working standalone reference prototype and proposed workflow and UX specifications. It is a handoff for implementation, not a replacement application.

## Start here

1. Extract the ZIP.
2. Copy the extracted `references/troubleshooting/` folder into the existing project's `references/` folder. If a folder already exists, merge deliberately; do not overwrite unrelated files.
3. Open Claude Code at the existing project's root.
4. Paste the prompt from `START-HERE.md` into Claude Code.
5. Review the gap analysis and implementation plan before authorizing changes. Keep the existing application architecture, design system, navigation and other journeys intact.

The standalone prototype is also usable by opening `Vodafone-DXP-Troubleshooting.html` in a modern browser. No server or installation is needed for that reference HTML. The actual DXP project should continue to use its established local development entry point.

## Contents and source precedence

| File | Purpose |
|---|---|
| START-HERE.md | Copy-ready Claude Code implementation prompt |
| TROUBLESHOOTING-PRD.md | Product requirements and scope |
| WORKFLOW-SPECIFICATION.md | Proposed 18 lifecycle workflows, status rules and acceptance criteria |
| UX-IMPLEMENTATION-SPEC.md | Screens, reusable UI and interaction guidance |
| Trouble-Ticket-Guide-Data.md | Original complete guide, authoritative for issue-specific details |
| TROUBLESHOOTING-CATALOGUE.json | All 404 rows, original fields and reference IDs |
| SOURCE-RECORD-INDEX.csv | 404-row sortable catalogue and source traceability |
| TICKET-TYPE-DISTRIBUTION.csv | Record counts by original ticket type |
| Vodafone-DXP-Troubleshooting.html | Latest Version 4 standalone visual/interaction reference |
| Vodafone-DXP-Trouble-Ticket-Workflows.docx | Editable business review document |
| PROTOTYPE-SAMPLE-CATALOGUE.json | Five structured demo records used by the prototype |
| PROTOTYPE-SAMPLE-FIELD-DICTIONARY.csv | Proposed fields for the demo records |
| PROTOTYPE-SAMPLE-TRACEABILITY.csv | Five-record traceability baseline |
| VALIDATION.md | Acceptance checks and known limitations |

All files except this README and START-HERE are under references/troubleshooting. START-HERE is explicitly intended as copy-ready input; do not overwrite an existing CLAUDE.md with it.

## Important coverage distinction

- Source catalogue: 404 of 404 source rows, 37 original primary ticket types and ten source fields per row. Every row retains its original spreadsheet row reference.
- Prototype: 5 of 404 scenario variants (rows 2, 4, 7, 8, 388). Version 4 automatically applies deterministic simulated diagnostic outcomes and shows a read-only results table. Probing and guided actions use cards where appropriate. Ticket forms are dynamically rendered.
- The JSON preserves source passages, including unresolved links such as “Click here”, spelling, duplicate taxonomy variants, and explicit mandatory markers. It is **not** a fully executable rule graph. Normalization, field typing, cross-guide target resolution and business validation for the remaining 399 records are outstanding.
- The 18 lifecycle workflows and transitions are proposals, not confirmed Vodafone production policies. Existing project rules and business approval take precedence.
- The prototype simulates data and interactions. Do not connect it to live systems, use actual customer data, or install a separate backend.
