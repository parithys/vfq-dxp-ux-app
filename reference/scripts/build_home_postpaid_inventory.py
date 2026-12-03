#!/usr/bin/env python3
"""One-sheet Home Postpaid Customer Inventory.

Input: JSON from export_home_postpaid_scenarios.mjs (the app's real eligibility engines run over public/mock-data).
Usage:  node reference/scripts/export_home_postpaid_scenarios.mjs /tmp/home.json
        python3 reference/scripts/build_home_postpaid_inventory.py /tmp/home.json [out.xlsx]
Read-only over mock data; never edits customers or the 02 Customer-Inventory workbook.
"""
import json, sys, datetime
from collections import Counter
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "reference/outputs/Home_Postpaid_Customer_Inventory.xlsx"
rows = json.load(open(src))

FREE = {"QATARI": 2, "EXPATRIATE": 1}  # eligibility.rules.v1.ts fixedFwa.freeUpTo
def failing(r, outcome): return [c for c in r["checks"] if c["outcome"] == outcome]
def has(r, cid, outcome=None): return any(c["id"] == cid and (outcome is None or c["outcome"] == outcome) for c in r["checks"])

def classify(r):
    d = r["decision"]; hs = failing(r, "hard-stop")
    ids = {c["id"] for c in hs}
    if "age" in ids: return "B1", "Blocked - applicant under 18", "Hard stop"
    if "id-validity" in ids: return "B2", "Blocked - ID expired", "Hard stop"
    if "visa-validity" in ids: return "B3", "Blocked - Passport visa not valid", "Hard stop"
    if "blacklist-security" in ids or "blacklist-unclassified" in ids: return "B4", "Blocked - blacklisted (security / unclassified)", "Hard stop"
    if "deals" in ids: return "B5", "Blocked - blocking deal / commitment conflict", "Hard stop"
    if hs: return "B9", "Blocked - other", "Hard stop"
    if has(r, "blacklist-collections", "soft-stop"): return "S1", "Collections block (Home not issued; fallback offered)", "Soft stop"
    if d is None: return "N1", "ID type outside the connection-limit engine (%s) - ID-type checks only" % r["idType"], "Proceeds (ID-type checks only)"
    if has(r, "id-validity", "approval-routing"): return "A3", "Approval - ID validity", "Proceeds after approval"
    if has(r, "id-type-routing", "approval-routing"): return "A1", "Approval - Passport ID type", "Proceeds after approval"
    if d["outcome"] == "ALLOW_WITH_APPROVAL": return "A2", "Approval - Home line count beyond free allowance (Credit Control)", "Proceeds after approval"
    if r["kind"].startswith("New"): return "C1", "Clear - new customer (no lines)", "Proceeds"
    home = d["before"]["fixedFwa"]
    return ("C2", "Clear - existing customer, no Home line", "Proceeds") if home == 0 else ("C3", "Clear - existing customer with Home line(s) within free allowance", "Proceeds")

def age(dob):
    try:
        b = datetime.date.fromisoformat(dob); t = datetime.date(2026, 12, 2)
        return t.year - b.year - ((t.month, t.day) < (b.month, b.day))
    except Exception: return ""

HDR = ["Scenario ID", "Scenario Group", "Journey Result", "Record Type", "Customer ID / NAS ID", "Customer Name", "ID Type", "ID Number", "ID Expiry",
       "Visa (Passport)", "Date of Birth", "Age", "Nationality", "Segment (engine)", "Account Type", "Blacklisted", "Outstanding (QAR)",
       "Existing Home (Fixed/FWA) Lines", "Home Lines After This Order", "Free Allowance", "Existing Home Services", "Pending Home Orders",
       "Mobile Postpaid Lines", "Mobile Prepaid Lines", "Accounts", "Approvals Required", "Failing / Routing Checks", "What the Agent Sees", "Data Status"]

SEE = {
 "B1": "Eligibility step shows Age Check as a hard stop; journey stops. Where the under-18 exception journey is available (see Approvals Required: EXCEPTION_UNDER_18) the agent can proceed with exception and the order routes to the CDM queue.",
 "B2": "ID Validity hard stop; customer must renew the ID before Home Postpaid can proceed.",
 "B3": "Visa Validity hard stop for Passport holders without a valid visa.",
 "B4": "Security Check hard stop; no override at the counter.",
 "B5": "Deals Check hard stop (blocking commitment).",
 "S1": "Collections Check soft stop: Home Postpaid cannot be issued while dues are outstanding; settle or choose fallback.",
 "A1": "Passport order diverts for approval (ID-type routing) and proceeds once approved.",
 "A2": "Order diverts to Credit Control approval because the Home line count exceeds the free allowance (Qatari 2, Expatriate 1).",
 "A3": "ID validity flagged for approval routing; order proceeds once approved.",
 "C1": "All checks pass; new customer, full journey incl. Contact, Address, RFS, Plan, Documents.",
 "C2": "All checks pass; existing customer, first Home line.",
 "C3": "All checks pass; existing Home line counted, still within free allowance.",
 "N1": "Connection-limit engine has no rules for this ID type; only the ID-type / identity checks apply.",
 "B9": "Hard stop on another check.",
}

