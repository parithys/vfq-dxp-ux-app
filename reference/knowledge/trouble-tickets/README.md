# Trouble Ticket categorization knowledge base

Source of truth: `Ticket Type Categorization_DRAFT.xlsx` (Vodafone Qatar, `01 User Journeys/04 Trouble Tickets`). The workbook's SHA-256 is
recorded in each JSON file's `meta`. Everything here is **generated** by `reference/scripts/build_trouble_ticket_kb.py`; do not hand-edit.

```
python3 reference/scripts/build_trouble_ticket_kb.py "<path to xlsx>"           # regenerate
python3 reference/scripts/build_trouble_ticket_kb.py "<path to xlsx>" --check   # re-read the workbook, list every difference
```

## Fidelity rules
- Values are copied verbatim: no trimming, renaming, case-folding, typo fixes or defaults. A blank cell is `null`; `N/A`, `#N/A`, `Any` / `any` stay as written.
- Every record carries `sourceRow` (and the sheet is named), so it traces back to a cell.
- Relationships are only those the workbook states: columns of the same row, merged header cells, and the 120 cell comments (author and timestamp kept).
  Nothing is inferred; oddities are listed in `dataQuality` as observations, uncorrected.
- `--check` re-reads every sheet independently and fails on any missing or differing cell, comment, LOV value or row. It was negative-tested by altering one value.

## Files
| File | Contents (workbook sheet) |
|---|---|
| `ticket-categorization.json` | `issues` (all 348 rows, 19 columns + cell comments; sheet `List of Issue,SLA,LOV`), `ticketTypeLov` (`Validation Values`), `actualIssueLov` (hidden `Actual Issue`), `distinctValues` per column, three `hierarchies`, `dataQuality` |
| `ticket-details.json` | `ticketTypeVsDetailsView`, `ticketTypePreviewDetails` (Y/N matrix), `autoFetchRequirements` (requirement, process, FR-01..08, MAP-01..12, majority note), `fixedFiveGDetailsBySummary` (hidden `Sheet1`) |
| `ticket-volumes.json` | hidden `Sheet2`: ticket counts per Summary / Sub-Summary / Source / Area / Sub-Area |
| `issue-catalogue.md` | readable per-category tables of all issues, with a category × service-type summary |
| `details-and-auto-fetch.md` | readable details view, applicability matrix, Fixed/5G table, auto-fetch rules |

## How the data is organised (as the workbook states it)
- **Ticket type = `Query Category`** (main sheet col A). The sheet `Validation Values` is the ticket-type list of values.
- **Query Service Type** (col B) qualifies it: `Mobile Complaints`, `Mobile Requests`, `Fixed/5G Complaints`, `Fixed/5G Request`, `Any`.
  The pair (Query Category, Query Service Type) is the key the details view and the auto-fetch rules (MAP-xx) use.
- **Query Issue** (col C) is the selectable issue under that pair; **Summary → Sub-Summary** (cols D, E) and **TT Category → Area → Sub-Area** (cols J, K, L) are the
  ticket classification fields each issue maps to; `hierarchies` holds all three trees (leaves are `sourceRow`s).
- Severity (`primarySeverity1`, `severity2`, `severity2Comments`), `source`, routing (`serviceType`, `segment`, `nationality`, `language`, `routingLogic`, `queue`) and
  `actualIssue` are per-issue attributes, as in the sheet.
- Comments on `ttCategory`, `area` and `subArea` cells ("New TT Category to be Created", "New Sub-Area LOV to be created", "ICT Complaints Category to be introduced",
  "New Requirement to give option to fetch or enter Outlet/User ID", ...) are in each issue's `cellComments` keyed by column header; they mean the value does not exist in the
  ticketing system yet, per the comment author.

## Observations the workbook leaves open (not resolved here)
- The ticket-type LOV spells one value `Digital Related (eshop, App, Non-Telco)`, while the main sheet and details sheets say `Digital & eShop Related`; the LOV also has `TBC`.
- `Mobile/Fixed/5G Complaints` exists only in the details view (Billing & Payment); the main sheet lists those issues under `Mobile Complaints`.
- `Fixed/5G Request` (singular) in the main sheet vs the downstream `public/config/query-issues.json`, which writes `Fixed/5G Requests`.
- Details-view source paths marked `TBC` or `New Requirement` in the preview matrix have no defined source yet.
- Duplicate issue names, stray trailing spaces, `#N/A` values and `Any`/`any` casing: see `dataQuality`.
- `Ticket Type vs Details View` and `Sheet1`/`Actual Issue`/`Sheet2` are hidden sheets in the workbook; the file is a DRAFT.

## Relationship to the app
Chain: workbook -> this knowledge base -> `public/config/query-issues.json` (`reference/scripts/build_query_issues.py`, which reads this folder, never the workbook).
`tests/queryIssuesConfig.test.mjs` fails if the config drifts from this folder (issue values and order, comments, preview fields per Details view, MAP rule ids and counts,
service-type spellings). To take a new workbook draft: run `build_trouble_ticket_kb.py <xlsx>`, then `build_query_issues.py`, then `npm test`.

Reconciled on 2026-12-07 (the config had drifted from the current draft):
- Three issue names read "Ooredoo" in the workbook, the config had "Other Operator" (rows for Can't Make / Can't Receive Calls and Landline Issue - FNP).
- `Fixed/5G Request` is the workbook's spelling; the config and `queryFlowModel.ts` used `Fixed/5G Requests`.
- Preview fields came from the applicability matrix, which disagrees with the Details view / Auto-Fetch rules in 8 of 13 combinations; they now come from the Details view
  (whose counts equal the MAP-xx field counts; the sheet says the MAP rule is the controlling requirement).
- Previously dropped and now kept: `N/A` values, Severity-2, Source, routing columns, the 120 cell comments, the source row. Screens read `N/A` through `meaningful()`.
- `#N/A` Area values used to flow into the ticket's area text; they are now treated as "no value".
- Kept, flagged `actualIssueBasis: 'name-equals-list-value'`: 49 issues whose Actual Issue cell is blank but whose name equals a value of the Actual Issue list.
  This is the earlier behaviour, not something the workbook states; remove it if the workbook should be taken literally.
- Preview fields with no source in the customer record still show "Not on file" (e.g. Mesh Count, Bell Notification, Device Version, Recent OOB charge).
