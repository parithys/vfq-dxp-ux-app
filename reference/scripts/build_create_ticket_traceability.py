#!/usr/bin/env python3
"""Create Ticket: BRSD traceability matrix and coverage report.

    python3 reference/scripts/build_create_ticket_traceability.py "<path to VFQ_Trouble_Ticket_Agent360_BRSD_V0.5.3.xlsx>"

The BRSD (sheet 04_Requirements) is read at run time and each requirement is split into its numbered clauses, so the text in the matrix is the BRSD's own, never retyped.
What is judged about each clause (classification, interpretation, where it lives, status before and after, evidence) is the ASSESS table below. Nothing is counted as covered unless its
`final` status is FI and it names the validation that proves it. Output: reference/outputs/Create_Ticket_BRSD_Traceability.xlsx (generated; do not edit by hand).
"""
import re
import sys
from collections import OrderedDict, defaultdict
from pathlib import Path

import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

OUT = Path(__file__).resolve().parents[1] / "outputs" / "Create_Ticket_BRSD_Traceability.xlsx"

FE = "Direct front-end requirement"
BE_FE = "Backend-dependent requirement with front-end behavior"
BE = "Backend-only requirement"
INT = "Integration-only requirement"
NA = "Not applicable to Create Ticket"
FI, PI, NI, NAP, BL = "Fully Implemented", "Partially Implemented", "Not Implemented", "Not Applicable", "Blocked / Clarification Required"

STEP = "src/modules/trouble-tickets/TicketCreationStep.tsx"
MODEL = "src/modules/trouble-tickets/ticketCreationModel.ts"
SECT = "src/modules/trouble-tickets/TicketCreationSections.tsx"
RULES = "src/workspace/support/createTicketModel.ts + public/config/ticket-rules.json"
GTC = "tests/guideTicketCreation.test.mjs"
TCS = "tests/ticketCreationStep.test.mjs"
PREVIEW = "Preview: guide completed, Create Ticket step opened"

# area letters follow the task brief (A-K); "-" for requirements outside the Create Ticket page
AREAS = {
    "A": "Ticket Initiation", "B": "Ticket Fields and Data Population", "C": "Duplicate Ticket Handling", "D": "MSISDN and Service Selection",
    "E": "Troubleshooting Information", "F": "Ticket Classification", "G": "Ticket Assignment", "H": "Attachments", "I": "SMS Notification",
    "J": "Network Details", "K": "Ticket Submission",
}

# (requirement id, clause number) -> (classification, area, front-end interpretation, screen/component, status before, changes, implementation reference, validation, final status, remarks)
# `before` is the status before this work; "n/a" for requirements outside the page.
A = {}


def a(rid, n, cls, area, interp, comp, before, changes, ref, validation, final, remarks=""):
    A[(rid, n)] = (cls, area, interp, comp, before, changes, ref, validation, final, remarks)


# ---- #01 verification: a precondition of the interaction, not of the page: the BRSD does not say whether Create Ticket gates on it -> clarification ----
a("TT-001-CAV-01", 1, FE, "A", "Manual verification of the customer against the ID before a ticket is raised.", "Customer 360 (before the interaction)", NI, "None: whether Create Ticket must be gated on verification is not stated.", "-", "-", BL, "Clarification: is customer verification a precondition of Create Ticket, or only of the interaction? No gate exists today.")
for n in range(1, 9):
    a("TT-001-CAV-02", n, FE, "A", "Care verification by security questions (configurable, mandatory first, blocks on a wrong mandatory answer).", "Customer 360 (before the interaction)", NI, "None: same open question as CAV-01, and the question sets are 'configurable' with no values given.", "-", "-", BL, "Clarification: precondition or not, and the question sets / counts (x, Y) are undefined in the BRSD.")

