# DXP prototype fidelity audit

Scope: front-end behaviour only. Server-side capabilities (APIs, databases, authentication, integrations) are out of scope; every item below can be simulated in the front end unless stated.
Method: six read-only code audits (orders/approval, journey flow, validation, data consistency, documents/other journeys, role UI), plus an earlier role-access audit. Findings come from reading source, not from running every role in a browser.

Status key: **Fixed** (changed and covered by tests), **Open** (not yet changed).
"Unchanged" lists what the fix must not touch.

---

## A. Already fixed in this engagement

| Area | Change |
|---|---|
| Draft orders | Hidden from roles that cannot create connections (Manager/Approver): Orders lists, filters, Customer 360, Global Search, tasks, dashboard tile, order/task detail links. |
| My Orders / Pending Approval | My Orders = own orders that are not awaiting approval. Pending Approval = own orders awaiting another role. "Submitted for Approval" is not a My Orders status. The creator can always open their own order. |
| Documents | ID scans (both sides), office ID, CAF signature, signed paper CAF copies, additional documents, exception/representative documents carry a `fileId` into `order.attachments`; the approval Attachments tab shows the real file (image/PDF/download). Missing-Information resubmit keeps files. |
| Route access | 12 workspace routes now require their grant ("No Access" otherwise). |
| Navigation / dashboard | Sales/Support/Orders/Leads in the rail only with the grant; dashboard shortcuts, cards and tiles only for roles holding the backing grant; Create Ticket / Start a Lead need Create level. |
| Role actions | Customer 360 edit needs Edit-level grant; Pay Now needs billing Edit; Create Ticket needs tickets Create; walk-in queue widgets only for queue roles; bell only with capability; ticket actions, bulk actions, lead actions and port-in cancel gated by level; Approval Queue tabs only with the grant; task detail checks assignment. |
| New this round | MNP, Fixed Activation and Pre-to-Post orders now carry the signed CAF, paper copies and additional documents (D1). "Missing Information"/"Returned"/"Resubmitted" show amber (OA-10). Orders in Missing Information still hold their line against line caps (OA-09). Created records whose first `...Id` key is a shared foreign key no longer vanish on reload (DC-02). Start Another Journey opens the target journey fresh for the identified customer (FJ-01). |

---

## B. Order lifecycle and approval

**OA-01 (High, Fixed) Approval did not fulfil the order.** Now `fulfilOrder` (src/engines/orderOutcome.ts) runs on approval; see section H.
- Current: Approve only sets `orders.status` (to `nextStatusOnApproval ?? 'Complete'`, which no submitter writes). SIM rows stay "Submitted for Approval"; held prepaid orders skip activation; family/fixed lines stay "Pending Approval".
- Expected: approving a held order runs the same fulfilment as the direct path (assets Active, SIM Active, balances, family line Approved).
- Roles: Back Office Fulfilment, Sales/Store Manager, Collection Team approvers; agents; Customer 360 viewers.
- Where: `OrderApprovalDetail.tsx:803-830`; `submitNewConnectionOrder.ts:287,375`; `submitPrepaidOrder.ts:180,229`.
- Rule: a held order that is approved is fulfilled as if never held.
- Change: factor each submitter's fulfilment into a function, call it from approve() by order type.
- Unchanged: authority checks, activity logging.

**OA-02 (High, Fixed) Approved MNP order never went to NPAS.** Held MNP keeps `mnp-portin-orders.orderStatus = Submitted` forever while the order shows Complete. Expected: approval moves it to Pending NPAS Approval with reference/deadline/history; rejection marks the port request Rejected/Cancelled. Where: `submitMnpOrder.ts:130,182-190`, `OrderApprovalDetail.tsx:809`. Change: run the simulated NPAS submit on approve; mirror on reject.

**OA-03 (High, Fixed) Reject left resources reserved.** Rejection sets status only; SIM, number, family-line and MNP records stay held. Expected: release the SIM/number, mark child lines Rejected/Cancelled. Where: `OrderApprovalDetail.tsx:843-858`.

**OA-04 (High, Open) SIM Swap has a weaker, separate lifecycle.** No `createdBy`/customer/approver role/activity; terminal strings differ ("Approved/Completed", "Cancelled" vs "Complete", "Rejected"); no self-approval block; approval does not replace the SIM on the line; creator not notified. Where: `NewSimSwapWizard.tsx:121-130`, `SimSwapQueueScreen.tsx:96-113`.

**OA-05 (Medium, Open) No creator cancel/withdraw by status.** Expected: the creator may cancel own Submitted / Missing Information orders (status Cancelled, activity, release resources); approvers cannot; terminal statuses read-only; Rejected offers a redo/copy.

**OA-06 (Medium, Open) Reject captures no reason code; no Return action.** `reject-reasons` are loaded but only free text is collected; `rejectReasonCode`/`returnReasonCode` are read but never written. Expected: mandatory reason code + comment, shown to the creator.

