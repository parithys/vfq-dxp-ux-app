#!/usr/bin/env python3
"""Adds a 'Customer Inventory' sheet (post-order Home Postpaid scenarios, Customer 360) to the BRSD workbook.
Usage: add_customer_inventory_sheet_to_brsd.py <source.xlsx> <out.xlsx>   (never edits the source in place)"""
import sys, json, openpyxl
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

src, out = sys.argv[1], sys.argv[2]
home = {r.get("customerId") or r.get("nasId"): r for r in json.load(open(sys.argv[3]))} if len(sys.argv) > 3 else {}
wb = openpyxl.load_workbook(src)
if "Customer Inventory" in wb.sheetnames: del wb["Customer Inventory"]
ws = wb.create_sheet("Customer Inventory")

SALES = "Retail Sales ROLE-01 / VFQ12341; Direct Sales ROLE-03 / VFQ12343; Field Sales ROLE-04 / VFQ12344; Mass Market ROLE-05 / VFQ12345"
RUN = "Fulfilment ROLE-14 / VFQ12354; Dispatcher ROLE-20 / VFQ12360; Supervisor ROLE-22 / VFQ12362"
LOGIN = "Sign in as Retail Sales (VFQ12341, password Vodafone@123)."
def who(c):
    r = home.get(c)
    return (r["name"], r["idType"], r["idNumber"], r["nationality"]) if r else ("", "", "", "")

def base(c, note=""): n, t, i, nat = who(c); return n, t, i, nat

# (Req ID, Requirement, Scenario, customer id, name, idtype, idno, nationality, customer status, order, plan, play, location, appointment, stage, roles, action, expected, seeded, setup, support)
CUST = {
 "CUST-1003": ("Fatima Saud Hamad Al-Kuwari", "QID", "27798765432", "Qatari"),
 "CUST-2001": ("Layla Hassan Ibrahim Al-Naimi", "Other ID", "RES-7788221", "Qatari"),
 "CUST-3001": ("Hamad Jassim Hamad Al-Thani", "QID", "27911063400001", "Qatari"),
 "CUST-3011": ("Rajesh Kumar Pillai", "QID", "28508035600011", "Indian"),
 "CUST-3012": ("Maria Cristina Santos Reyes", "QID", "29112060800012", "Filipino"),
 "CUST-3013": ("Ahmed Fathy Ibrahim El-Sayed", "QID", "28409081800013", "Egyptian"),
 "CUST-3014": ("Sunil Chandana Kumara Perera", "QID", "28710014400014", "Sri Lankan"),
 "CUST-3003": ("Jassim Rashid Nasser Al-Marri", "QID", "29005063400003", "Qatari"),
 "NAS-7002": ("Yousef Khalifa Hamad Al-Khulaifi", "QID", "29207063400101", "Qatari"),
}
SEEDED = "Yes - seeded in-flight order"
RAISE = "Customer seeded; order must be raised first"
NEWC = "New customer; created and order raised in the journey"
NOTBUILT = "Not built in the prototype"

rows = []
def add(req, rq, scen, cid, cstat, order, plan, play, loc, appt, stage, roles, action, expect, setup, support="Built"):
    n, t, i, nat = CUST[cid]
    rows.append([req, rq, scen, cid, n, t, i, nat, cstat, order, plan, play, loc, appt, stage, roles, action, expect, setup, support])