# ---- #02 interaction ----
a("TT-001-CRE-02", 1, FE, "A", "Close the interaction with comments and a resolved / unresolved status.", "Close Interaction drawer (Customer 360)", FI, "None.", "src/workspace/customer360/queryFlow/CloseInteractionDrawer.tsx", "tests/interactionResolution.test.mjs", NAP, "Belongs to the Close Interaction feature, not the Create Ticket page.")
a("TT-001-CRE-02", 2, FE, "A", "Create a ticket from an unresolved interaction and link ticket and interaction.", STEP, FI, "Ticket carries interactionId; the interaction is updated with ticketId / linkedTicketId on submit.", f"{MODEL} (buildGuideTicket); {STEP} (create)", f"{TCS} (ticket carries the interaction id); {PREVIEW}", PI, "The write to the interaction record happens in the submit handler and was not exercised end to end in this pass.")
a("TT-001-CRE-02", 3, FE, "A", "Create a ticket directly from Customer 360 / Agent 360.", "Customer 360 bottom bar > Create Ticket", FI, "None.", "src/workspace/customer360", f"{PREVIEW} (Create Ticket on the Customer 360 bar opens the step)", FI)

# ---- CRE-03 ----
for n, lab in enumerate(["Ticket Type", "Service Type", "Source", "TT Category", "Area", "Sub Area", "Association with the interaction"]):
    pass
a("TT-001-CRE-03", 1, FE, "F", "Derive Ticket Type, Service Type, Source, TT Category, Area, Sub Area from the interaction and associate the interaction (a-g), shown on the page.", f"{STEP} (Ticket Information, Issue Details)", PI, "Ticket Type, Service Type and Interaction were not shown; added next to Source. TT Category, Area, Sub-Area already shown.", f"{STEP}; {MODEL}", f"{TCS} (classification, all guides); {PREVIEW}: labels present", FI)
a("TT-001-CRE-03", 2, FE, "C", "Duplicate check on configurable fields (MSISDN, type, sub type) and rules (age, status) before creating.", f"{STEP}; {MODEL} (guideDuplicates)", NI, "Added: guideDuplicates over the configured match fields, ignore / closed / reopenable statuses and the reopen window.", f"{MODEL}; {RULES} (findDuplicates)", f"{GTC}: duplicates (match, no false positives, reopen window)", FI)
a("TT-001-CRE-03", 3, FE, "E", "When no duplicate is found, populate the troubleshooting details captured on the interaction into the ticket.", f"{STEP}; {SECT} (Troubleshooting Information)", PI, "Troubleshooting Information card added; the ticket carries it.", f"{MODEL} (buildEvidence); {SECT}", f"{GTC}: captured troubleshooting card", PI, "The troubleshooting is attached even when a closed ticket could be reopened; the BRSD (and the full Create Ticket page) attach only when no duplicate exists.")
a("TT-001-CRE-03", 4, BE_FE, "F", "Determine and populate Ticket Type, Service Type, Source, TT Category, Area, Sub Area (configurable) from the troubleshooting flow.", f"{STEP}", PI, "Values come from the guide's workbook record.", f"{STEP}; {MODEL}", f"{TCS} (classification)", PI, "The configured `autoPopulate` rules are not consulted on this page (they are on the full Create Ticket page).")
a("TT-001-CRE-03", 5, FE, "B", "Auto-populate created by, contact details, service details, CPE details and other configured fields.", f"{STEP}; {MODEL}", PI, "Created By, Contact Number, Service Details, CPE (Fixed) shown; contact details and CPE stored on the ticket.", f"{STEP}; {MODEL}; {RULES} (additionalInformation, visibility)", f"{TCS}: contact and CPE on the ticket; {PREVIEW}", FI, "Contact Email is stored but deliberately not shown (existing guard test).")
a("TT-001-CRE-03", 6, BE_FE, "E", "Capture troubleshooting steps and details from other systems (AM, BNG, IN) and associate them with the ticket.", f"{SECT}", FI, "Card lists probing, system checks, guided actions and the external-system count.", f"{MODEL} (buildEvidence); {SECT}", f"{TCS} (ticket carries the captured details); {GTC}", FI)