**OA-07 (Medium, Open) Approval routing differs between journeys.** The same trigger (manual ID, under-18) routes to Store Manager in postpaid/prepaid but Back Office Fulfilment in fixed line; the matrix lacks several order types the submitters write; an unknown type is open to any holder of the grant. Change: one shared routing function.

**OA-08 (Medium, Open) Pre-to-Post is stored as "Plan Change".** Cannot be told apart in lists/matrix. Expected: its own order type and matrix row.

**OA-09 (Medium, Fixed)** Missing Information orders now hold their line against caps.

**OA-10 (Low, Fixed for tone)** Status colours aligned. Still open: normalising terminal strings across journeys ("Approved/Completed" -> "Complete").

**OA-11 (Low, Open)** Resubmitted orders keep `approvalStatus = Resubmitted`; legacy "Rejected - Correction" resubmits without a mandatory comment.

Checked OK: authority engine (status, Approve grant, self-approval, role match), double-click guard, Missing-Information reassignment and creator-only resubmit, queue/My Orders/Pending Approval share one status constant.

---

## C. Journey flow, navigation and state

**FJ-01 (Medium, Fixed)** Start Another Journey from Recommended Offers now starts fresh for the identified customer.

**FJ-02 (Medium, Open) Resuming a draft rewrites the saved step to step 0.** `useDraftStepSync` writes on mount before the resume jump. Change: skip the write while the resume target is pending. Unchanged: eligibility is re-judged on resume.

**FJ-03 (Medium, Open) Changing the customer ID on Customer Verification leaves dependent state stale** (product, address, billing, offer, CAF/payment, `maxStepReached`). Change: on an identity change at step 0 with progress beyond it, unset the product-owned keys and progress.

**FJ-04 (Medium, Open) Fixed-line connection-type change does not pull progress back**; home-only keys (`iptv`, `extenders`, `addonTerms`, `addonDiscounts`, `activationMode`) are missing from `PRODUCT_OWNED_KEYS`. Rail shows later steps as done with their values deleted.

**FJ-05 (Medium, Open) Service-change line change is a partial reset** (`resetChoices` clears 3 keys). Change: reuse the full reset and lower progress.

**FJ-06 (Low-Medium, Open) Back to Check RFS loses the chosen offer** and releases the journey draft.

**FJ-07 (Low, business decision)** Browser Back leaves the journey (the leave prompt covers it); reload keeps state. Confirm this equals production.

---

## D. Validation and business rules

**V-01 (Medium, Open) ID number format is never validated.** Expected (contact-validation business rules): QID 11 digits, Passport 4-20 alphanumeric, GCC ID 8-20 numeric, Business ID 3-20; inline error before lookup. Where: `QidInput.tsx`, `useIdLookup.ts:303`, `NewCustomerDetailsForm.tsx:104`. Unchanged: scan/barcode flows, Diplomatic ID free-form.

**V-02 (Medium, Open, deliberate hold) New-customer ID expiry accepts past dates.** The eligibility gate already hard-stops expired IDs with a business-stop message, and demos may rely on reaching it. Needs a decision before adding a form-level block.

**V-03 (Low, Open) No QID vs date-of-birth consistency check.** The exact QID layout is not in the docs; confirm with the business.

**V-04 (Low, Open) Phone validators differ** (`prepaidOrderValidation` accepts landlines; others require 3/5/6/7). Use one validator and one message set.

Not reviewed: VAT/IBAN, address validation, appointment rules, Star-number reservation expiry, partial-payment limits, max-lines detail.

---

## E. Data consistency and persistence

**DC-01 (High, Fixed for postpaid, prepaid-held and instant fixed-line) New lines/SIMs never reached inventory.** No journey writes `installed-assets`, `sims` or `numbers` (except WFM serial check). Customer 360 Products & Services, line counts and available numbers never change after an order. Change: at submit write pending assets/number status; at approval activate. Unchanged: classification engines and the seeded inventory contract.

**DC-02 (High, Fixed)** Journal replay dropped created records with a shared foreign-key id.

**DC-03 (Medium, policy)** Mock writes live in `sessionStorage` (lost on tab close); notification history is in memory only. Decide whether the demo should persist across tabs and keep the bell history.

**DC-04 (Medium, Open) IDs from `Date.now().slice(-6)` repeat every ~16.7 minutes; `create` has no uniqueness check.** Change: one `nextId(kind, prefix)` helper scanning the current max, and a duplicate check.

**DC-05 / DC-06 (Medium, Open) SIM swap and some journeys write no customer/agent fields and no activity row.** Every submitted order or request should write one activity and carry customer, account, createdAt, agent.

**DC-07 (Low-Medium, Open) Customer 360 is a one-time snapshot**; credit-limit, billing-profile and line edits from other components do not refresh it.

**DC-08 (Low, Open)** No Asia/Qatar time-zone handling ("today" is UTC); a few ad-hoc currency formats bypass `formatQar`.

