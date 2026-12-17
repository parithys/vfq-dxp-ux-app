# Claude Code Implementation Prompt

Implement a standalone troubleshooting and trouble ticket management module in the existing Vodafone Qatar DXP application using references/troubleshooting/.

First inspect the current project structure, existing screens, routes, navigation, design system, state management, local mock data, ticket dashboards and development commands. Read existing CLAUDE.md and repository instructions, and obey them. Do not overwrite them. Identify conflicts with the reference package, report gaps and propose an incremental implementation plan before editing.

## Reference order

1. Trouble-Ticket-Guide-Data.md and TROUBLESHOOTING-CATALOGUE.json: authoritative issue-specific guide. Preserve all 404 record IDs and raw fields; do not collapse distinct variants sharing taxonomy.
2. TROUBLESHOOTING-PRD.md, WORKFLOW-SPECIFICATION.md, UX-IMPLEMENTATION-SPEC.md: proposed implementation requirements, status transitions, UX and acceptance criteria. Confirm conflicts and unresolved business decisions with the user.
3. Vodafone-DXP-Trouble-Ticket-Workflows.docx: business-review document; Markdown above contains the relevant implementation requirements.
4. Vodafone-DXP-Troubleshooting.html: Version 4 functional reference, not an application dependency. Use existing DXP components rather than an iframe or a new design system.
5. PROTOTYPE-SAMPLE files: examples for five records only; do not treat them as the complete catalogue.
6. VALIDATION.md: tests and outstanding checks.

## Non-negotiable constraints

- Frontend-only, standalone project launched locally with zero external runtime services. Use the existing project's local build and dev tooling; do not introduce a backend, live API calls, database, external runtime CDN/font/assets, keys, .env, proxy configuration or CI/CD.
- Bundle static mock telecom data, assets and styles. Use local JSON/TypeScript and in-memory or browser storage. Never use real customer information.
- Integrate with existing Customer 360 and Ticket Management screens/routes; preserve existing functionality and architecture, components, typography and tokens. Do not overwrite unrelated modules or an existing CLAUDE.md.
- Auto-execute mock System Checks. Present generated results in a compact, read-only table; allow rerun, not result editing. Design Customer Probing and Guided Actions with directly selectable cards, keeping contextual open text and accessibility.
- Create tickets with source routing, prefilled local context, mandatory evidence, diagnosis and action history. Retain raw source row and template references.
- Implement P0, then P1, then P2 as explicitly approved. Implement deterministic workflow transitions; avoid inventing missing business rules. Use an explicit review/manual path for unresolved references.
- Validate standalone localhost execution: no console errors, failed requests, unhandled promise rejections or off-origin runtime calls. Test responsive desktop/tablet, keyboard, validation, status transitions and refresh persistence.

## Deliver before coding

Provide gap analysis, list of existing components to reuse, affected routes, data contract, deduplication strategy, rule-review plan, transition and role-permission matrix, acceptance test plan, and phased implementation sequence. Identify which of 404 source records have validated structured rules. Obtain user authorization for any scope changes, then implement and test incrementally.

Suggested first implementation phase: transfer the five reviewed sample workflows to native DXP screens, automatically run local diagnostic fixtures, complete card-based agent interactions, create a mock ticket, assign/investigate/update/resolve/close using allowed transitions, and test persistence. Expand catalogue and rule coverage without losing variants.