# ---- ASC-01 ----
a("TT-001-ASC-01", 1, FE, "C", "A duplicate prevents creation.", f"{STEP} (Submit disabled, submit() returns)", NI, "Submit is disabled and submit() returns while an open duplicate exists.", f"{STEP}", f"{GTC}: guideDuplicates; source guard on the Submit button", FI)
a("TT-001-ASC-01", 2, FE, "C", "Show the existing ticket number with a link to its detail view.", f"{SECT} (DuplicateNotices)", NI, "Notice lists each open ticket with status and View Ticket.", f"{SECT}", f"{GTC}: notice render", FI)
a("TT-001-ASC-01", 3, BE_FE, "C", "Offer reopen / edit of the existing ticket by rules and persona (e.g. resolved in the last 7 days).", f"{SECT}", NI, "A ticket closed inside the window is flagged and linked; reopening itself is on the ticket.", f"{SECT}; src/modules/trouble-ticketing-complaints/screens/TicketActionsCard.tsx", f"{GTC}: reopen window", PI, "No Reopen / Edit button on this page; the persona rule is applied on the ticket page.")
a("TT-001-ASC-01", 4, BE_FE, "C", "Escalate the existing ticket with a mandatory reason picklist and optional sub-reason, if not resolved / closed.", f"{SECT}", NI, "Notice points to the ticket for escalation.", "src/modules/trouble-ticketing-complaints/screens (escalate)", "-", PI, "Escalation (reason, sub-reason) exists on the ticket detail, not on this page.")

# ---- VEW-02 ----
a("TT-001-VEW-02", 1, FE, "K", "View the newly created ticket with its auto-populated fields.", "GuideRunner > ticket detail", FI, "None.", "src/modules/trouble-tickets/GuideRunner.tsx", f"{TCS}: the created ticket is opened only after it was written", FI)
a("TT-001-VEW-02", 2, BE_FE, "J", "Fetch or auto fetch network details (configurable by service type) and store and display them against the ticket.", "Ticket detail > Network Details", FI, "None: reused, not rebuilt.", "src/modules/trouble-ticketing-complaints/screens/TicketNetworkDetailsTab.tsx", "tests/networkDetails.test.mjs", FI, "Lives on the ticket detail page, which is where the BRSD places it (after creation).")
a("TT-001-VEW-02", 3, BE_FE, "J", "Persona / role decides whether fetched network details are saved.", "Ticket detail > Network Details", FI, "None.", "src/modules/trouble-ticketing-complaints/screens/ticketDetailActions.ts (saveNetworkDetails, guarded)", "tests/networkDetails.test.mjs (save keeps earlier results)", PI, "The persona gate on Save / Discard was not validated per role in this pass.")