**DC-09 (Low, Open)** Role switch purges only protected-segment data; the workflow-inbox "seen" set and non-protected drafts survive.

Checked OK: all writes go through the API layer; dashboard counts react to writes; sign-out clears `vfq-*` keys; balance/outstanding has one definition; duplicate submit guard.

---

## F. Documents and other journeys

**D1 (High, Fixed)** CAF/additional documents now reach MNP, Fixed Activation and Pre-to-Post orders.

**D2 (High, Open) SIM Swap uploads nothing.** The bank statement is a fake "Attach" button (a flag, no file); the QID images and signed form are dropped. Change: a real uploader with the supporting-document rules, attachments via `keepOrderFile`, shown to the approver.

**D3 (Medium, Open) Ticket attachments are metadata-only** (no validation, preview, remove, uploader).

**D4 (Low-Medium, Open) Files of an abandoned journey are never forgotten** (session store keeps them).

**D5 (Medium, Open) Upload rules are not applied uniformly** (ticket uploader and SIM-swap statement bypass `UPLOAD_RULES`).

**D6 (Medium if mandated, Open)** KID-in-use Tenancy Document is only a "to collect" list, not an upload.

**D7 (Low, Open)** MNP donor form is data only; "(signed)" is hard-coded.

Not verified: Customer 360 uploads, eSIM/device scan files, eligibility/approval/confirmation parity for service-change, family, TON and lead journeys.

---

## G. Persona/role and conditional UI (beyond section A)

**P-01 / P-02 (High / Medium, Fixed).** Dashboard cards and tiles are filtered by the grant behind the records they count, and a tile or shortcut into `/mobile`, `/fibre-home` or one of their categories is offered only to a role holding a journey grant there (`pathAllowedFor`). Test: `tests/roleScoping.test.mjs`.

**P-03 (Medium, Fixed)** Create Ticket / Start a Lead need Create level.

**P-04 (Medium, Open)** `/start-connection` requires the postpaid grant, so Direct Sales (fixed-line/FWA wizards only) gets "No Access" and no dashboard New Connection. The hub should open on any one new-connection grant and list only granted journeys.

**P-05 (Medium, Open)** "My Tickets" uses the constant `'Current Agent'` for every role. Use the signed-in agent id and seed tickets per agent.

**P-06 (Medium, Open)** Lead scopes My/Team/All all return every lead. Filter by owner; All only for oversight roles. Needs seed owners.

**P-07 (Medium, Open)** View-level journey cards show "Start now" and some landing screens have write buttons with no level check (WFM serial check Submit, Number Management Start/Release). Add a minimum level per journey.

**P-08 (Low)** Telesales 360 layout buttons ungated (layout currently unused).

Role audit items deliberately left (decisions needed): Bill Formatter has no feature key (visible to nearly all roles); Global Search shows a nameless "Restricted Customer" hit for protected segments; ticket notes/attachments for View-only roles not gated.

---

## Suggested order for the remaining work

1. OA-01/02/03 + DC-01 (approval fulfils/releases and inventory updates): one shared "apply approval outcome" function per order type.
2. OA-04, D2, DC-05/06 (SIM swap brought to the same lifecycle, documents and activity).
3. OA-05/06/07/08 (cancel, reject reasons, one routing function, distinct migration type).
4. FJ-02/03/04/05 (state reset and resume correctness).
5. P-04/05/06/07 (hub grants, real agent identity, lead ownership, level-aware cards).
6. V-01/V-04 (ID/phone validation) once the format rules are confirmed.

---

## H. Order outcome (OA-01, OA-02, OA-03, DC-01)

One module, `src/engines/orderOutcome.ts`, now writes what a decision does to the records behind an order; the direct path, approval and rejection all use it.

- `fulfilOrder`: **New Postpaid** writes the installed asset (Customer 360 Products & Services) on the account of the billing profile, assigns the number, marks the SIM issued, activates Multi-SIM lines. **New Prepaid** (held) writes each line's asset and balance, assigns numbers, issues SIMs. **MNP** sends a held request to NPAS (reference, deadline, history, notification); the order moves to Pending NPAS Approval, not Complete. **Fixed line** with Instant Activation writes the connection; a booked installation waits for the engineer.
- `releaseOrder` (on reject): Multi-SIM lines Rejected; prepaid SIMs back to stock; held MNP request Cancelled with the SIM released; fixed-line installation appointment cancelled.
- The postpaid direct path (not held) and instant fixed-line direct path call `fulfilOrder` at submit; prepaid's direct path already wrote its assets.
- Safe to run twice; no connection is written when the account cannot be resolved (unknown stays unknown).
- Tests: `tests/orderOutcome.test.mjs`.

Still open in this area: pre-to-post and service-change orders change the line through the existing `applyLineChange`; a reserved number is not held at number selection (only `ReserveNumberWizard` reserves); SIM Swap (OA-04); creator cancel (OA-05).
