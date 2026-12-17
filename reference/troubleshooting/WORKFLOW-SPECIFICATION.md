# Ticket Management Workflow Specification

## Proposed lifecycle

New → Assigned → In Progress → Resolved → Closed. In Progress can transition to Pending Customer, Pending Internal Team or Escalated when appropriate, then return to In Progress. Reopened tickets return to In Progress. Cancellation is an explicit exceptional termination; proposed eligibility must be validated. Do not implement unrestricted status editing. The precise status enums and permissions should align with existing DXP.

The following transitions and acceptance checks are proposed for the standalone demo. They are not confirmed production policies. Keep mandatory evidence from raw guide templates and validate exceptions, permissions and SLA behavior separately.

| ID | Workflow | Proposed actor | Entry / precondition | Proposed action and outcome | Acceptance check |
|---|---|---|---|---|---|
| WF-01 | Create Ticket | Care agent | Unresolved or authorized review path; source template valid | Create New ticket, snapshot diagnostic evidence and routing | One stable local ID; required fields validated; no live dispatch |
| WF-02 | Assign Ticket | Queue manager / authorized agent | New, or approved queued unassigned record | Select eligible mock queue and owner; Assigned | Owner and assignment timestamp saved and audited |
| WF-03 | Reassign Ticket | Supervisor / queue manager | Assigned or active ticket | Transfer owner or queue with reason; preserve status unless approved rule says otherwise | Previous and new assignment logged |
| WF-04 | Investigate Ticket | Technical/back-office agent | Assigned | Start investigation; In Progress; review evidence | Investigation event and state persisted |
| WF-05 | Update Ticket | Assigned agent | Active ticket | Add permitted findings, comments, local attachment references and activities | No unauthorized field or status edits; history recorded |
| WF-06 | Request Information | Assigned agent | In Progress; insufficient evidence | Record request and responsible party; Pending Customer or Pending Internal Team | Pending reason and follow-up recorded |
| WF-07 | Put Ticket on Hold | Assigned authorized agent | In Progress; dependency unresolved | Record reason, dependency and appropriate pending status | Active work paused; no invented SLA pause policy |
| WF-08 | Resume Ticket | Assigned agent | Pending dependency addressed | Record evidence; In Progress | Reason and resumed timestamp retained |
| WF-09 | Escalate Ticket | Agent / supervisor | In Progress or eligible pending case | Record reason, target queue and responsible owner; Escalated | Escalation event retained; explicit return-to-work action |
| WF-10 | Change Priority | Supervisor / authorized role | Active ticket | Set approved priority with rationale; keep state | From/to priority, actor and timestamp logged |
| WF-11 | Resolve Ticket | Technical/back-office agent | In Progress; resolution evidence available | Record corrective action; Resolved | Cannot resolve with blank required resolution evidence |
| WF-12 | Validate Resolution | Care/technical agent | Resolved or confirmation requested | Record customer/system verification; if unsuccessful return to review under approved rule | Verification status and evidence retained |
| WF-13 | Close Ticket | Authorized agent | Resolved; required validation complete | Confirm closure; Closed | Closing record and validation visible; no silent deletion |
| WF-14 | Reopen Ticket | Care/authorized agent | Resolved or Closed; issue recurrent/persists | Reason and evidence; In Progress | History retained; new event rather than overwrite |
| WF-15 | Cancel Ticket | Supervisor/authorized agent | Invalid or incorrectly created ticket; eligible state confirmed | Cancel with recorded reason; Cancelled (proposed) | Retain record and history; no hard deletion |
| WF-16 | Link Duplicate Tickets | Assigned agent / supervisor | Existing distinct related tickets | Link IDs with reason; preserve both unless approved closure rule exists | Prevent self-link; both references visible |
| WF-17 | Customer Follow-up | Care agent | Active case or permitted closure follow-up | Record mock callback commitment and outcome; no external communication | Date/time, notes and outcome stored locally |
| WF-18 | SLA Management | Queue manager / supervisor | Active ticket | Calculate against approved local mock SLA rules; highlight due/breached; log escalation | Deterministic time-based result; thresholds clearly simulated, no unapproved policy |

## Priority
P0: Troubleshooting + WF-01, WF-02, WF-04, WF-05, WF-11, WF-12, WF-13. Validation is explicitly included in the essential resolution flow.
P1: WF-03, WF-06, WF-07, WF-08, WF-09, WF-14, WF-18.
P2: WF-10, WF-15, WF-16, WF-17 (priority, cancellation, duplicate linking, follow-up). The placement of request-information, validation, and cancellation has been proposed to make all 18 IDs explicit; confirm sequence before coding.

## Shared transition rules
Use one state reducer / pure transition validator. Validate allowed current status, role and required action inputs; reject illegal transitions without changing state. Create immutable activity entries with action, actor, timestamp, prior/post state, reason and evidence (mock). No direct editing of generated diagnostic output. Persist local ticket state after accepted transitions. Support an explicit review path if no business rule is available; do not guess production routing, SLA targets, or escalation rules. All notification and assignment actions remain local simulations.