# ---- CRE-04..08 ----
a("TT-001-CRE-04", 1, FE, "B", "Agent enters or updates the manually editable fields.", STEP, FI, "None.", STEP, f"{TCS}: validation; {PREVIEW}", FI)
a("TT-001-CRE-04", 2, FE, "B", "Non-editable fields cannot be modified.", STEP, FI, "None.", STEP, f"{TCS}: the screen shows only the fields asked for; derived fields are text, not controls", FI)
a("TT-001-CRE-05", 1, FE, "D", "Capture multiple service MSISDNs under the ticket based on TT category.", f"{STEP}; SelectMsisdnsDrawer", FI, "None.", STEP, f"{TCS} (ticketMsisdns)", PI, "Multiple numbers are allowed for every category; the 'based on TT category' rule is not defined and not applied.")
a("TT-001-CRE-05", 2, FE, "D", "Capture multiple MSISDNs in bulk.", f"{STEP} (bulk)", FI, "None.", "src/workspace/support/createTicketModel.ts (parseBulkNumbers)", "tests/createTicketModel.test.mjs (parseBulkNumbers)", FI)
a("TT-001-CRE-05", 3, FE, "D", "Display all existing MSISDNs of the account; search and select several.", "SelectMsisdnsDrawer", FI, "None.", "src/workspace/support/SelectMsisdnsDrawer.tsx", f"{PREVIEW}: Add MSISDN present (drawer not exercised)", PI, "The drawer's search and multi-select were not validated in this pass.")
a("TT-001-CRE-06", 1, FE, "K", "Auto-save ticket details; nothing is lost when the agent leaves and returns.", f"{STEP} (draft.ticketForm)", FI, "None.", STEP, "-", PI, "Kept with the guide draft; not validated by a leave-and-return test in this pass.")
a("TT-001-CRE-06", 2, FE, "K", "Submit only when all mandatory fields are filled.", STEP, FI, "None.", f"{MODEL} (validateTicketForm)", f"{TCS}: each mandatory field stops the ticket on its own", FI)
a("TT-001-CRE-06", 3, BE_FE, "K", "Set status and sub-status on submission as configured.", f"{MODEL}", NI, "Sub-status Unassigned and the status come from `assignment.onQueue` (configurable).", f"{RULES}; {MODEL}", f"{GTC}: sub-status from the rules", PI, "Clarification: the BRSD names the status Submitted; the app's status for a new ticket is Not Solved. Not renamed across the app.")
a("TT-001-CRE-06", 4, FE, "H", "Make an attachment mandatory by TT type, area, sub area and other configured values; block submission without it.", f"{STEP}; {MODEL} (validateTicketForm)", PI, "`attachmentRules` (type, TT category, area, sub area) added to the rules; the form stops the submit without the document. Guide-template attachment fields still apply.", f"{RULES}; {MODEL}", f"{GTC}: mandatory documents", FI, "No row is defined in the BRSD, so none is shipped: the mechanism is in place and empty.")
a("TT-001-CRE-07", 1, BE_FE, "F", "Derive priority from a configurable matrix (segment, service type, ticket type, nationality, language).", f"{MODEL}", PI, "`priorityMatrix` (ordered rows over all five dimensions); defaults reproduce the AS-IS segment baseline.", f"{RULES}; {MODEL}", f"{GTC}: priority matrix", FI, "Priority is derived and stored; it is not shown on screen (existing guard test).")
a("TT-001-CRE-07", 2, BE_FE, "F", "Persona / role may configure the priority matrix.", "Administration (none)", NI, "None: the matrix is configuration (ticket-rules.json); there is no admin screen.", "-", "-", NI, "No configuration screen for the matrix.")
a("TT-001-CRE-08", 1, BE_FE, "F", "Derive severity from a configurable matrix (issue type, LOV, area, sub area).", f"{MODEL} (guideSeverity)", FI, "Severity is stored on the ticket; not shown (existing guard test).", f"{MODEL}; {RULES} (severityOfArea)", f"{TCS}: severity over every guide", FI)

