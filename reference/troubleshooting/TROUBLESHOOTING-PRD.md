# Vodafone Qatar DXP Troubleshooting PRD

## Objective and scope

Enable customer care staff to troubleshoot telecom issues, record diagnostic evidence and raise tickets with the correct classifications, without leaving Customer 360. Enable the appropriate agent to progress the resulting ticket through investigation and resolution. All records and system operations are simulated locally; Sprinklr is a conceptual workflow model only, not a required external integration.

The attached source guide contains 404 records across 37 ticket types. Source IDs TT-002 through TT-405 correspond to spreadsheet rows 2 through 405. Preserve each source variant and routing template. Some records share an issue/sub-issue path but have different templates and outcomes. Do not remove them as duplicates.

### Personas (proposed)
- Customer care agent: verify customer context, identify issue, troubleshoot, capture evidence, create, follow up.
- Technical support agent: investigate, record corrective action, resolve and validate.
- Back-office agent: process billing, payment and service requests according to assigned queue.
- Supervisor: reassign, prioritize, escalate and handle exceptions.
- Queue manager: assignment and SLA oversight.

Confirm roles/permissions with existing DXP and stakeholder-approved rules; do not treat this prototype list as verified RBAC.

## Functional requirements

| ID | Requirement | Acceptance criterion |
|---|---|---|
| FR-01 | Catalogue and search | Filter by exact ticket type, issue and sub-issue; preserve record and template variants; search names and reference ID. |
| FR-02 | Context | Prepopulate synthetic customer, selected service and account fields from existing local state. Never use real customer identifiers. |
| FR-03 | Select guide | Start one uniquely identified guide and retain its source row, template, and progress. |
| FR-04 | Prerequisites | Surface original general notes; prevent automated branching on unvalidated rules. |
| FR-05 | Automatic diagnostics | Run deterministic local fixtures at journey start; display system check, output and status in a read-only table; rerun without agent editing. |
| FR-06 | Probing | Use context-specific single-choice cards, compound controls where necessary and free text where source asks for exact details; no forced generic Yes/No for open questions. |
| FR-07 | Guided actions | Show relevant action and record Completed, Not applicable or Unable to complete; retain original source details and agency; record reasons where required. |
| FR-08 | Decision and cross-guide logic | Support condition-based next nodes; every conditional branch has an explicit fallback for unknown/unavailable. Cross-guide redirects must refer to a verified source record or review path. |
| FR-09 | Resolution validation | Confirm issue resolved or unresolved; preserve evidence; require agent confirmation before closure or escalation. |
| FR-10 | Dynamic ticket template | Populate category, area, sub-area and source row from selected variant. Render mandatory fields from reviewed source template; block invalid submission. |
| FR-11 | Create and route | Create one local ticket with unique ID, issue taxonomy, diagnostic evidence, answers, actions, required fields and initial state. No real dispatch. |
| FR-12 | Lifecycle operations | Apply approved status transitions with assignment, history, investigation and resolution evidence; see WORKFLOW-SPECIFICATION. |
| FR-13 | Draft and ticket persistence | Preserve guide progress, mock tickets, status changes and activity on refresh; recover from invalid/unavailable storage. |
| FR-14 | Queue and detail | Search/filter tickets; display status, priority, owner, timestamps and event history; provide only permitted actions. |
| FR-15 | Accessibility | Keyboard access and focus indication; visible labels and status text independent of colour; responsive desktop/tablet; error feedback. |
| FR-16 | Offline runtime | Existing local dev command boots without off-origin network calls, missing local assets, console errors or unhandled promise rejections. |
| FR-17 | Traceability | Map source row, raw rule, normalized node, fixture, template field, and acceptance test with validation state. |

## Data contract

Catalogue JSON uses ten source fields in lower camel case: ticketType, generalNotes, issue, subIssue, notes, source, ttCategory, area, subArea and ttTemplate. It additionally contains id, sourceRow, sourceHeading, prototypeCoverage and ruleReviewStatus. Raw field content remains the authority, including placeholders and references. Extraction separated original Markdown headings and outer separator lines; it did not infer business logic.

Target workflow record: source ID, version, entryNode, nodes (kind, text, source excerpt, required evidence, allowed responses, transition predicates, default review path), templateId, routing, and ruleReviewStatus. Separate raw source from reviewed executable configuration.
Target ticket: ticketId, sourceRecordId, mock customer/service refs, taxonomy, status, priority, queue/owner, creation/update timestamps, diagnostics, probes, guided actions, routing, template values, resolution and history. Use deterministic local data and stable IDs. Proposed statuses and fields require business validation.

## Constraints
No live integration, remote assets, external APIs or backend. Existing build tooling may serve local static resources; no environment/client secrets, runtime proxies, CI/CD, or remote database. Keep all data synthetic, meeting the user's local-only constraint.

## Release scope
P0 implement the primary journey for the five sample records first, then expand reviewed source rules as validated. P1/P2 lifecycle functions are planned; no claim that the sample HTML already implements all. Preserve source text for all 404 rows, review rule and form semantics, check source references and test all branches before claiming full implementation.