data = []
for r in rows:
    gid, grp, res = classify(r); d = r["decision"]
    seg = d["segment"] if d else "-"
    before = d["before"]["fixedFwa"] if d else ""
    after = d["after"]["fixedFwa"] if d and d["after"] else "-"
    fa = FREE.get(seg, "-")
    appr = ", ".join(d["approvals"]) if d and d["approvals"] else ("-" if d else "n/a")
    flagged = "; ".join(f'{c["label"]} [{c["outcome"]}]: {c["message"]}' for c in r["checks"] if c["outcome"] != "pass") or "None"
    ident = r["customerId"] or r["nasId"]
    data.append([gid, grp, res, r["kind"], ident, r["name"], r["idType"], r["idNumber"], r["idExpiry"],
                 (f'{r["visa"]}' if r["visa"] else ""), r["dob"], age(r["dob"]), r["nationality"], seg, r.get("accountType") or "",
                 "Yes" if r["blacklisted"] else "No", round(r["outstanding"], 2), before, after, fa,
                 "\n".join(r["homeAssets"]) or "None", "\n".join(r["pendingHome"]) or "None",
                 r["activePostpaidLines"], r["activePrepaidLines"], "\n".join(r["accounts"]) or "None", appr, flagged, SEE.get(gid, ""), "Seeded"])

# Rule-space coverage: scenarios the Home journey can produce with no seeded person.
have = Counter(x[0] for x in data)
def seg_has(gid, seg): return any(x[0] == gid and x[13] == seg for x in data)
GAPS = [
 ("B1", "Blocked - applicant under 18", "Hard stop", True, None, "Under-18 applicant exists for the journey; no Passport/QID under-18 beyond above."),
]
gaps = []
def gap(gid, grp, res, note): gaps.append([gid, grp, res, "NOT SEEDED", "-", "(no customer in mock data)", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", note, SEE.get(gid, ""), "Gap - add via build_customer_inventory.py PROPOSED"])
for gid, grp, res in [("B1", "Blocked - applicant under 18", "Hard stop"), ("B2", "Blocked - ID expired", "Hard stop"), ("B3", "Blocked - Passport visa not valid", "Hard stop"),
                      ("B4", "Blocked - blacklisted (security / unclassified)", "Hard stop"), ("B5", "Blocked - blocking deal / commitment conflict", "Hard stop"),
                      ("S1", "Collections block (Home not issued; fallback offered)", "Soft stop"), ("A1", "Approval - Passport ID type", "Proceeds after approval"),
                      ("A2", "Approval - Home line count beyond free allowance (Credit Control)", "Proceeds after approval"), ("C1", "Clear - new customer (no lines)", "Proceeds"),
                      ("C2", "Clear - existing customer, no Home line", "Proceeds"), ("C3", "Clear - existing customer with Home line(s) within free allowance", "Proceeds")]:
    if not have[gid]: gap(gid, grp, res, "No person in mock data produces this outcome.")
# segment-level A2 / C3 coverage (Qatari free 2, expatriate free 1)
for seg in ("QATARI", "EXPATRIATE"):
    if not any(x[0] == "A2" and x[13] == seg for x in data):
        gap("A2", f"Approval - Home line count beyond free allowance, {seg.title()}", "Proceeds after approval", f"No {seg.title()} customer already holds {FREE[seg]} Home line(s); the next Home line would route to Credit Control.")
    if not any(x[0] in ("C2",) and x[13] == seg for x in data):
        gap("C2", f"Clear - existing {seg.title()} customer, no Home line", "Proceeds", f"No existing {seg.title()} customer without a Home line.")
gap("MAX", "Blocked - Home line maximum reached (FX-02 / FX-04)", "Hard stop", "Not reachable: fixedFwa.max is unconfigured (null = unlimited, TBC with VFQ business) - no customer can hit it.")
data.sort(key=lambda x: (x[0], x[4]))
data += gaps
for i, x in enumerate(data, 1):
    x.insert(0, i)
HDR = ["#"] + HDR
assert all(len(x) == len(HDR) for x in data), set(len(x) for x in data)

wb = Workbook(); ws = wb.active; ws.title = "Home Postpaid Customers"
HF = PatternFill("solid", fgColor="4B286D"); thin = Side(style="thin", color="D9D9D9"); B = Border(left=thin, right=thin, top=thin, bottom=thin)
FILL = {"B": "FDE8E8", "S": "FFF4D6", "A": "EAF1FB", "C": "E8F5EC", "N": "F0F0F0", "M": "F0F0F0"}
for c, h in enumerate(HDR, 1):
    cell = ws.cell(row=1, column=c, value=h); cell.fill = HF; cell.font = Font(bold=True, color="FFFFFF"); cell.border = B
    cell.alignment = Alignment(wrap_text=True, vertical="center")
for r, row in enumerate(data, 2):
    for c, v in enumerate(row, 1):
        cell = ws.cell(row=r, column=c, value=v); cell.alignment = Alignment(wrap_text=True, vertical="top"); cell.border = B; cell.font = Font(size=10)
        if c in (2, 3, 4): cell.fill = PatternFill("solid", fgColor=FILL.get(str(row[1])[0], "FFFFFF"))
        if row[4] == "NOT SEEDED": cell.font = Font(size=10, italic=True, color="7F7F7F")
for i, w in enumerate([5, 9, 38, 22, 14, 16, 30, 13, 18, 12, 14, 12, 6, 12, 12, 14, 10, 12, 12, 12, 10, 34, 30, 10, 10, 34, 18, 60, 55, 34], 1):
    ws.column_dimensions[get_column_letter(i)].width = w
ws.freeze_panes = "G2"; ws.auto_filter.ref = f"A1:{get_column_letter(len(HDR))}{len(data)+1}"
wb.save(out)
print("wrote", out, len(data), "rows;", len(gaps), "gap rows"); print(Counter(x[2] for x in data))