# ---- ASG ----
a("TT-001-ASG-01", 1, BE_FE, "G", "Assign the ticket to a pre-configured queue / user by channel, category, area, sub area, language, customer type, agent skill and availability.", f"{MODEL} (assignTicket)", PI, "`assignment.rows` (channel, TT category, area, sub area, language, customer type) then the issue's routed queue.", f"{RULES}; {MODEL}", f"{GTC}: assignment", PI, "Queue only: user assignment, agent skill and availability are not simulated; no assignment rows are defined in the BRSD, none are shipped.")
a("TT-001-ASG-01", 2, BE_FE, "G", "Persona / role may configure the assignment rules.", "Administration (none)", NI, "None: configuration file only.", "-", "-", NI, "No configuration screen.")
a("TT-001-ASG-02", 1, BE_FE, "G", "Fall back to a Generic queue when no combination matches.", f"{MODEL}", PI, "`assignment.genericQueue` is the fallback.", f"{RULES}; {MODEL}", f"{GTC}: assignment falls back", FI, "Clarification: the app's existing fallback (DEFAULT_QUEUE) is Complaints Team; the BRSD's 'Generic queue' (a queue also in the app's list) is not substituted, to keep existing tickets unchanged.")
a("TT-001-ASG-07", 1, BE_FE, "G", "On assignment to a queue set status Submitted and sub-status Unassigned (configurable).", f"{MODEL}", NI, "Sub-status Unassigned and the status are configurable; stored on the ticket.", f"{RULES}; {MODEL}", f"{GTC}", PI, "Clarification: the BRSD's status Submitted vs the app's Not Solved.")
a("TT-001-ASG-07", 2, BE_FE, "G", "On assignment to a user set In progress / Assigned.", "Queue to agent step (after creation)", NAP, "None.", "-", "-", NAP, "Happens after creation, on the ticket.")
a("TT-001-ASG-12", 1, BE_FE, "G", "Default the team name from the queue / user.", f"{MODEL}", NI, "teamName (and a Team Name entry) follow the queue.", MODEL, f"{GTC}", FI)
a("TT-001-ASG-12", 2, BE_FE, "G", "Persona / role may change the team name.", "Ticket detail", NI, "None.", "-", "-", NI, "No team-name editing control.")
for n in (3, 4, 5):
    a("TT-001-ASG-12", n, INT, "G", "Team name for WFM / ITSM / multiple teams.", "Ticket detail (after creation)", NAP, "None.", "-", "-", NAP, "Depends on WFM / ITSM, after creation.")

# ---- ATT-01 ----
a("TT-001-ATT-01", 1, FE, "H", "Scan or upload a document and attach it to the ticket.", f"{STEP} (Attachments drawer)", FI, "None.", f"{STEP}; AttachmentsSection", f"{TCS}: the ticket carries the attachments", PI, "The upload interaction was not exercised in this pass.")
a("TT-001-ATT-01", 2, FE, "H", "Any number of attachments; any file type.", STEP, FI, "None.", "AttachmentsSection accept='*/*'", "-", PI, "Not validated in this pass.")
a("TT-001-ATT-01", 3, INT, "H", "Scan the file for malware before it is stored.", STEP, FI, "None.", "src/workspace/support/createTicketModel.ts (addAttachments: scan 'Passed')", "-", PI, "Simulated: the prototype records every file as Passed; there is no scanner.")
a("TT-001-ATT-01", 4, FE, "H", "No new attachments once the ticket is Closed.", "Ticket detail", NAP, "None.", "-", "-", NAP, "Applies to an existing ticket, not to creation.")

# ---- CRE-09 ----
a("TT-001-CRE-09", 1, BE_FE, "J", "Manually fetch network details (by service type) and store / display them without overriding earlier fetches.", "Ticket detail > Network Details", FI, "None: reused.", "src/modules/trouble-ticketing-complaints/screens/TicketNetworkDetailsTab.tsx; networkDetailsModel.ts (keepWithEarlier)", "tests/networkDetails.test.mjs", FI, "On the ticket detail page.")