APPT90 = "APT-5504 pending, 2026-12-20 10:00-12:00, West Bay Cluster (booked with the order)"
F90 = "ORD-90090 / New Home Connection - Fibre / Submitted for Approval / created 2026-11-20"
FIB_LOC = "KID-55830120-102 (unit 102), Al Waab Residence Tower, RFS Unlimited"
F90_SETUP = "No set-up. " + LOGIN + " Open Customer 360 for CUST-1003 (search QID 27798765432) > Connection Requests."
# Reschedule
add("FAR_001_WFM_18", "Appointment Rescheduling", "Fibre order with its installation appointment booked at order time - agent reschedules it from Customer 360", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play (QAR 450/mo)", "Triple Play", FIB_LOC, APPT90, "Not Started", SALES + "; " + RUN, "Reschedule Appointment", "New date / slot saved on APT-5504 for ORD-90090 and shown in Connection Requests and the Address & Service tab; customer notification triggered.", F90_SETUP)
add("FAR_001_WFM_18", "Appointment Rescheduling", "FWA 5G Outdoor order, appointment booked, installation already in progress - agent moves the appointment", "CUST-2001", SEEDED, "ORD-90003 / New FWA 5G Outdoor Activation / Open / created 2026-09-07", "PROD-200 GigaHome Premium 5G Outdoor New (QAR 350/mo)", "Dual Play (no TV)", "ZSB-based (no KID); Al Sadd Cluster", "APT-5502 assigned, 2026-08-26 14:00-16:00, Al Sadd Cluster", "In Progress", SALES + "; " + RUN, "Reschedule Appointment", "Appointment moves to the new date / slot and WFM is updated; plan, KID, add-on and FWA-type changes are NOT offered (provisioning already started).", "No set-up. " + LOGIN + " Customer 360 for CUST-2001 (RES-7788221) > Connection Requests.")
# Cancel
add("FAR_001_WFM_22", "Order Cancellation", "Fibre order before installation - agent cancels", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play", FIB_LOC, APPT90, "Not Started", SALES + "; " + RUN, "Cancel order", "Order status becomes Cancelled and drops out of Connection Requests; KID released. (72-hour fixed-line-number reservation option is in the BRSD but not in the prototype.)", F90_SETUP + " Use a fresh browser session afterwards - the cancel is not reversible; session data resets on clearing storage.")
add("FAR_001_WFM_22", "Order Cancellation", "FWA order with provisioning in progress - cancel still allowed before installation completes", "CUST-2001", SEEDED, "ORD-90003 / New FWA 5G Outdoor Activation / Open", "PROD-200 GigaHome Premium 5G Outdoor New", "Dual Play (no TV)", "ZSB-based; Al Sadd Cluster", "APT-5502 assigned, 2026-08-26 14:00-16:00", "In Progress", SALES + "; " + RUN, "Cancel order", "Cancel is available at any point before installation completion.", "No set-up. " + LOGIN + " Customer 360 for CUST-2001.")
# Dual/Triple
add("FAR_001_WFM_27", "Dual/Triple Plan Change for Inflight Order", "Fibre Triple Play -> Dual Play (before provisioning)", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play (iptvIncluded)", "Triple Play -> Dual Play", FIB_LOC, APPT90, "Not Started", SALES, "Modify plan (Dual / Triple)", "Order plan, MRC and history updated; plan options checked against the KID's RFS status; CAF collection marked mandatory.", F90_SETUP)
add("FAR_001_WFM_27", "Dual/Triple Plan Change for Inflight Order", "Fibre Dual Play -> Triple Play (before provisioning), new customer", "NAS-7002", NEWC, "None yet - raise New Home Connection - Fibre, then Submit", "PROD-410 GigaHome Fiber Starter 100 (QAR 199/mo, no TV)", "Dual Play -> Triple Play", "KID-55830120-101 (unit 101), Al Waab Residence Tower, RFS Unlimited", "Optional - none needed", "Not Started", SALES, "Modify plan (Dual / Triple)", "Customer record is created at identification; the submitted order appears at once in Customer 360 Connection Requests with the Triple Play options.", LOGIN + " Contact step: ID type QID, number 29207063400101 (new customer, NAS-7002). Check RFS: KID-55830120-101 > Select Offer > PROD-410. Submit the order, then open the new customer's Customer 360.")
add("FAR_001_WFM_27", "Dual/Triple Plan Change for Inflight Order", "FWA Dual Play -> Triple Play (before provisioning)", "CUST-3011", RAISE, "None yet - raise New 5G Home (FWA Indoor) order", "PROD-440 GigaHome 5G Indoor Starter (QAR 199/mo, no TV)", "Dual Play -> Triple Play", "Wakrah Palm Villas, Villa 5, KID-72120050-1, RFS FWA Indoor & Outdoor", "Optional", "Not Started", SALES, "Modify plan (Dual / Triple)", "Plan switches to an Indoor plan with TV (e.g. PROD-461); plan options checked against the ZSB, not a KID.", LOGIN + " Existing customer CUST-3011 (QID 28508035600011). Check RFS: Wakrah Palm Villas (zone 72, street 120, building 5) > FWA Indoor > PROD-440. Submit.")
# KID change
add("FAR_001_WFM_28", "KID Change Inflight Order Modification", "Fibre order moved to another free KID in the same building", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play", FIB_LOC, APPT90, "Not Started", SALES, "Change KID (search new address via Service Availability Search)", "KID-55830120-101 (Available) is accepted; plan eligibility rechecked for the new KID; old KID, PON port and ONT/CPE released. KID-55830120-102 is rejected as the current KID; KID-55830120-201 / -202 rejected (already carry an Active / Suspended service).", F90_SETUP + " Try KID-55830120-101 (valid), -102 / -201 / -202 (blocked).")
add("FAR_001_WFM_28", "KID Change Inflight Order Modification", "Fibre order moved to a limited-capacity location (plan re-eligibility)", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play", "Target: KID-66840240-1402, West Bay Pearl Heights, RFS Limited (500 Mbps cap)", APPT90, "Not Started", SALES, "Change KID", "Only plans within the limited-capacity speed are offered for the new KID; the agent must pick a Fibre plan of the same service type.", F90_SETUP + " Search West Bay Pearl Heights (zone 66, street 840, building 24).")
# plan change
add("FAR_001_RFS_06", "Plan Change for Inflight Order", "Fibre plan change within the same category (Triple -> another Triple)", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play (same category)", FIB_LOC, APPT90, "Not Started", SALES, "Modify plan", "Only Triple Play plans eligible at the KID are offered (e.g. PROD-412, PROD-414, PROD-424 ...); selection updates order and MRC.", F90_SETUP)
add("FAR_001_RFS_06", "Plan Change for Inflight Order", "FWA plan change within the same category (Dual -> another Dual), checked against the ZSB", "CUST-3012", RAISE, "None yet - raise New 5G Home (FWA Indoor) order", "PROD-440 GigaHome 5G Indoor Starter (QAR 199/mo)", "Dual Play (same category)", "Wakrah Palm Villas, Villa 5, KID-72120050-1, RFS FWA Indoor & Outdoor", "Optional", "Not Started", SALES, "Modify plan", "Indoor Dual Play alternatives (PROD-441, -450, -451) offered; no KID check.", LOGIN + " Existing customer CUST-3012 (QID 29112060800012). Check RFS: Wakrah Palm Villas > FWA Indoor > PROD-440. Submit.")
# add-ons
add("FAR_001_RFS_06", "Add Add-On for Inflight Order", "Fibre order - add / remove add-ons (e.g. ADO-9704 Unlimited Local Calls QAR 30, ADO-9706 Speed Booster 2x QAR 40, ADO-10017 Mesh Pod 3-Pack QAR 60)", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play", FIB_LOC, APPT90, "Not Started", SALES, "Modify add-ons", "Add-on selection and monthly rental on the order change; CAF collection mandatory.", F90_SETUP)
add("FAR_001_RFS_06", "Add Add-On for Inflight Order", "FWA order - add / remove add-ons (e.g. ADO-9547 Home Data Booster 500GB QAR 80 on PROD-440)", "CUST-3012", RAISE, "Same order as the FWA plan-change row above", "PROD-440 GigaHome 5G Indoor Starter", "Dual Play", "Wakrah Palm Villas, Villa 5", "Optional", "Not Started", SALES, "Modify add-ons", "Add-ons limited to those valid for the plan; monthly rental updates.", "Reuse the CUST-3012 order from the FWA plan-change row (raise a second customer's order if a clean state is needed, e.g. CUST-3003, QID 29005063400003).")
# FWA type
add("FAR_001_WFM_15", "Outdoor to Indoor - Amend Order", "FWA Outdoor order amended to FWA Indoor, no ZSB validation (override)", "CUST-3013", RAISE, "None yet - raise New 5G Home (FWA Outdoor) order", "PROD-452 GigaHome 5G Outdoor Basic (QAR 279/mo)", "Dual Play", "Wakrah Garden Compound, Villa 3, KID-71910030-1, RFS FWA Outdoor", "Optional (future date or none)", "Not Started", RUN, "Change FWA type to Indoor", "Order becomes an Indoor plan (plan chosen by service category); ZSB validation is not run; CAF collection mandatory. Sales roles do not see this action.", LOGIN + " Existing customer CUST-3013 (QID 28409081800013). Check RFS: Wakrah Garden Compound (zone 71, street 910, building 3) > FWA Outdoor > PROD-452. Submit, then sign in as Fulfilment (VFQ12354) and open Customer 360.")
add("FAR_001_WFM_15", "Outdoor to Indoor - Amend Order", "Negative: seeded FWA Outdoor order cannot be amended because provisioning has started", "CUST-2001", SEEDED, "ORD-90003 / New FWA 5G Outdoor Activation / Open", "PROD-200 GigaHome Premium 5G Outdoor New", "Dual Play", "ZSB-based; Al Sadd Cluster", "APT-5502 assigned, 2026-08-26", "In Progress", RUN, "Change FWA type (not offered)", "No FWA-type change available: only Reschedule and Cancel remain.", "No set-up. Sign in as Fulfilment (VFQ12354); Customer 360 for CUST-2001.")
add("FAR_001_WFM_16", "Indoor to Outdoor - Amend Order", "FWA Indoor order amended to FWA Outdoor, no ZSB validation (override)", "CUST-3014", RAISE, "None yet - raise New 5G Home (FWA Indoor) order", "PROD-440 GigaHome 5G Indoor Starter (QAR 199/mo)", "Dual Play", "Lusail Marina Villas, Villa 1, KID-69350070-1, RFS FWA Indoor", "Optional", "Not Started", RUN, "Change FWA type to Outdoor", "Order becomes an Outdoor plan even though the ZSB only offers Indoor (fulfilment override); ZSB validation is not run; CAF mandatory.", LOGIN + " Existing customer CUST-3014 (QID 28710014400014). Check RFS: Lusail Marina Villas (zone 69, street 350, building 7) > FWA Indoor > PROD-440. Submit, then sign in as Fulfilment (VFQ12354).")
# not built
add("FAR_001_WFM_11", "Additional Devices and Cabling", "Add cabling, trunking and mesh devices before installation completes", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play", FIB_LOC, APPT90, "Not Started", SALES, "Add devices / cabling (cabling and trunking SKUs, mesh)", "Billed against the customer; complimentary mesh per plan. Customer data is ready; the action is not available in Customer 360 today.", F90_SETUP, NOTBUILT)
add("FAR_001_ORD_12", "Notification Contact Email and Mobile Number Change", "Change notification email / mobile on an in-flight order (propagated to WFM)", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play", FIB_LOC, APPT90, "Not Started", SALES, "Edit notification contact on the order", "Email / mobile updated on the order and sent to WFM. Customer data is ready; the action is not available on Home orders today.", F90_SETUP, NOTBUILT)
# restriction
add("FAR_001_ORD_10", "Inflight Modification Restriction", "Installed Home order: no modification allowed (installation complete)", "CUST-1003", SEEDED, "ORD-90004 / New Fixed Line - Triple Play / Complete / created 2026-09-10", "PROD-201 GigaHome Fiber Triple Play", "Triple Play", "Installed", "APT-5503 completed, 2026-08-20, Pearl Cluster", "Completed", SALES, "None", "Order is not listed in Connection Requests; no reschedule, cancel or modification is offered.", "No set-up. " + LOGIN + " Customer 360 for CUST-1003 shows ORD-90090 only; ORD-90004 is visible in order history.")
add("FAR_001_ORD_10", "Inflight Modification Restriction", "Provisioning started: plan, KID, add-on and FWA-type changes blocked; only reschedule / cancel", "CUST-2001", SEEDED, "ORD-90003 / New FWA 5G Outdoor Activation / Open", "PROD-200 GigaHome Premium 5G Outdoor New", "Dual Play", "ZSB-based; Al Sadd Cluster", "APT-5502 assigned, 2026-08-26", "In Progress", SALES + "; " + RUN, "Modify plan / KID / add-ons / FWA type (blocked)", "Only Reschedule and Cancel are offered.", "No set-up. " + LOGIN + " Customer 360 for CUST-2001.")
add("FAR_001_ORD_10", "Inflight Modification Restriction", "Role without Home-order access sees no actions", "CUST-1003", SEEDED, F90, "PROD-201 GigaHome Fiber Triple Play", "Triple Play", FIB_LOC, APPT90, "Not Started", "Sign in as Telesales ROLE-02 / VFQ12342 (or any role not listed above, e.g. Account Manager ROLE-06 / VFQ12346)", "None", "No Reschedule / Cancel / Modify buttons are shown for the order.", "Sign in as VFQ12342 (password Vodafone@123); Customer 360 for CUST-1003.")

HDR = ["Ref", "Req ID (04_Requirements)", "Requirement", "Scenario", "Customer ID", "Customer Name", "ID Type", "ID Number", "Nationality", "Customer / Order Status",
       "Order Needed (ID / Type / Status)", "Plan on Order", "Play", "Location (KID / ZSB / RFS)", "Installation Appointment", "Provisioning Stage", "Roles That Can Act (Staff ID)",
       "Customer 360 Action", "Expected Result", "Set-up to Reproduce", "Prototype Support"]
ws["A1"] = "Customer Inventory - Home Postpaid post-order scenarios (Customer 360)"; ws["A1"].font = Font(name="Tenorite", bold=True, size=14)
ws["A2"] = ("Customers needed to reproduce the in-flight order scenarios in 04_Requirements #16.2 (Fiber Inflight Order Modification). Every row starts from a customer who has already raised a Home Postpaid order "
            "and acts on it from Customer 360. Eligibility, hard / soft stops and under-18 cases are out of scope. 'Seeded' rows work immediately in the prototype; the others use a seeded customer to raise the order first. Demo password: Vodafone@123.")
ws["A2"].alignment = Alignment(wrap_text=True, vertical="top"); ws.merge_cells("A2:U2"); ws.row_dimensions[2].height = 48
HR = 4
hf = PatternFill("solid", fgColor="4A4A4A"); thin = Side(style="thin", color="D9D9D9"); B = Border(left=thin, right=thin, top=thin, bottom=thin)
for c, h in enumerate(HDR, 1):
    x = ws.cell(row=HR, column=c, value=h); x.fill = hf; x.font = Font(name="Tenorite", bold=True, color="FFFFFF"); x.border = B; x.alignment = Alignment(wrap_text=True, vertical="center")
for i, r in enumerate(rows, 1):
    vals = [f"CI-{i:02d}"] + r
    for c, v in enumerate(vals, 1):
        x = ws.cell(row=HR + i, column=c, value=v); x.font = Font(name="Tenorite", size=10); x.alignment = Alignment(wrap_text=True, vertical="top"); x.border = B
    st = ws.cell(row=HR + i, column=10)
    st.fill = PatternFill("solid", fgColor="E8F5EC" if r[8].startswith("Yes") else ("FFF4D6" if r[8].startswith("Customer seeded") or r[8].startswith("New") else "F0F0F0"))
    if r[-1] != "Built": ws.cell(row=HR + i, column=21).fill = PatternFill("solid", fgColor="FDE8E8")
for i, w in enumerate([8, 17, 28, 44, 12, 26, 10, 16, 12, 24, 36, 32, 16, 34, 30, 13, 38, 28, 52, 58, 16], 1): ws.column_dimensions[get_column_letter(i)].width = w
ws.freeze_panes = ws.cell(row=HR + 1, column=6); ws.auto_filter.ref = f"A{HR}:{get_column_letter(len(HDR))}{HR + len(rows)}"
wb.save(out); print("saved", out, len(rows), "scenarios")
