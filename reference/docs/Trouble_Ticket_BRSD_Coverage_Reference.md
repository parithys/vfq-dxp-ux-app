# Trouble Ticket BRSD coverage (TT-001-*), as built

Source: `TT-Requirements.xlsx`, sheet `04_Requirements` (54 requirement rows, 16 sections; content identical to the BRSD audit workbook's sheet). Status is what the code does today, checked against the code and, where marked, in the running app. Nothing is listed as done unless it is.

Statuses: **Done** (the stated behaviour exists) · **Partial** (some of it) · **Not built** (buildable here, not yet built) · **Blocked** (needs a system or backend the app does not have) · **Decision** (the BRSD leaves a rule "configurable" or undefined, so building it would mean inventing it) · **Not checked** (not audited line by line yet).

## #01 Customer verification
| ID | Status | Note |
|---|---|---|
| CAV-01 Retail manual verification | Not checked | Customer 360 has identity details on screen; no verification record or gate on tickets was found. |
| CAV-02 Care security questions | Not built / Decision | Question sets, order, mandatory flags and "Y times" are configurable and not defined. Business rules mention security questions; no UI. |

## #02 Interaction closure and ticket creation
| ID | Status | Note |
|---|---|---|
| CRE-01 Smart search | Partial | Keyword search of the Query Issues with matching categories (01.1-01.3); browse the hierarchy Category > Service Type > Issue when the box is empty (01.4); service type selection (01.7); account values in Preview Details (01.8); the search, chosen issue, line and browse path are kept per customer while the agent is in another view, and cleared when a ticket is raised or the interaction closed (01.10, tested live). Still not built: interaction type / topic / sub-topic stamped on an interaction (01.5, no interaction record), Sprinkler inputs (01.6) and AMS/BNG/IN fetch (01.9), which are Blocked. |
| VEW-01 Auto-closure of interaction | Blocked | No interaction record exists to close; X days is not defined. |
| CRE-02 Close interaction / create ticket | Partial | Close Interaction and Create Ticket exist; the link to the interaction is an activity reference (`ACT-nnnnn`) carried onto the ticket, not a stored interaction. |

## #03 Duplicate check
| ID | Status | Note |
|---|---|---|
| CRE-03 Creation, categorisation | Partial | Classification, auto-fill and link done on the Create Ticket page. Copying "troubleshooting steps and network details" (03.3, 03.6) is the preview description only; network details are Blocked. |
| ASC-01 Prevent duplicates | Partial | Open duplicate blocks creation and shows the ticket; reopenable match shown. Reopen/edit options by role are on the ticket (Reopen within 7 days). Escalate on the ticket now takes a sub-reason. |

## #04 View, modify, save
| ID | Status | Note |
|---|---|---|
| VEW-02 View detailed ticket | Partial | Detail view opens after creation. Fetching network details (02.2/02.3) is Blocked. |
| CRE-04 Manual fields | Done | Editable classification, description, actual issue; derived fields read-only. |
| CRE-05 Multiple MSISDN | Done | Several lines, search, bulk add. Which TT categories allow it is Decision (allowed for all). |
| CRE-06 Submit | Partial | Auto-save and mandatory-field submit done. Status/sub-status "as configured" (06.3) and mandatory attachment by type/area (06.4) are Decision. |
| CRE-07 Priority matrix | Partial | Priority is derived from the customer segment (the app's existing placeholder, not the configurable matrix); the matrix and its role-based configuration are Decision. |
| CRE-08 Severity | Partial | Derived from the workbook's severity per issue / area / sub-area; no configuration screen. |
| CRE-09 Fetch network details | Blocked | Needs network APIs. |
| CRE-10 ITSM incident | Blocked | No ITSM integration. |

## #05 Assignment
| ID | Status | Note |
|---|---|---|
| ASG-01 Auto-assign to queue/users | Partial | Queue by the workbook's routing rules; no skill/availability/language matrix, no configuration. |
| ASG-02 Generic queue fallback | Done | Unmatched goes to the generic Complaints Team queue. |
| ASG-03 Assign next ticket | Partial | Assign Next Ticket to Me on the dashboard, by priority then oldest; the agent-to-queue mapping and priority matrix are Decision. |
| ASG-04 View/edit/self-assign | Partial | Assign to Me exists; "edit only when owner" and queue membership are not enforced. |
| ASG-05 Bulk assign | Partial | Bulk assign to me and bulk close; bulk to another queue/user not built. |
| ASG-06 Supervisor cross-group assignment | Partial | Queue reassignment by supervisors; reassignment to a user not built. |
| ASG-07 Status on assignment | Decision | The app's statuses (Not Solved / Assigned) stand in for Submitted/Unassigned and In Progress/Assigned; there is no sub-status. |
| ASG-08 Receive assignment | Not built | Appears in My Tickets; no notification (no agent inbox exists). |
| ASG-09 Correction and reassignment | Not built | |
| ASG-10 Ticket rejection | Not built | Needs the Rejected status and its notifications. The approval-queue "Reject" is a different, approver action. |
| ASG-11 Ticket return | Not built | Needs the Returned status, SLA pause and return/resume dates. |
| ASG-12 Team name | Not built | |

## #06 Investigation (resolution, notes)
| ID | Status | Note |
|---|---|---|
| RES-01 Reopen | Partial | Reopen with a reason within 7 days; re-running assignment on reopen is not built. |
| RES-02 Cancellation | Partial | Cancel exists (with a reason); cancel-before-submit by auto-expiry after X days is Decision. |
| RES-04 Notes | Done (new) | Notes without changing the owner; a note by a non-owner is recorded on the ticket for the owner (no agent inbox exists, so no separate notification). |
| RES-03 Auto-closure after X days | Decision | X not defined. |

## #07 Audit trail, #14 Logs
| ID | Status | Note |
|---|---|---|
| AUD-01 Audit trail | Done (new) | Recorded and viewable by role; export to CSV added. |
| AUD-02 Logs of modification | Partial | Audit trail and activity log record changes; "specific fields (configurable)" not defined. |

## #08 Activities
| ID | Status | Note |
|---|---|---|
| VEW-03 Create/associate activity | Partial | Activities can be created on a ticket; linking an interaction activity to an ongoing ticket is not built. |
| VEW-04 View activities | Done | Activities tab. |
| VEW-05 Callback activity | Done (new) | Date, time, status (Scheduled / Done / Attempted / Missed); status changes recorded; another callback is another activity. Dashboard counts done / pending / missed. |
| RES-04 Prevent closure with an open activity | Done | Complete is blocked while an activity is open; Close then runs on a Completed ticket. |

## #09 Customer communication
| ID | Status | Note |
|---|---|---|
| NOT-01 Automatic notifications | Partial | Records are written for escalation and closure (survey); each carries its event, channels and audiences from `public/config/notification-config.json`. Real SMS / email delivery, and triggers beyond escalation and closure, are Blocked / not built. |
| NOT-02 Manual SMS | Partial | Template search, recipient choice (primary contact, secondary contacts, the ticket's service numbers, any mobile line of the customer) and send exist. The language is the customer's preferred one, English when none. Notification Contact of the Account / Service, End User of the Service and Calling MSISDN are listed in the configuration with `dataAvailable: false` - the records hold no such number. Role-based template editing is not built. |
| NOT-03 Notification template configuration | Partial | Channels (SMS, Email, In-System Notification), languages, customer recipients and, per trigger event, channels / audiences / recipients / template are configuration (`notification-config.json`, checked by `validateNotificationConfig`). There is no screen to edit it, and the creation-channel condition is carried but only "Any" is configured. |
| NOT-04 Notification transaction | Not built | A sent notification does not create an interaction activity. |

## #10 Escalation
| ID | Status | Note |
|---|---|---|
| ESC-01 Auto escalation | Partial | Auto-escalation on SLA breach exists; configurable thresholds, levels, contacts, pause, email-response capture are Decision / Blocked. |
| ESC-01 Manual escalation | Partial (improved) | Reason from the list or typed, plus an optional sub-reason. The status restriction list ("not Rejected/Resolved/…") is not applied as Rejected/Returned do not exist. |

## #11 Resolution
| ID | Status | Note |
|---|---|---|
| RES-05 Resolution fields | Partial | Resolution code and hashtags; root cause, resolution category/sub-category hierarchy and team-limited actual-issue list are not built (no hierarchy is defined). |
| RES-06 Bulk change / export | Partial | CSV export of the filtered list and bulk assign/close; bulk field change with overwrite/append rules not built. |

## #12 Feedback (CSA)
| ID | Status | Note |
|---|---|---|
| CSA-01 Trigger survey | Partial | A survey record is written on closing; the BRSD says on Resolved. Survey system is Blocked. |
| CSA-02 Eligibility and exclusions | Not built | Segment exclusions and blank-field rules are configurable and not defined. |

## #13 SLA
| ID | Status | Note |
|---|---|---|
| SLA-01 | Partial | Target, due time, time left, RAG, breach shown from BR-349. Configurable SLA matrix, per-team time, reopened-cycle reporting are Decision. |

## #15 Channel creation
| ID | Status | Note |
|---|---|---|
| CRE-11 | Blocked | Needs channel integrations. |

## #16 Dashboard and reporting
| ID | Status | Note |
|---|---|---|
| VEW-06 Agent dashboard | Partial | See the dashboard section of the implementation report: counts, views, filters, SLA, queue workload, productivity (closed counts), callbacks. Team average, KB/notice board, outages are Blocked/Decision. |
| VEW-07 Management dashboard | Partial | Overall counts, workload by agent, trends, top issues. Quality compliance, login times, segment/product breakdowns are not built. |
| VEW-08 Reporting | Partial | CSV export, top issues/resolutions, 90-day repeat count. Templates, Excel/PDF export, AI analytics are Not built / Blocked. |

## Conflicts with the older BRSD the existing screens were built from
- Attachments: a 5-file cap (placeholder) — removed; the BRSD allows any number.
- Reopen returns to `Not Solved`; the BRSD also re-runs assignment.
- Survey is triggered on `Closed`; the BRSD says on Resolved.
- Statuses `Not Solved / Assigned / Solved / Completed / Closed` do not match the BRSD's Submitted / In Progress / Resolved / Rejected / Returned. Replacing them would touch the dashboard, SLA, notifications and tests, and the BRSD says the values are configurable; this needs your decision before it is changed.