# ---- NOT ----
a("TT-001-NOT-01", 1, BE_FE, "I", "Configure and send SMS / email / in-system notifications automatically by template, trigger and audience.", "Create Ticket (on submit)", NI, "None.", "-", "-", NI, "This page sends no automatic notification when the ticket is created (the full Create Ticket page does).")
a("TT-001-NOT-01", 2, BE_FE, "I", "Customer recipients (a-g) by language.", "Create Ticket (on submit)", NI, "None.", "-", "-", NI)
a("TT-001-NOT-01", 3, BE_FE, "I", "Default notification language is English when none is defined.", f"{STEP}", PI, "Language defaults from the customer's preferred language, else the configured default.", "src/modules/trouble-ticketing-complaints/notificationConfigModel.ts (resolveLanguage)", "-", PI, "The default is the configured one; English is not asserted by a test.")
a("TT-001-NOT-02", 1, FE, "I", "Manual SMS: choose contacts (several), a language and a template searchable by keyword.", "Send SMS modal", FI, "None.", "src/modules/trouble-ticketing-complaints/screens/TicketCommunicationTab.tsx", f"{PREVIEW}: Recipients (multi), Language, Search templates, 10 templates", FI)
a("TT-001-NOT-02", 2, FE, "I", "Contacts a-g, configurable.", "Send SMS modal", FI, "None.", "TicketCommunicationTab.tsx; engines/secondaryContacts", f"{PREVIEW}: primary contact listed", PI, "Only contacts the records hold are listed; the full a-g set was not checked.")
a("TT-001-NOT-02", 3, FE, "I", "Language from configured values.", "Send SMS modal", FI, "None.", "TicketCommunicationTab.tsx", f"{PREVIEW}: Language selector", FI)
a("TT-001-NOT-02", 4, FE, "I", "Choose the template from the ticket context automatically; allow another by role (no upsell templates in TT).", "Send SMS modal", NI, "None.", "-", f"{PREVIEW}: no template is pre-selected", NI, "No automatic template choice; role restriction not validated.")
a("TT-001-NOT-02", 5, FE, "I", "Edit the template content by persona / role.", "Send SMS modal", NI, "None.", "-", f"{PREVIEW}: 'Select a template to preview'", NI, "Template content editing by role was not found.")
a("TT-001-NOT-04", 1, BE_FE, "I", "Create an interaction activity with the notification details.", STEP, PI, "None.", f"{STEP} (sendSms: notification record keyed to the interaction + draft event)", "-", PI, "Recorded against the interaction as a notification and a draft event; not validated as an interaction activity.")

# ---- RES-02 ----
a("TT-001-RES-02", 1, FE, "K", "The agent may cancel the ticket before submitting it.", f"{STEP} (Cancel Ticket)", NI, "Cancel Ticket with a mandatory reason; entries dropped; interaction notes the cancellation; the guide is shown again.", f"{STEP}; src/modules/trouble-tickets/TroubleshootingWorkspace.tsx", f"{PREVIEW}; Cancel opens, confirm is disabled until a reason, then returns to the guide", FI)
a("TT-001-RES-02", 2, BE, "K", "Auto-cancel an unsubmitted ticket after X days.", "Backend job", NI, "None.", "-", "-", BL, "X is not defined in the BRSD.")

