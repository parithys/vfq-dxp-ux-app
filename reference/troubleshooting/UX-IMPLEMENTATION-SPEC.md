# UX Implementation Specification

## Integration principles
Reuse the existing Vodafone DXP shell, responsive layout, typography, semantic colors, button styles and form controls. Do not introduce a competing theme or duplicate navigation. The single-file HTML is a functional reference, not the desired final architecture. Design for fast, low-error contact centre work; no unnecessary modal switches or external console. Use direct controls, visible state and keyboard focus. Avoid decorative badges or unnecessary captions.

## Screen structure
| Screen / surface | Purpose | Primary components and interactions |
|---|---|---|
| Customer 360 entry | Start from verified synthetic customer/service context | Existing selected service and Troubleshooting action |
| Troubleshooting catalogue | Find guide | Single search, ticket type/issue/sub-issue filters, variant labels/template titles, start/resume |
| Guide workspace | Progress through issue | Customer context, source issue, workflow progress, system checks, probing, actions and outcome |
| System Checks | Present automatic local diagnostic evidence | Simple table: System Check, Result, Status; rerun control; generated time and simulation indicator |
| Customer Probing | Capture structured customer responses | Radio cards with clear selected states, open text for exact identifiers/errors, composite location controls when applicable |
| Guided Actions | Record completed / skipped / unable | One-click action cards with explicit text and icons; instructions and required evidence next to relevant action |
| Outcome / validation | Confirm whether resolved | Confirm result, local resolution history; escalation path if unresolved |
| Dynamic ticket form | Raise correctly classified ticket | Prefill context and routing fields; template-specific controls; mandatory markers, inline validation and review |
| Ticket queue | Manage created tickets | Search, filter, sort, queue/status/priority/owner/SLA summary using existing dashboard patterns |
| Ticket detail | Continue lifecycle workflow | Status, customer/service, issue and routing, checks/probes/actions, template fields, assignment and history; contextual actions from allowed transition state |
| Ticket outcome / closure | Confirm resolution | Resolution evidence, verification, closure or reopen action |
| Demo scenario settings (optional) | Choose deterministic mock fixture | Separate from agent's operational results table; no real system or customer data |

## Interactions
- Sequence after the customer is identified: Record the Issue, Service Selection, System Checks, Customer Probing, Guided Actions, Resolution. The agent chooses the line first; a customer with one line has it chosen automatically, one with none skips the selection.
- The guide unfolds in order: System Checks appear only once Service Selection is complete and run for the selected service; Customer Probing, Guided Actions and the Resolution appear when the checks have run.
- System Checks execute automatically once the service is known (on entering a new guide when the line is already known, otherwise on selecting it; choosing another line checks it afresh). Display outcomes only; no per-result dropdown, selectable status cards or manual overwriting. Rerun same deterministic fixture (then the customer's own records, src/modules/trouble-tickets/recordChecks.ts) and refresh timestamp. A check neither can answer is a Manual check (never Pass/Fail), separate from Fail. Where manual verification is needed, record agent-supplied evidence separately.
- Customer Probing uses contextual answer options, not a universal status. Keep the text inputs needed for MSISDN preference, requested profile, errors, migrated plan and dates. Do not silently change original free-form values when updating prototype format. For mobile data location, use distinct scope and environment choices.
- Guided Actions use mutually exclusive Completed, Not applicable and Unable to complete cards; clear/reset where needed. Show steps according to reviewed branch graph; sample app displays all and requires agent judgement.
- Preserve draft on input and resume. Use explicit confirmation before local ticket creating, closure, cancellation or reset. Keep ticket history rather than hard-deleting real records. A prototype-only demo reset is fine with confirmation and clear scope.
- Error/unknown conditions: storage unavailable → in-memory fallback and visible message; no fixture and no record answer → Manual check; unreviewed branch → manual review; required field missing → inline validation; no result → clear empty state.

## Layout and accessibility
Tablet/desktop agent screen with compact two-column workspace where space allows, then stacked at smaller widths. Do not depend on colour alone. Use visible labels and radio semantics for cards; 44px touch targets as practical; keyboard arrow/tab navigation with focus styling. Accessible label groups, clear mandatory indicators, focus/error summary after validation, logical heading order and accessible tables. Existing DXP conventions take priority.

## Implementation data separation
Use raw catalogue as source reference, reviewed executable workflow definitions as derived configuration, and synthetic fixtures as separate mocks. Keep dates/statuses/ownership and captured evidence in local state with versioned storage. The latest HTML provides five tested static component scenarios, not full business validation. Do not use iframe embedding or add external APIs, CDNs, fonts, or services.