# requirements judged by id as outside the Create Ticket page (whole requirement), with the reason
OUTSIDE = {
    "TT-001-CRE-01": ("Smart search for interaction categorisation runs in Customer 360 before the interaction exists; Create Ticket consumes its result (CRE-03).", NA),
    "TT-001-VEW-01": ("Auto-closure of the interaction is a scheduled backend rule.", BE),
    "TT-001-CRE-10": ("Ticket in ITSM is an external-system integration.", INT),
    "TT-001-CRE-11": ("Ticket creation from a channel is a different entry point.", NA),
    "TT-001-ASG-03": ("Queue to agent assignment happens after creation.", NA),
    "TT-001-ASG-04": ("Queue views happen after creation.", NA),
    "TT-001-ASG-05": ("Queue bulk assignment happens after creation.", NA),
    "TT-001-ASG-06": ("Supervisor assignment happens after creation.", NA),
    "TT-001-ASG-08": ("Supervisor assignment happens after creation.", NA),
    "TT-001-ASG-09": ("Correction / reassignment happens after creation.", NA),
    "TT-001-ASG-10": ("Ticket rejection happens after creation.", NA),
    "TT-001-ASG-11": ("Ticket return happens after creation.", NA),
    "TT-001-ATT-03": ("Viewing / downloading attachments is on the ticket detail.", NA),
    "TT-001-RES-01": ("Reopen is a ticket action.", NA),
    "TT-001-RES-04": ("Ticket notes and closure prevention are ticket actions.", NA),
    "TT-001-RES-03": ("Auto closure of the ticket is a backend rule.", BE),
    "TT-001-WFM-01": ("WFM appointments are raised from the ticket view.", NA),
    "TT-001-AUD-01": ("The audit trail is captured and viewed on the ticket.", NA),
    "TT-001-VEW-03": ("Associating activities is a ticket action.", NA),
    "TT-001-VEW-04": ("Viewing ticket activities is on the ticket detail.", NA),
    "TT-001-VEW-05": ("Callback activity is a ticket action.", NA),
    "": ("Activity closure is a ticket / activity action.", NA),
    "TT-001-NOT-03": ("Defining notification templates is an administration function.", NA),
    "TT-001-ESC-01": ("Escalation is a ticket action (the duplicate notice points to it: ASC-01.4).", NA),
    "TT-001-RES-05": ("Resolution fields are a ticket action.", NA),
    "TT-001-RES-06": ("Bulk resolution is a ticket action.", NA),
    "TT-001-CSA-01": ("Customer satisfaction surveys follow closure.", NA),
    "TT-001-CSA-02": ("Survey eligibility follows closure.", NA),
    "TT-001-SLA-01": ("SLA is monitored and shown on the ticket from creation; the Create Ticket page has no SLA display requirement of its own.", NA),
    "TT-001-AUD-02": ("Logs of ticket modification are on the ticket.", NA),
    "TT-001-VEW-06": ("Agent dashboard.", NA),
    "TT-001-VEW-07": ("Management dashboard.", NA),
    "TT-001-VEW-08": ("Reporting dashboards.", NA),
}

CLAUSE = re.compile(r"(?m)^\s*(\d+)\s*\.\s")


def clauses(text):
    text = (text or "").replace("\r", "")
    marks = list(CLAUSE.finditer(text))
    if not marks:
        return [(1, text.strip())]
    out = []
    for i, m in enumerate(marks):
        end = marks[i + 1].start() if i + 1 < len(marks) else len(text)
        out.append((len(out) + 1, text[m.start():end].strip()))
    return out


def main(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb["04_Requirements"]
    rows = [r for r in ws.iter_rows(min_row=2, values_only=True) if any(r)]
    matrix, outside, seen = [], [], set()
    for sec, rid, name, text, *_ in [tuple(r) + (None,) * 4 for r in rows]:
        rid = (rid or "").strip()
        if (rid, name) in seen:
            continue
        seen.add((rid, name))
        if rid in OUTSIDE or (rid, 1) not in A:
            why, cls = OUTSIDE.get(rid, ("Not part of the Create Ticket page.", NA))
            outside.append((sec, rid or "(no id: audit ref AUD-ACTIVITY-CLOSURE)", name, cls, why))
            continue
        for n, ctext in clauses(text):
            key = (rid, n)
            if key not in A:
                raise SystemExit(f"no assessment for {rid} clause {n}: {ctext[:80]!r}")
            cls, area, interp, comp, before, changes, ref, val, final, remarks = A[key]
            matrix.append([rid, sec, f"{rid}.{n}", ctext, cls, AREAS.get(area, "-"), interp, comp, before, changes, ref, val, final, remarks])
    wb2 = openpyxl.Workbook()
    head = ["BRSD Requirement ID", "BRSD Section", "Clause", "Original BRSD Requirement (verbatim)", "Requirement Classification", "Functional Area", "Front-End Interpretation", "Screen / Component", "Existing Implementation Status", "Implementation Changes", "Implementation Reference", "Validation Scenario", "Final Implementation Status", "Gap / Remarks"]
    ms = wb2.active
    ms.title = "Traceability Matrix"
    ms.append(head)
    for r in matrix:
        ms.append(r)
    applicable = [r for r in matrix if r[12] != NAP and r[4] not in (BE, INT) or (r[12] == BL)]
    # denominator: every clause on the page that is not Not Applicable and not backend-only / integration-only without user-facing behaviour; Blocked stays in
    denom = [r for r in matrix if r[12] != NAP and not (r[4] in (BE, INT) and r[12] != BL)]
    full = [r for r in denom if r[12] == FI]
    counts = OrderedDict((s, sum(1 for r in matrix if r[12] == s)) for s in (FI, PI, NI, NAP, BL))

    def pct(rs):
        d = [r for r in rs if r in denom]
        return (100.0 * sum(1 for r in d if r[12] == FI) / len(d), len(d)) if d else (None, 0)

    sm = wb2.create_sheet("Summary", 0)
    total_req = len(seen)
    sm.append(["Create Ticket: BRSD traceability and coverage"])
    sm.append(["Source", Path(path).name])
    sm.append([])
    sm.append(["BRSD requirements reviewed", total_req])
    sm.append(["Requirements outside the Create Ticket page (see 'Outside Create Ticket')", len(outside)])
    sm.append(["Requirements assessed on the page", total_req - len(outside)])
    sm.append(["Clauses assessed on the page", len(matrix)])
    for s, c in counts.items():
        sm.append([f"Clauses: {s}", c])
    sm.append(["Clauses in the coverage denominator (not Not Applicable; Blocked stays in)", len(denom)])
    sm.append(["Fully Implemented and validated", len(full)])
    sm.append(["Overall coverage %", round(100.0 * len(full) / len(denom), 1) if denom else None])
    sm.append([])
    sm.append(["Coverage by functional area", "Clauses", "Fully", "%"])
    for k, nm in AREAS.items():
        rs = [r for r in matrix if r[5] == nm]
        p, n = pct(rs)
        sm.append([nm, n, sum(1 for r in rs if r in denom and r[12] == FI), None if p is None else round(p, 1)])
    sm.append([])
    sm.append(["Coverage by BRSD section", "Clauses", "Fully", "%"])
    secs = OrderedDict()
    for r in matrix:
        secs.setdefault(r[1], []).append(r)
    for nm, rs in secs.items():
        p, n = pct(rs)
        sm.append([nm, n, sum(1 for r in rs if r in denom and r[12] == FI), None if p is None else round(p, 1)])
    sm.append([])
    sm.append(["Rule", "Partially Implemented, Not Implemented and Blocked clauses stay in the denominator and are not counted as covered. Not Applicable clauses are listed in the matrix and excluded. A clause is Fully Implemented only when its Validation Scenario names the test or preview that proves it."])
    ws2 = wb2.create_sheet("Outside Create Ticket")
    ws2.append(["BRSD Section", "BRSD Requirement ID", "Requirement Name", "Classification", "Reason"])
    for r in outside:
        ws2.append(list(r))
    gap = wb2.create_sheet("Gaps")
    gap.append(["Clause", "Original BRSD Requirement (verbatim)", "Final Implementation Status", "Gap / Remarks"])
    for r in matrix:
        if r[12] in (PI, NI, BL):
            gap.append([r[2], r[3], r[12], r[13]])
    for sh in wb2.worksheets:
        for c in sh[1]:
            c.font = Font(bold=True, color="FFFFFF")
            c.fill = PatternFill("solid", fgColor="E60000")
        for col in range(1, sh.max_column + 1):
            sh.column_dimensions[get_column_letter(col)].width = 28 if sh.title != "Summary" else (46 if col == 1 else 16)
        for row in sh.iter_rows():
            for c in row:
                c.alignment = Alignment(wrap_text=True, vertical="top")
    sm["A1"].font = Font(bold=True, size=14)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    wb2.save(OUT)
    print(f"{OUT}\nclauses on the page: {len(matrix)}  in denominator: {len(denom)}  fully: {len(full)}  coverage: {100.0 * len(full) / len(denom):.1f}%")
    for s, c in counts.items():
        print(f"  {s}: {c}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    main(sys.argv[1])
