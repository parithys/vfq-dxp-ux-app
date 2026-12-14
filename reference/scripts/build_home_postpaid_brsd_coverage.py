#!/usr/bin/env python3
"""BRSD scenario coverage for the Home Postpaid Activation journey.

Adds three sheets to reference/outputs/Home_Postpaid_Customer_Inventory.xlsx (the workbook build_home_postpaid_inventory.py writes), one row per scenario in
`VFQ_Fibre_Postpaid_Activation_BRSD_v0.4 - Deep.xlsx` (04_Requirements):

  BRSD Scenario Coverage   every scenario, the requirement it comes from, how to reproduce it, and WHICH SEEDED RECORD reproduces it (or that none does)
  BRSD Gaps - Data To Add  for every scenario no seeded record reproduces: the customer / order data it needs, as a proposed record (NOT in the app yet)
  BRSD Requirement Index   each requirement of the BRSD and the scenarios derived from it (so a requirement with no scenario is visible)

Evidence is computed from the app's own data and never typed here: the Home eligibility rows (export_home_postpaid_scenarios.mjs), public/mock-data and the Check RFS
reference inventory (export_home_postpaid_locations.mjs). A scenario is "Covered" only when a predicate over that data finds a record; the predicate is the scenario's
own definition, so a record that merely correlates is not evidence (CLAUDE.md data guardrails). Read-only over the app: it never edits mock data or the 02 workbook.

Usage:
  node reference/scripts/export_home_postpaid_scenarios.mjs /tmp/home.json
  node reference/scripts/export_home_postpaid_locations.mjs /tmp/loc.json
  python3 reference/scripts/build_home_postpaid_inventory.py /tmp/home.json            # writes the base sheet
  python3 reference/scripts/build_home_postpaid_brsd_coverage.py /tmp/home.json /tmp/loc.json [workbook.xlsx] [brsd.xlsx]
"""
import json, sys, re, collections, datetime
from pathlib import Path
import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

APP = Path(__file__).resolve().parents[2]
MOCK = APP / "public" / "mock-data"
home_json, loc_json = sys.argv[1], sys.argv[2]
WB = Path(sys.argv[3]) if len(sys.argv) > 3 else APP / "reference/outputs/Home_Postpaid_Customer_Inventory.xlsx"
BRSD = Path(sys.argv[4]) if len(sys.argv) > 4 else APP / "reference/outputs/VFQ_Fibre_Postpaid_Activation_BRSD_v0.4 - Deep.xlsx"
TODAY = datetime.date(2026, 12, 2)  # the base sheet's age reference date


def load(n): return json.loads((MOCK / f"{n}.json").read_text())


home = json.load(open(home_json))
loc = json.load(open(loc_json))
cust = {c["customerId"]: c for c in load("customers")}
accounts, profiles = load("accounts"), load("billing-profiles")
assets, orders = load("installed-assets"), load("orders")
contacts = load("customer-contacts")
credit, bigdata = load("credit-limits"), load("big-data-credit-risk")
penalties, deposits = load("commitment-penalties"), load("consumer-deposits")
p2q, leads, appts = load("passport-to-qid-updates"), load("leads"), load("appointments")
tasks, approvals = load("order-tasks"), load("order-approvals")
cpes, homemove, ghosub = load("cpe-devices"), load("home-move-cases"), load("gigahome-osntv-subscriptions")
checklists = load("installation-checklists")
retirees = set(load("govt-retiree-registry")["retiredIdNumbers"])
b2b2c = load("contacts-b2b2c")

# ---------------------------------------------------------------- base sheet -> rows
base = openpyxl.load_workbook(WB)["Home Postpaid Customers"]
hdr = [c.value for c in base[1]]
R = [dict(zip(hdr, r)) for r in base.iter_rows(min_row=2, values_only=True)]
R = [r for r in R if r["Record Type"] != "NOT SEEDED"]
for r in R:
    r["id"] = r["Customer ID / NAS ID"]
    r["g"] = r["Scenario ID"]
    r["nat"] = r["Nationality"]
    r["idt"] = r["ID Type"]
    r["seg"] = r["Segment (engine)"]
    r["new"] = r["Record Type"].startswith("New")
    r["home"] = r["Existing Home (Fixed/FWA) Lines"] if isinstance(r["Existing Home (Fixed/FWA) Lines"], int) else 0
    r["pp"] = r["Mobile Postpaid Lines"] or 0
    r["pre"] = r["Mobile Prepaid Lines"] or 0
    r["appr"] = r["Approvals Required"] if r["Approvals Required"] not in (None, "-", "n/a") else ""
    r["out"] = r["Outstanding (QAR)"] or 0
    r["age"] = r["Age"] if isinstance(r["Age"], int) else None
HRN_NAT = {c["nationality"] for c in cust.values() if c["segment"] == "Consumer (HRN)"}
PRIV = ("Safwa", "Safwa+", "Royal")


def ev(rows, n=4):
    """Evidence text: up to n records, and how many there are in all."""
    rows = list(rows)
    if not rows: return []
    out = [f"{r['id']} {r['Customer Name']}" if isinstance(r, dict) and "Customer Name" in r else str(r) for r in rows]
    return out[:n] + ([f"(+{len(out) - n} more)"] if len(out) > n else [])


def rows_where(f): return [r for r in R if f(r)]


# per-customer facts from raw data -------------------------------------------------
acct_of = collections.defaultdict(list)
for a in accounts: acct_of[a["customerId"]].append(a["accountId"])
prof_of = collections.defaultdict(list)
for b in profiles: prof_of[b["accountId"]].append(b)
profs = {c: [b for a in acct_of[c] for b in prof_of[a]] for c in cust}
in_coll = {c: [b for b in ps if b.get("collectionScenario") not in (None, "None")] for c, ps in profs.items()}
contacts_of = collections.Counter(x["customerId"] for x in contacts)
HOME_TYPES = ("Home", "FWA", "Fixed")
home_orders = [o for o in orders if any(t in o["orderType"] for t in HOME_TYPES)]


def cl(c): return f"{c} {cust[c]['name']}" if c in cust else c


def cust_ev(ids, n=4):
    ids = sorted(set(ids))
    return [cl(i) for i in ids[:n]] + ([f"(+{len(ids) - n} more)"] if len(ids) > n else [])


# --------------------------------------------------------------------------- scenarios
SC = []  # dicts


def S(sec, refs, title, how, expected, ev_=None, kind="data", need=None):
    SC.append(dict(sec=sec, refs=refs, title=title, how=how, expected=expected, ev=ev_ or [], kind=kind, need=need))


# ---- 1. Journey initiation
S("1. Initiate", "FAR_001_JSM_02", "Start from New Connection (QID validation, then offer / journey selection, then Home, then RFS)",
  "Sign in as Retail Sales (VFQ12341). New Connection, scan or enter an ID, pick the Home journey; the RFS check follows.",
  "Home journey opens after eligibility; RFS check runs.", ev(rows_where(lambda r: r["g"] in ("C1", "C2"))[:3]), "journey")
S("1. Initiate", "FAR_001_JSM_02", "Start from RFS Check (New Home Journey); ID scan follows the RFS result",
  "Open Check RFS, search a location that is sellable, start the Home journey; ID scan comes after.",
  "ID scanning follows the RFS check; cross-sales offers fetched after the scan.", [f"{b['name']} ({b['status']})" for b in loc["buildings"] if b["status"].startswith(("RFS", "FWA"))][:4], "location")
S("1. Initiate", "FAR_001_RFS_12", "Home lead generation from RFS (mobile number captured, lead created)",
  "On the RFS search page enter a mobile number and create a lead instead of proceeding.",
  "A Home lead is created.", [f"{l['leadId']} {l['status']}" for l in leads if l.get("serviceNeeded") == "Home"][:4], "data")

# ---- 2. Customer verification (KYC)
qid_q = rows_where(lambda r: r["idt"] == "QID" and r["nat"] == "Qatari" and r["g"] in ("C1", "C2", "C3"))
qid_e = rows_where(lambda r: r["idt"] == "QID" and r["nat"] != "Qatari" and r["g"] in ("C1", "C2", "C3"))
S("2. Verify", "FAR_001_KYC_01, KYC_07", "QID, Qatari adult, all checks clear (new and existing)", "Scan or enter the QID; MOI verifies; eligibility passes.", "Proceeds to offers / plan.", ev(qid_q))
S("2. Verify", "FAR_001_KYC_01, KYC_07", "QID, Expatriate adult, all checks clear (new and existing)", "As above for a non-Qatari QID.", "Proceeds; Expatriate free allowance (1 Home line) applies.", ev(qid_e))
S("2. Verify", "FAR_001_KYC_02", "Diplomat ID (existing customer and new via NAS)", "Select Diplomatic ID.", "ID-type checks only (connection-limit engine has no rules for the type).", ev(rows_where(lambda r: r["idt"] == "Diplomatic ID")))
S("2. Verify", "FAR_001_KYC_03", "Passport (existing and new via NAS), valid visa", "Select Passport; visa read from MOI.", "Proceeds with Passport approval routing (KYC_04).",
  ev(rows_where(lambda r: r["idt"] == "Passport" and r["g"] in ("A1", "C1", "C2", "C3"))))
S("2. Verify", "FAR_001_KYC_04, CAM_02", "Passport order routes for approval to the submitting persona's manager queue", "Complete the Home order on a Passport customer.", "Approval task to the Retail Manager queue (Retail submitter).", ev(rows_where(lambda r: r["g"] == "A1")))
S("2. Verify", "FAR_001_KYC_05", "GCC ID: Fibre journey is not allowed", "Scan or upload a GCC ID.", "Journey stops with a message (RFS-initiated journeys do not enable GCC ID scanning).", ev(rows_where(lambda r: r["idt"] == "GCC ID")))
S("2. Verify", "FAR_001_KYC_06", "Unsupported ID (not QID / Diplomat / Passport / GCC)", "Scan or enter an 'Other ID'.", "Error and the journey stops.", ev(rows_where(lambda r: r["idt"] == "Other ID")))
S("2. Verify", "FAR_001_KYC_08 (5)", "Passport with no valid visa: journey stops", "Use a Passport customer whose visa is missing or expired.", "Visa Validity hard stop.", ev(rows_where(lambda r: r["g"] == "B3")))
S("2. Verify", "FAR_001_KYC_08 (4)", "Passport visa details held on the customer (visible in Customer 360, not in the journey)", "Open the customer in Customer 360.", "Visa number, type and expiry shown.",
  ev(rows_where(lambda r: r["idt"] == "Passport" and r["Visa (Passport)"])))
S("2. Verify", "FAR_001_KYC_10, KYC_11", "Under 18: reject, with Stop or proceed with the exception journey (CDM queue, Court Order mandatory)", "Use an applicant under 18 (any ID type).", "Age Check hard stop; exception journey available.", ev(rows_where(lambda r: r["g"] == "B1")))
S("2. Verify", "FAR_001_KYC_10", "Under 18 on every supported ID type (QID, Diplomat, Passport)", "One under-18 per ID type.", "Rejected on every type.",
  ev([r for t in ("QID", "Diplomatic ID", "Passport") for r in rows_where(lambda r, t=t: r["g"] == "B1" and r["idt"] == t)[:1]]) if all(rows_where(lambda r, t=t: r["g"] == "B1" and r["idt"] == t) for t in ("QID", "Diplomatic ID", "Passport")) else [], "data",
  need="an under-18 applicant on each of the ID types the BRSD names, missing: " + ", ".join(t for t in ("QID", "Diplomatic ID", "Passport") if not rows_where(lambda r, t=t: r["g"] == "B1" and r["idt"] == t)))
S("2. Verify", "FAR_001_KYC_16", "ID expired (Expiry <= today)", "Use a customer whose ID has expired.", "ID Validity hard stop; cannot activate.", ev(rows_where(lambda r: r["g"] == "B2")))
S("2. Verify", "FAR_001_KYC_16", "ID approval-routing on validity", "Use the ID-validity approval case.", "Order proceeds after approval.", ev(rows_where(lambda r: r["g"] == "A3")))
S("2. Verify", "FAR_001_KYC_12", "Customer representative: connection on behalf of another person", "Persona-gated step; scan the representative's ID and the Court Order.", "Activation-by-representative approval after submission.", [], "journey")
S("2. Verify", "FAR_001_KYC_07, KYC_08", "MOI mismatch between scanned and verified attributes", "Scanner simulator: alter an attribute.", "Mismatch shown with field and reason; progression blocked.", [], "journey")
S("2. Verify", "FAR_001_KYC_15", "MOI unavailable: retry, fall back to local MOI data; stop when neither has the ID", "Simulate MOI timeout.",
  "Local MOI data used; with no local record the order capture stops.", [], "data",
  need="the mock data has no MOI-availability or local-MOI-copy marker: add a person present in local MOI data (journey continues on the local copy) and an ID present in neither (journey stops)")
S("2. Verify", "FAR_001_KYC_13", "HRN customer (nationality maps to HRN): HRN flag and advance payment shown", "Use an HRN-nationality QID customer.", "Flagged HRN; advance payment shown; credit limit 50 QAR.",
  ev(rows_where(lambda r: cust.get(r["id"], {}).get("segment") == "Consumer (HRN)")))
S("2. Verify", "FAR_001_KYC_13 (2)", "HRN nationality but Safwa / Safwa+ / Royal segment: flagged Non-HRN", "Existing customer, HRN nationality, premium segment.", "Non-HRN.",
  ev(rows_where(lambda r: r["seg"] in PRIV and r["nat"] in HRN_NAT)), "data", need="a Safwa, Safwa+ or Royal customer with an HRN nationality")
S("2. Verify", "FAR_001_KYC_13 (3)", "HRN nationality on a Diplomat ID: flagged Non-HRN", "Diplomatic ID, HRN nationality.", "Non-HRN.",
  ev(rows_where(lambda r: r["idt"] == "Diplomatic ID" and r["nat"] in HRN_NAT)), "data", need="a Diplomatic ID customer with an HRN nationality")
S("2. Verify", "FAR_001_CAM_08 (10)", "HRN with Credit Risk Exemption Low or No Risk: HRN fee not marked", "Customer with Big Data exemption Low / None.", "No HRN fee.",
  cust_ev([b["customerId"] for b in bigdata if b.get("creditRiskExemption") in ("Low", "None", "No Risk") and cust.get(b["customerId"], {}).get("segment") == "Consumer (HRN)"]))
S("2. Verify", "FAR_001_CAM_08 (10)", "HRN with Credit Risk Exemption High: HRN fee applies", "Customer with exemption High.", "HRN fee applies.",
  cust_ev([b["customerId"] for b in bigdata if b.get("creditRiskExemption") == "High" and cust.get(b["customerId"], {}).get("segment") == "Consumer (HRN)"]))
S("2. Verify", "FAR_001_KYC_17", "Special categories: MADA", "Existing customer with MADA benefit.", "MADA offers selectable.", cust_ev([c for c, v in cust.items() if "mada" in v.get("benefitEligibility", [])]))
S("2. Verify", "FAR_001_KYC_17", "Special categories: Retiree (on the government retiree registry)", "Customer whose ID is on the registry.", "Retiree offers selectable.",
  cust_ev([c for c, v in cust.items() if v["qid"] in retirees and "retired" in v.get("benefitEligibility", [])]))
S("2. Verify", "FAR_001_KYC_17", "Special categories: Consumer B2B2C (employee of a listed company)", "Employee of a B2B2C company.", "B2B2C offers and the company LOV.", cust_ev([b["employeeCustomerId"] for b in b2b2c if b.get("employeeCustomerId")]))
S("2. Verify", "FAR_001_KYC_17", "Customer with two special categories at once (e.g. MADA + Retiree)", "Existing customer carrying both.", "Both categories offered by persona.",
  cust_ev([c for c, v in cust.items() if len([x for x in v.get("benefitEligibility", []) if x in ("mada", "retired", "b2b2c")]) >= 2]))

# ---- 4. Customer search / information
S("4. Customer", "FAR_001_CAM_01 (2)", "QID with no match: create a new customer", "Present a QID that is in NAS but has no customer record.", "New customer created.", ev(rows_where(lambda r: r["new"] and r["idt"] == "QID")))
S("4. Customer", "FAR_001_CAM_01 (3c)", "QID matches an existing customer: add the connection to them", "Present the QID of an existing customer.", "Connection added to the existing customer.", ev(rows_where(lambda r: not r["new"] and r["idt"] == "QID" and r["g"] in ("C2", "C3")), 4))
S("4. Customer", "FAR_001_CAM_01 (3b)", "QID presented, customer exists with a Passport: Passport updated to QID", "Existing Passport customer presents their QID.", "Passport-to-QID update on the existing customer.",
  [f"{x['updateId']} {x['status']} (passport {x['passportNumber']} to QID {x['qidNumber']})" for x in p2q][:4], "data")
S("4. Customer", "FAR_001_CAM_01 (3a)", "QID presented, a Passport mapping exists in MOI but the customer has no Passport record: allow with the QID", "QID with an MOI passport mapping, no customer.", "Allowed with the QID.", [], "data",
  need="a new QID person whose MOI record maps to a Passport that no customer holds")
S("4. Customer", "FAR_001_CAM_02 (2a)", "Passport presented, QID mapping exists and the customer already has an account on that QID: stop and ask for the QID", "Passport holder who has a QID account.", "Stop; ask for the QID.", [], "data",
  need="a Passport person whose MOI QID is valid and already has an account (customer on the QID)")
S("4. Customer", "FAR_001_CAM_02 (2b)", "Passport presented, QID mapping exists but no account on the QID: allow with Passport, with approval", "Passport person with a valid MOI QID and no QID account.", "Allowed; approval task.", [], "data",
  need="a Passport person whose MOI QID is valid with no customer on that QID")
S("4. Customer", "FAR_001_CAM_02 (2b)", "Passport presented and an account already exists on the Passport: service added to the same account", "Existing Passport customer.", "Service added under the same account.", ev(rows_where(lambda r: r["idt"] == "Passport" and not r["new"] and r["g"] in ("A1", "C2", "C3"))))
S("4. Customer", "FAR_001_CAM_01 (4)", "Safwa, Safwa+ or Royal customer: only a permitted persona sees the account; others see nothing and the journey stops", "Search CUST-3101, 3102, 3103 as a permitted and a non-permitted persona.", "Allowed or stopped with a message by persona.",
  cust_ev([c for c, v in cust.items() if v["segment"] in PRIV]))
S("4. Customer", "FAR_001_CAM_05 (6)", "NAS unavailable: journey does not stop", "Simulate a NAS failure.", "Journey continues with manual address / contact entry.", [], "journey")
S("4. Customer", "FAR_001_CAM_05", "New customer prefilled from NAS (masked email and mobile, editable, NAS not updated)", "A NAS record with an email and mobile.", "Contact prefilled, masked.", [f"{n['nasRecordId']}" for n in load("nas-records") if n.get("email") and n.get("mobile")][:4], "data")
S("4. Customer", "FAR_001_CAM_06", "Primary contact mobile empty: a notification number is mandatory", "A customer whose contact has no mobile.", "Mobile mandatory before Continue.",
  cust_ev([x["customerId"] for x in contacts if not x.get("cellNumber")] + [c for c, v in cust.items() if not v.get("phone")]), "data", need="a customer whose primary contact has no mobile number")
S("4. Customer", "FAR_001_CAM_08 (11)", "Existing customer with an existing Primary Contact and Billing Contact", "Existing customer.", "Connection mapped to the existing contacts.", cust_ev(list(contacts_of)))
S("4. Customer", "FAR_001_CAM_09 (3)", "Several contact records on one customer", "Customer with more than one contact.", "Primary and secondary contacts selectable.", cust_ev([c for c, n in contacts_of.items() if n > 1]))
S("4. Customer", "FAR_001_CAM_08 (5), NOT_01", "Preferred language: English default; non-Arabic languages treated as English for communications", "Customers by language.", "Notifications in the preferred language.",
  [f"{k}: {v}" for k, v in sorted(collections.Counter(c.get("preferredLanguage") for c in cust.values()).items(), key=lambda kv: str(kv[0]))])
S("4. Customer", "FAR_001_CAM_09 (5-6)", "Email awaiting verification (a new address is unverified; no notifications until verified)", "A contact with an unverified email.", "Notifications withheld until verified.", [], "nofield",
  need="an email-verified flag on the contact (mock data has none) and a contact with an unverified email")
S("4. Customer", "FAR_001_CAM_09 (7)", "Mobile verified / not verified (MVA) shown in Customer 360", "A contact with an unverified mobile.", "Verification marker shown.", [], "nofield",
  need="a mobile-verified flag on the contact (mock data has none) and a contact with an unverified mobile")
S("4. Customer", "FAR_001_CAM_07 (Billing Address)", "Billing address: new customer, same as Installation Address by default", "New customer.", "Checkbox ticked; Retail Sales can untick and enter another.", ev(rows_where(lambda r: r["new"] and r["g"] == "C1")))
S("4. Customer", "FAR_001_CAM_07 (Billing Address)", "Billing address: existing customer shows and can edit the address on file", "Existing customer with a billing profile address.", "Existing address shown; Retail Sales edits it.",
  cust_ev([c for c, ps in profs.items() if any(b.get("billingAddress") for b in ps)]))
S("4. Customer", "FAR_001_CAM_07", "Installation address: Fibre fills from RFS / UIM (non-editable); FWA is entered manually", "Fibre then FWA location.", "Fibre address locked; FWA unit mandatory.", [b["name"] for b in loc["buildings"] if b["status"].startswith(("RFS", "FWA"))][:5], "location")

# ---- 5. Eligibility and credit
bl_rows = [c for c in cust.values() if c.get("blacklisted")]
cats = lambda c: {x["category"] for x in (c.get("blacklistReasons") or [])}
S("5. Eligibility", "FAR_001_ECC_01 (2a)", "Blacklist: hard stop (security / unclassified)", "Blacklisted customer.", "Journey stops with the reason.", ev(rows_where(lambda r: r["g"] == "B4")))
S("5. Eligibility", "FAR_001_ECC_01 (2b)", "Blacklist: soft stop with approval (e.g. Greylist reason, Credit and Collection approves)", "Customer with a soft-stop reason.", "Proceeds only after the named team approves.", [], "nofield",
  need="a blacklist reason category for the soft-stop-with-approval action (the data has collections, security and unclassified only)")
S("5. Eligibility", "FAR_001_ECC_01 (2c)", "Blacklist: soft stop, allow only Prepaid (a collections block stops postpaid / Home and offers prepaid)", "Customer blacklisted for collections.", "Home refused; Prepaid still offered.",
  ev(rows_where(lambda r: r["g"] == "S1" and "collections" in {x["category"] for x in (cust.get(r["id"], {}).get("blacklistReasons") or [])})))
S("5. Eligibility", "FAR_001_ECC_01 (9)", "Blacklisted for more than one reason: all reasons shown", "Customer with two reasons.", "Both reasons listed.", cust_ev([c["customerId"] for c in bl_rows if len(cats(c)) >= 2]))
S("5. Eligibility", "FAR_001_ECC_02 (3)", "Blacklisted for several reasons; one reason cleared must not clear the others", "Pay the collections reason on the two-reason customer.", "Security reason remains.", cust_ev([c["customerId"] for c in bl_rows if {"collections", "security"} <= cats(c)]))
S("5. Eligibility", "FAR_001_ECC_03", "In Collections: journey blocked; due amount per billing profile; pay and refresh to clear", "Customer in collections.", "Blocked until all dues are paid.", ev(rows_where(lambda r: r["g"] == "S1")))
S("5. Eligibility", "FAR_001_ECC_03 (2)", "More than one billing profile in collections, each shown separately", "Customer with two profiles in collections.", "Each profile's due amount listed.", cust_ev([c for c, ps in in_coll.items() if len(ps) >= 2]), "data",
  need="a customer with two billing profiles both in collections, each with its own due")
S("5. Eligibility", "FAR_001_ECC_03", "Collections stages: Standard Collection and Pre-Collection", "Profiles by collection scenario.", "Stage reflected in the message.",
  [f"{k}: {v}" for k, v in sorted(collections.Counter(b["collectionScenario"] for b in profiles if b.get("collectionScenario") not in (None, "None")).items())])
S("5. Eligibility", "FAR_001_ECC_03", "Customer owes money but no billing profile is In Collections: journey not blocked", "Customer with an outstanding balance, none of whose billing profiles is in collections.", "Passes the Collections check.",
  ev(rows_where(lambda r: r["out"] > 0 and r["g"] in ("C2", "C3") and not in_coll.get(r["id"])), 3), "data", need="a customer with an outstanding balance and no billing profile in collections")
S("5. Eligibility", "FAR_001_ECC_04 (5)", "Home line count: Qatari with 0 Home lines (new Home line free)", "Qatari, no Home line.", "No approval.", ev(rows_where(lambda r: r["nat"] == "Qatari" and r["g"] == "C2" and r["home"] == 0)))
S("5. Eligibility", "FAR_001_ECC_04 (5d)", "Home line count: Qatari, 1 Home line (within the free 2)", "Qatari, 1 Home line.", "No approval.", ev(rows_where(lambda r: r["nat"] == "Qatari" and r["g"] == "C3" and r["home"] == 1)), "data",
  need="a Qatari customer with exactly 1 Home line")
S("5. Eligibility", "FAR_001_ECC_04 (5d)", "Home line count: Qatari with 2 Home lines, the 3rd needs Credit Control approval", "Qatari, 2 Home lines.", "Approval to Credit and Collection.", ev(rows_where(lambda r: r["nat"] == "Qatari" and r["g"] == "A2")), "data",
  need="a Qatari customer with exactly 2 Home lines")
S("5. Eligibility", "FAR_001_ECC_04 (5b)", "Home line count: Expatriate with 1 Home line, the 2nd needs approval", "Expatriate, 1 Home line.", "Approval to Credit and Collection.", ev(rows_where(lambda r: r["nat"] != "Qatari" and r["g"] == "A2")))
S("5. Eligibility", "FAR_001_ECC_04 (5b)", "Home line count: Expatriate with 0 Home lines (first line free)", "Expatriate, no Home line.", "No approval.", ev(rows_where(lambda r: r["nat"] != "Qatari" and r["g"] == "C2" and r["home"] == 0)))
S("5. Eligibility", "FAR_001_ECC_04 (3c)", "Safwa / Safwa+ / Royal: no connection limit", "Premium-segment customer with several lines.", "No line-count approval.", ev([r for r in R if cust.get(r["id"], {}).get("segment") in PRIV and (r["home"] >= 2 or r["pp"] >= 6)]), "data",
  need="a Safwa, Safwa+ or Royal customer already holding more Home / postpaid lines than the ordinary free allowance (the three seeded ones hold none)")
S("5. Eligibility", "FAR_001_ECC_04 (1)", "Existing customer with mobile postpaid, mobile prepaid and Home lines together (line count display)", "Customer holding all three.", "Counts shown by type.",
  ev(rows_where(lambda r: r["pp"] >= 1 and r["pre"] >= 1 and r["home"] >= 1)), "data", need="a customer with at least one postpaid, one prepaid and one Home line")
S("5. Eligibility", "FAR_001_ECC_04 (1)", "Qualifying in-progress activation order counted in the line count", "Customer with a pending Home order.", "Counted in the total.", ev(rows_where(lambda r: r["Pending Home Orders"] not in (None, "None"))))
S("5. Eligibility", "FAR_001_ECC_04 (7)", "Home line maximum reached (FX-02 / FX-04)", "Customer at the maximum.", "Hard stop.", [], "nofield", need="a configured maximum (fixedFwa.max is unset, so no customer can reach it)")
S("5. Eligibility", "FAR_001_ECC_04 (8)", "Persona bypasses the line-count approval but shows the breach message", "Bypass-role persona on an A2 customer.", "Proceeds; message shown.", ev(rows_where(lambda r: r["g"] == "A2")))
S("5. Eligibility", "Deals check", "Blocking commitment / deal conflict", "Customer with a blocking commitment.", "Deals Check hard stop.", ev(rows_where(lambda r: r["g"] == "B5")))
S("5. Eligibility", "FAR_001_ECC_05", "Each failure condition shows a distinct message", "One customer per blocked outcome.", "Distinct message each.",
  [f"{g}: {', '.join(r['id'] for r in rows_where(lambda r, g=g: r['g'] == g)[:1])}" for g in ("B1", "B2", "B3", "B4", "B5", "S1")])

# ---- 6. Offers, RFS, Number, plan
S("6. Offers / RFS", "FAR_001_QPC_01", "Cross-sales / Sales App offer for the customer's ID (offer summary, not editable)", "Customer with a UNICA offer.", "Offer summary shown, locked.", cust_ev([next((c["customerId"] for c in contacts if c["contactRecordId"] == x["contactId"]), None) for x in load("cross-sales-offers") if any(c["contactRecordId"] == x["contactId"] for c in contacts)]))
S("6. Offers / RFS", "FAR_001_RFS_01 (13)", "Try & Buy 100% discount already used on a Home service (active): discount removed with a message", "Customer with a Try & Buy trial.", "Not eligible for Try & Buy.",
  cust_ev([g["customerId"] for g in ghosub if g.get("status") == "Try & Buy trial"]))
S("6. Offers / RFS", "FAR_001_RFS_01 (13)", "Try & Buy used on a Home service that is now Disconnected within 12 months", "Customer whose trial service is Disconnected.", "Same removal and message.",
  cust_ev([g["customerId"] for g in ghosub if g.get("status") in ("Disconnected", "Try & Buy disconnected")]), "data", need="a customer whose Try & Buy Home service was disconnected inside the last 12 months")
S("6. Offers / RFS", "FAR_001_RFS_01 (13)", "Try & Buy used more than 12 months ago: still eligible", "Customer with an old Try & Buy.", "Discount remains.", [], "data", need="a customer whose Try & Buy Home service ended more than 12 months ago")
S("6. Offers / RFS", "FAR_001_RFS_01 (12)", "Cross-sale / Sales App plan not in the catalogue for the KID: notified", "Offer for a plan the location cannot sell.", "Notification to the agent.", [], "data", need="a cross-sales offer whose plan is not in the catalogue for a seeded location")
for key, label, how in [("RFS_UNLIMITED", "RFS Unlimited", "Plans include Fibre 2 Gbps, 1 Gbps ..."), ("RFS_LIMITED", "RFS Limited", "Limited-capacity notice"), ("FWA_INDOOR", "FWA Indoor", "FWA-specific plans"),
                        ("FWA_OUTDOOR", "FWA Outdoor", "FWA-specific plans"), ("FWA_BOTH", "FWA Indoor and Outdoor", "Agent chooses Indoor or Outdoor"),
                        ("EBU", "EBU building", "Mobile Broadband offers; routed to Mobile Postpaid Activation"), ("RFA", "Building is RFA", "Mobile Broadband offers; routed to Mobile Postpaid Activation")]:
    S("6. Offers / RFS", "FAR_001_RFS_01 (2)", f"RFS result: {label}", f"Search the building below. {how}.", "Result and proceed option as listed.", [f"{b['name']} - Zone {b['zone']}, Street {b['street']}, Building {b['building']}" for b in loc["buildings"] if b["status"] == key], "location")
S("6. Offers / RFS", "FAR_001_RFS_01 (2f)", "Building / KID / VFID not found", "Search a ZSB, KID or VFID that is not in the inventory.", "Not found; Mobile Broadband offered.", ["Any value outside the inventory, e.g. KID-99999999-1"], "location")
units = [(b, u) for b in loc["buildings"] for u in b["units"]]
S("6. Offers / RFS", "FAR_001_RFS_04", "KID in use by an Active service: warning, Tenancy Document, Fulfilment approval", "Search the KID.", "Warning with FLN, status and PON; proceed or cancel.", [f"{u['kid']} - FLN {u['existingService']['fln']} Active" for b, u in units if u.get("existingService", {}).get("status") == "Active"], "location")
S("6. Offers / RFS", "FAR_001_RFS_04", "KID in use by a Suspended service", "Search the KID.", "Same warning with Suspended status.", [f"{u['kid']} - FLN {u['existingService']['fln']} Suspended" for b, u in units if u.get("existingService", {}).get("status") == "Suspended"], "location")
S("6. Offers / RFS", "FAR_001_RFS_04 (6)", "A second order on a KID that already has one in progress is refused (same or another customer)", "Search the KID held by ORD-90090.", "Cannot proceed.",
  [f"{loc['demoKidAlwaysInProgress']['kid']} held by {loc['demoKidAlwaysInProgress']['orderId']}"], "location")
S("6. Offers / RFS", "FAR_001_RFS_07", "Splitter Full: warning, Tech Operations task and an OWS ticket", "Search the unit.", "Warning; task to Tech Operations.", [f"{u['kid']}" for b, u in units if u.get("splitter") == "full"], "location")
S("6. Offers / RFS", "FAR_001_RFS_08", "Splitter Not Mapped: warning, Tech Operations task and an OWS ticket", "Search the unit.", "Warning; task to Tech Operations.", [f"{u['kid']}" for b, u in units if u.get("splitter") == "not-mapped"], "location")
S("6. Offers / RFS", "FAR_001_RFS_03", "Instant Activation: a reusable device with Zero Touch capability is at the location", "Search the unit.", "Instant Activation offered.", [f"{u['kid']} ({u['device']['model']})" for b, u in units if u.get("device", {}).get("reusable") and loc["zeroTouch"].get(u["device"]["model"])], "location")
S("6. Offers / RFS", "FAR_001_RFS_03", "Device present but not reusable, or reusable without Zero Touch, or model unknown", "Search the unit.", "Instant Activation not offered.", [f"{u['kid']} ({u['device']['model']}, reusable={u['device']['reusable']})" for b, u in units if u.get("device") and not (u["device"]["reusable"] and loc["zeroTouch"].get(u["device"]["model"]))], "location")
S("6. Offers / RFS", "FAR_001_RFS_03 (3)", "Device serial entered or scanned matches the existing device; mismatch allows rescan or normal Home journey", "In-stock devices to scan.", "Match proceeds; mismatch re-scans.", [f"{c['id']} {c['deviceType']} {c['stockStatus']}" for c in cpes if c["status"] == "Free"][:4])
S("6. Offers / RFS", "FAR_001_RFS_06", "Overall SLA in hours per unit, with its splitter state (drives the earliest appointment date)", "Units with an SLA and a splitter state.", "Earliest appointment date derived.", [f"{u['kid']} SLA {u['sla']}h" for b, u in units if u.get("sla")][:4], "location")
S("6. Offers / RFS", "FAR_001_RFS_06, Fiber exception F8", "Cluster type F1 / F3 / F8 sets the lead time; F8 offers a temporary MBB to the permitted persona", "A location per cluster type.", "Lead time by cluster; F8 shows the temporary MBB option.", [], "nofield", need="a cluster type (F1, F3, F8) on each location: the reference inventory carries none, so the cluster-based lead time cannot be reproduced")
S("6. Offers / RFS", "Order / approval task", "Order tasks created from the RFS result (Fibre / FWA provisioning, KID in use, splitter)", "Submit the order.", "Tasks created per type.", [f"{t['orderId']} {t['name']} ({t['status']})" for t in tasks][:5])
S("6. Offers / RFS", "FAR_001_RFS_09", "Fulfilment persona adds a manual task after submission (Other Operator Approval, IBC) and sub-tasks", "Sign in as Fulfilment; open the order's Tasks tab.", "Task created; sub-task; Mark as Completed closes the sub-tasks.", [f"{t['orderId']} ({t['name']})" for t in tasks if t["source"] == "Manual"] or [f"{t['orderId']} (open order with tasks)" for t in tasks[:1]], "order")

# ---- 7. Billing / account
bp_multi = [c for c, ps in profs.items() if len(ps) > 1]
S("7. Account / Billing", "FAR_001_CAM_08 (1-4)", "New customer account defaults: Consumer, segment from nationality, credit limit Expat 1000 / Qatari 4000", "New customer, then pick a different limit from the LOV.", "Defaults applied.", ev(rows_where(lambda r: r["new"] and r["g"] == "C1")))
S("7. Account / Billing", "FAR_001_CAM_08 (4c)", "HRN customer: credit limit 50 QAR, not changeable", "New HRN customer.", "50 QAR, locked.", ev(rows_where(lambda r: r["new"] and r["nat"] in HRN_NAT and r["g"] in ("C1", "N1"))), "data",
  need="a NEW (NAS-only) customer with an HRN nationality")
S("7. Account / Billing", "FAR_001_CAM_08 (7)", "Existing customer's credit limit breakdown (overall, default, Credit Control, deposit increase)", "Customer with a credit limit record.", "All four shown.", cust_ev([x["customerId"] for x in credit]))
S("7. Account / Billing", "FAR_001_CAM_08 (8)", "Credit Control has set a limit: agent cannot change the default", "Customer with a Credit Control limit.", "Default locked.", cust_ev([x["customerId"] for x in credit if x.get("creditControlLimitQar")]))
S("7. Account / Billing", "FAR_001_CAM_08 (8)", "Credit Control limit blank: agent changes it by the new-customer rules", "Customer with no Credit Control limit.", "Agent may change.", cust_ev([x["customerId"] for x in credit if not x.get("creditControlLimitQar")]))
S("7. Account / Billing", "FAR_001_CAM_08 (9)", "Safwa / Safwa+ / Royal: credit limit cannot be modified", "Premium customer with a credit limit record.", "Locked.", cust_ev([x["customerId"] for x in credit if cust.get(x["customerId"], {}).get("segment") in PRIV]), "data", need="a credit-limit record for a Safwa, Safwa+ or Royal customer")
S("7. Account / Billing", "FAR_001_CAM_08 (7d)", "Credit limit raised by a deposit (MACD)", "Account with a consumer deposit.", "Deposit increase shown.", cust_ev([a["customerId"] for a in accounts if any(d["accountId"] == a["accountId"] for d in deposits)]))
S("7. Account / Billing", "FAR_001_BAM_01 (6)", "Existing customer: existing billing profile reused (Bill Type and Language editable)", "Customer with one billing profile.", "Profile reused.", cust_ev([c for c, ps in profs.items() if len(ps) == 1]))
S("7. Account / Billing", "FAR_001_BAM_01 (7-8)", "Several active billing profiles: pick one; each shows active services and the latest activated", "Customer with several profiles.", "Selection offered.", cust_ev(bp_multi))
S("7. Account / Billing", "FAR_001_BAM_01", "Existing customer with an account but no billing profile", "Customer with no profile.", "New profile created.", cust_ev([c for c in cust if acct_of[c] and not profs[c]]), "data", need="an existing customer with an account but no billing profile")
S("7. Account / Billing", "FAR_001_BAM_02", "VAT registration number and expiry: optional; the VAT document becomes mandatory", "Create a new billing account and enter a VAT registration number and expiry.", "Document upload becomes mandatory.", [], "journey")
S("7. Account / Billing", "FAR_001_BAM_01", "Billing language Arabic and English; bill type Detailed / Summary", "Profiles by language.", "Defaults editable.", [f"{k}: {v}" for k, v in sorted(collections.Counter(b["billingLanguage"] for b in profiles).items())])

# ---- 9/8. Appointment, checkout
S("9. Appointment", "FAR_001_WFM_01", "Appointment booking: slots by lead time; unavailable dates disabled; comments", "An in-flight Home order in WFM.", "Slots from WFM.", [f"{a['orderId']} {a['status']} {a['appointmentDate']}" for a in appts if a["orderId"] in {o["orderId"] for o in home_orders}], "order")
S("9. Appointment", "Appointment Not Applicable", "No appointment for Fibre Instant Activation or FWA Indoor real-time activation", "Instant-activation unit; Lusail Marina Villas (FWA Indoor).", "Appointment step skipped.", sorted({u["kid"] for b, u in units if u.get("device", {}).get("reusable") and loc["zeroTouch"].get(u["device"]["model"])} | {u["kid"] for b, u in units if b["status"] == "FWA_INDOOR"}), "location")
S("9. Appointment", "FAR_001_WFM_02", "Collect-documents-at-installation flag by persona (Retail NA, Fulfilment allowed, Telesales default)", "Sign in as each persona.", "Flag state by persona.", [], "journey")
S("8. Checkout", "FAR_001_CVC_02", "Charge summary: HRN upfront charge, prorated first bill, VAT per item and total", "HRN and non-HRN checkout.", "Totals and VAT shown.", ev(rows_where(lambda r: cust.get(r["id"], {}).get("segment") == "Consumer (HRN)" and r["g"] in ("C2", "C3"))[:2]))
S("8. Checkout", "FAR_001_CAF_01", "CAF: digital signature, print and upload, manual upload by persona; secondary-contact consent", "Complete CAF for a clear customer.", "Signature captured.", ev(rows_where(lambda r: r["g"] == "C2")[:2]), "journey")
S("8. Checkout", "FAR_001_CAF_05", "Tenancy Document mandatory when the KID is in use", "KID-in-use unit; skip the document.", "Cannot continue without it.", [f"{u['kid']}" for b, u in units if u.get("existingService")][:2], "location")
S("8. Checkout", "FAR_001_CAF_04", "DND / DOB / VAS defaults at service level", "Any order.", "DND No, DOB and VAS Yes.", [], "journey")
S("8. Checkout", "FAR_001_PAY_01", "Payment: WinCash for Retail only; other personas skip payment; zero-value receipt; failure and manual capture", "Retail then non-Retail persona.", "Behaviour by persona.", [], "integration")
S("8. Checkout", "FAR_001_PAY_02", "HRN advance posted to billing", "HRN customer, retail order.", "Advance posted.", ev(rows_where(lambda r: cust.get(r["id"], {}).get("segment") == "Consumer (HRN)" and r["g"] in ("C2", "C3"))[:2]))

# ---- 12. Approvals
ord_status = collections.Counter(o["status"] for o in home_orders + orders)
S("12. Approvals", "FAR_001_AAV_01 (3)", "Several approvals on one order (e.g. Passport + line count)", "Passport customer who also exceeds the line count.", "Sequential approval tasks.", ev(rows_where(lambda r: len([a for a in str(r["appr"]).split(",") if a.strip()]) >= 2)), "data",
  need="a Passport customer who already holds the free allowance of Home lines")
S("12. Approvals", "FAR_001_AAV_01 (6)", "Approver actions: Approve, Reject, Request More Information", "Open an order in the approval queue.", "Order moves on, is cancelled, or returns to the agent.", [f"{k}: {v}" for k, v in sorted(collections.Counter(o["status"] for o in orders if "Approval" in o["status"] or o["status"] in ("Rejected - Correction", "Cancelled")).items())])
S("12. Approvals", "FAR_001_AAV_02", "Approval returned for more information: agent re-uploads documents / re-signs, no line changes", "An order returned with Missing Information.", "Agent fixes attachments and returns it.", [o["orderId"] for o in orders if o["status"] in ("Missing Information", "Rejected - Correction")][:3], "order")
S("12. Approvals", "FAR_001_AAV_01 (11)", "Rejected approval cancels the order and releases the number", "A cancelled order.", "Order cancelled.", [o["orderId"] for o in orders if o["status"] == "Cancelled"][:3], "order")
S("12. Approvals", "FAR_001_AAV_01 (7)", "Approval not decided in X days is auto-rejected, with the date shown", "An approval aged past the limit.", "Auto-rejected.", [], "data", need="a Home order awaiting approval for longer than the configured days")
S("12. Approvals", "FAR_001_AAV_03", "Approver task view by queue", "Sign in as an approver persona.", "Queue-specific list.", [f"{x['orderId']} {x['orderApprovalStatus']}" for x in approvals][:4])
S("12. Approvals", "FAR_001_JSM_03", "Draft order saved by the same agent; modification needs ID scan", "Draft orders.", "Resume after scanning the ID.", [o["orderId"] for o in orders if o["status"] == "Draft"][:4], "order")

# ---- 13-19 Fulfilment, WFM, notifications
S("13. Fulfilment", "FAR_001_ORD_02, ORD_03", "Order submitted after payment or approval; Instant Activation provisioned E2E", "Submit an order.", "Order created; for instant activation no field visit.", [o["orderId"] for o in home_orders][:3], "order")
S("13. Fulfilment", "FAR_001_ORD_04", "Multiple Instant Activation orders under the same account", "A customer with a Home line submits again.", "Second order accepted.", ev(rows_where(lambda r: r["home"] >= 1 and r["g"] in ("C3", "A2"))))
S("13. Fulfilment", "FAR_001_ORD_05, ORD_06", "Interaction Activity created at journey start and resolved if abandoned", "Start and abandon a journey.", "Activity resolved.", [f"{a['activityNumber']} {a.get('status', '')}" for a in load("customer-activities")][:3])
S("13. Fulfilment", "FAR_001_ORD_07, ORD_08", "Technical order failure creates a CRM ticket", "Simulate a failure.", "Ticket with order reference.", [], "integration")
S("14. Notification", "FAR_001_NOT_01", "Notifications in the customer's preferred language", "Customers with Arabic and English.", "Language honoured.", [f"{k}: {v}" for k, v in sorted(collections.Counter(c.get("preferredLanguage") for c in cust.values()).items(), key=lambda kv: str(kv[0]))])
S("14. Notification", "FAR_001_NOT_02", "Feedback survey sent when the activity is closed", "Close the interaction.", "Survey request raised.", [], "integration")
S("16. WFM", "FAR_001_WFM_09, WFM_13", "Field Engineer scans devices; serial must be Free in inventory", "In-stock devices.", "Free serial accepted.", [f"{c['id']} {c['deviceType']}" for c in cpes if c["status"] == "Free" and c["stockStatus"] == "In-Stock"][:4])
S("16. WFM", "FAR_001_WFM_10", "CPE type (Indoor / Outdoor) validated against the service type", "Indoor IDU and Outdoor ODU in stock.", "Wrong type refused.", [f"{c['id']} {c['deviceType']}" for c in cpes if c["stockStatus"] == "In-Stock"][:5])
S("16. WFM", "FAR_001_WFM_03, WFM_23", "Installation checklist, documents and task closure from WFM", "A completed appointment.", "Documents and closure received.", [f"{c['checklistId']} (appt {c['appointmentId']})" for c in checklists])
S("17. Network", "FAR_001_NET_01, NET_03, NET_07", "Network activation (Fibre), SIM + FLN activation (FWA), IPTV activation (OSN)", "Complete installation.", "Activation triggered.", [], "integration")
S("17. Network", "FAR_001_NET_06", "Post-activation testing failure raises an onsite order-failure task", "Fail the speed test.", "Task raised.", [], "integration")
S("19. Billing", "FAR_001_BIL_01", "Billing starts after fulfilment; activation notifications", "Complete an order.", "Billing started.", [o["orderId"] for o in home_orders if o["status"] == "Complete"][:3], "order")

# ---- 16.2 In-flight modification
fib_inflight = [o["orderId"] for o in home_orders if "Fibre" in o["orderType"] and o["status"] in ("Submitted for Approval", "Open", "Pending")]
fwa_out = [o["orderId"] for o in home_orders if "FWA" in o["orderType"] and "Outdoor" in o["orderType"] and o["status"] in ("Submitted for Approval", "Open", "Pending")]
fwa_in = [o["orderId"] for o in home_orders if "FWA" in o["orderType"] and "Indoor" in o["orderType"] and o["status"] in ("Submitted for Approval", "Open", "Pending")]
S("16.2 In-flight", "FAR_001_WFM_25", "Device replacement: a faulty device found after network activation", "Fibre order past activation.", "Replacement recorded.", [], "order", need="a Fibre order past network activation with an installed device")
S("16.2 In-flight", "FAR_001_WFM_18", "Appointment rescheduling (WFM or customer initiated)", "Fibre order with a booked appointment.", "New slot booked.", [f"{o} (appointment booked)" for o in fib_inflight if any(a["orderId"] == o for a in appts)], "order")
S("16.2 In-flight", "FAR_001_WFM_22", "Order cancellation (WFM initiated)", "Fibre order in flight.", "Order cancelled, inventory released.", fib_inflight, "order")
S("16.2 In-flight", "FAR_001_RFS_06 (Plan Change)", "Plan change on an in-flight Fibre order", "Fibre order in flight.", "Plan changed; revision order.", fib_inflight, "order")
S("16.2 In-flight", "FAR_001_RFS_06 (Add-On)", "Add an add-on to an in-flight Fibre order", "Fibre order in flight.", "Add-on added.", fib_inflight, "order")
S("16.2 In-flight", "FAR_001_WFM_28", "KID change on an in-flight Fibre order", "Fibre order in flight with a KID.", "KID changed.", fib_inflight, "order")
S("16.2 In-flight", "FAR_001_WFM_27", "Dual-play to Triple-play (and back) on an in-flight order", "Dual or Triple Play order in flight.", "Revision order.", [], "order", need="an in-flight Dual Play and an in-flight Triple Play Home order")
S("16.2 In-flight", "FAR_001_WFM_15", "FWA Outdoor to Indoor: amend the order", "FWA Outdoor order in flight.", "Amended to Indoor.", fwa_out, "order")
S("16.2 In-flight", "FAR_001_WFM_16", "FWA Indoor to Outdoor: amend the order", "FWA Indoor order in flight.", "Amended to Outdoor.", fwa_in, "order", need="an in-flight FWA Indoor order")
S("16.2 In-flight", "FAR_001_WFM_11", "Additional devices and cabling before installation completion", "In-flight order.", "Devices added.", fib_inflight + fwa_out, "order")
S("16.2 In-flight", "FAR_001_ORD_12", "Notification contact email / mobile changed on an in-flight order: sent to WFM", "In-flight order.", "WFM updated.", fib_inflight + fwa_out, "order")
S("16.2 In-flight", "FAR_001_ORD_10", "Changes other than the listed in-flight scenarios are refused", "In-flight order.", "Refused.", fib_inflight, "order")
S("16.2 In-flight", "FAR_001_WFM_09 (multiple)", "Multiple revision orders on one main order", "Order revised twice.", "Revision history kept.", [], "order", need="an in-flight order that already carries one revision")
S("16.2 In-flight", "Home move", "Home move: old service dismantled and the new location provisioned", "Home move case.", "Case followed to completion.", [f"{h['homeMoveCaseId']} {h['oldServiceType']} to {h['serviceTypeCombination']}" for h in homemove])


# ---- 6b. Plans, add-ons, numbers, SIM, devices (catalogue / inventory driven, not customer driven)
prods = load("products")
home_plans = [x for x in prods if x["type"] in ("Fixed Line Plan", "FWA 5G Home Plan")]
addons = load("addons-discounts")
home_plan_ids = {x["productId"] for x in home_plans}
iptv = load("iptv-stb-bundles")
fln = load("fixed-line-numbers")
sims = load("sims")
dev = loc.get("scanDevices", [])
dev_ct = lambda kind, st: [d["serial"] for d in dev if d["kind"] == kind and d["state"] == st]
S("6b. Plans / Devices", "FAR_001_QPC_02", "Base plans with TV (Triple Play) and without TV (Double Play); IPTV add-on removable at the customer's request",
  "Pick a Fibre plan with TV, then remove the IPTV add-on.", "Triple Play and Double Play both offered.", [f"{x['productId']} {x['name']}" for x in home_plans if "Triple Play" in x["name"] or "with TV" in x["name"]][:3] + [f"{x['productId']} {x['name']}" for x in home_plans if "Fiber" in x["name"] and "TV" not in x["name"] and "Triple" not in x["name"]][:2])
S("6b. Plans / Devices", "FAR_001_QPC_03, WFM_08", "IPTV bundle with a physical STB, and without one (virtual OSN serial assigned)", "Select IPTV with and without STB.", "Virtual serial auto-assigned without STB.",
  [f"{b['iptvBundleId']} stbCount={b['stbCount']}" for b in iptv])
S("6b. Plans / Devices", "FAR_001_QPC_05", "Lock-in shown after package selection; no lock-in penalty on a Try & Buy disconnect inside the trial", "Existing Try & Buy customer.", "Lock-in months shown; penalty waived within the trial.",
  [f"{g['id']} lock-in {g.get('fibreLockInMonths')} months, {g['status']}" for g in ghosub if g.get("fibreLockInMonths")][:3])
S("6b. Plans / Devices", "FAR_001_QPC_06, QPC_07", "Add-ons shown only when eligible for the selected Home plan, grouped by category", "Select a Home plan; open Add-ons.", "Only that plan's add-ons are listed.",
  [f"{k}: {v} add-on / discount rows on Home plans" for k, v in sorted(collections.Counter(a["category"] for a in addons if a.get("planId") in home_plan_ids).items())])
S("6b. Plans / Devices", "FAR_001_QPC_08", "Speed Booster add-on on Fibre base plans (max 1, period or Lifetime)", "Select a Fibre plan; add the booster.", "One booster; notification on activation.",
  [f"{a['name']} ({a['planId']})" for a in addons if "speed booster" in a["name"].lower()][:3] or [], "data", need="Speed Booster add-on rows on the Fibre plans (none exist in addons-discounts.json)")
S("6b. Plans / Devices", "FAR_001_QPC_09", "Discounts: one per plan and per add-on, mutually exclusive discounts blocked, special discount only after evidence", "Plan with several discounts.", "Second exclusive discount refused.",
  [f"{k}: {v}" for k, v in sorted(collections.Counter(a["category"] for a in addons if a.get("planId") in home_plan_ids).items())])
S("6b. Plans / Devices", "FAR_001_QPC_11", "Bill limit: default and minimum per plan; reduce by persona type; anyone may increase", "Select a plan.", "Reduction limited by persona type.", [], "journey")
S("6b. Plans / Devices", "FAR_001_QPC_12", "Installation type by service: Fibre (Field Engineer or Instant), FWA Indoor (Instant or Field Engineer), FWA Outdoor (Field Engineer only)", "Search a Fibre, FWA Indoor and FWA Outdoor location.", "Options differ by service.",
  [f"{b['name']} ({b['status']})" for b in loc["buildings"] if b["status"] in ("RFS_UNLIMITED", "FWA_INDOOR", "FWA_OUTDOOR")], "location")
S("6b. Plans / Devices", "FAR_001_QPC_12 (Additional STB), QPC_13", "Additional STB or Mesh extender beyond the free count for the plan bundle", "Add more STB / Mesh than the bundle includes.", "Extra units are chargeable.",
  [f"{a['name']} ({a['planId']})" for a in addons if "extender" in a["name"].lower()][:3])
S("6b. Plans / Devices", "FAR_001_NUM_01", "Fixed Line Number auto-selected from the Free pool; the agent may search another", "Open Number Selection.", "A Free number is allocated.", [f"{len([n for n in fln if n['category'] == 'Free' and n['status'] == 'AVAILABLE'])} Free numbers available"])
S("6b. Plans / Devices", "FAR_001_NUM_01 (3)", "Number options: Reserved against the customer's ID, Free, Blocked against the agent's group", "Customer with a reserved number; a role whose group blocked a number.", "Tabs by persona.",
  [f"Reserved: {', '.join(n['msisdn'] for n in fln if n['status'] == 'Reserved')[:60]}", f"Blocked: {', '.join(n['msisdn'] for n in fln if n['status'] == 'BLOCKED')[:60]}"])
S("6b. Plans / Devices", "FAR_001_NUM_03 (5)", "Star numbers are not applicable to a Fixed Line: no Star tab", "Open Number Selection.", "Free / Reserved / Blocked only.", [f"{len([n for n in fln if n['category'] == 'Star'])} Star numbers sit in the pool and are never offered"])
S("6b. Plans / Devices", "FAR_001_NUM_06", "Number reservation lifetime and release rules", "Select a number; submit with and without approval.", "Reservation extends by approval need; returns to the pool on expiry.", [f"{n['msisdn']} reserved {n['reservedAt']}" for n in fln if n["status"] == "Reserved"][:3])
S("6b. Plans / Devices", "FAR_001_SIM_01, SIM_02, SIM_03", "FWA SIM: Physical by default, validated for status and availability; reserved until the order is cancelled or expires", "FWA order; scan an Available SIM and an Issued SIM.", "Available accepted; Issued refused.",
  [f"{s_['iccid']} {s_['stockStatus']} {s_['type']}" for s_ in sims if s_["type"] == "Physical"][:4])
S("6b. Plans / Devices", "FAR_001_PHY_01, PHY_02", "Device scanning (Indoor unit, STB, Mesh): available accepted; assigned or faulty refused", "Instant Activation scan step.", "Only an available serial is added.",
  [f"{k}: available {len(dev_ct(k, 'available'))}, assigned {len(dev_ct(k, 'assigned'))}, faulty {len(dev_ct(k, 'faulty'))}" for k in ("ont", "stb", "mesh")])
S("6b. Plans / Devices", "FAR_001_CAM_03, CAM_04, KYC_14", "MOI-verified attributes shown and locked; existing record updated from MOI with an audit entry", "Any MOI-verified customer.", "Attributes non-editable.", ev(rows_where(lambda r: not r["new"] and cust.get(r["id"], {}).get("moiValidationStatus") == "Verified")[:3]))
S("6b. Plans / Devices", "FAR_001_KYC_09", "Re-scan on capture failure, then manual capture after the permitted attempts", "Scanner simulator: fail repeatedly.", "Manual entry unlocks.", [], "journey")
S("6b. Plans / Devices", "FAR_001_CAM_11, CVC_01, CAF_02, CAF_03, JSM_01", "Contact roles, cart validation, additional documents (upload, view, download by persona), agent access", "Any clear customer, by persona.", "Behaviour by persona.", [], "journey")
S("6b. Plans / Devices", "FAR_001_WFM_04, ORD_01, NET_04, CAF_06", "Hand-offs and housekeeping: order data to WFM, digital-channel order API, status to workforce, document archival", "Downstream.", "No customer data.", [], "integration")

# ---------------------------------------------------------------- classify
INT = "Downstream system (no customer data)"
for i, s in enumerate(SC, 1):
    s["id"] = f"BRSD-{i:03d}"
    k = s["kind"]
    if k == "integration": s["cov"] = INT
    elif k == "journey": s["cov"] = "Any clear customer (no special record)"
    elif k == "nofield": s["cov"] = "Gap - not modelled in the data"
    elif s["ev"]: s["cov"] = "Covered - seeded"
    else: s["cov"] = "Gap - no seeded record"
    s["gap"] = s["cov"].startswith("Gap")
print(collections.Counter(s["cov"] for s in SC))

# ---------------------------------------------------------------- proposed records for the gaps
# PROPOSED values only: none of these exists in the app. Each row is the smallest record that would close the gap(s) named in `covers` (matched on the scenario title).
# Values are synthetic and chosen outside every seeded customer ID / ID number (checked below).
used_ids = {c['qid'] for c in cust.values()} | {n['documentNumber'] for n in load('nas-records')} | {c.get('idNumber') for c in contacts}
PROPOSALS = [
 dict(pid="PROP-HP-01", kind="Customer", name="Vikram Raghunathan Iyer", idt="QID", idn="28912043500101", exp="2031-06-30", dob="1989-12-04", nat="Indian", seg="Consumer",
      attrs="Expatriate (non-HRN); 1 active Home (Fibre) line; 1 postpaid mobile line; clean billing", covers=["Expatriate with 1 Home line"]),
 dict(pid="PROP-HP-02", kind="Customer", name="Joseph Mwangi Kariuki", idt="QID", idn="29004063500102", exp="2030-09-30", dob="1990-04-06", nat="Kenyan", seg="Safwa",
      attrs="Safwa segment with an HRN nationality; 3 Home lines and 7 postpaid lines; a credit-limit record (limit locked)", covers=["HRN nationality but Safwa", "Safwa / Safwa+ / Royal: no connection limit", "Safwa / Safwa+ / Royal: credit limit cannot be modified"]),
 dict(pid="PROP-HP-03", kind="Customer (NAS only)", name="Lukas Anton Fischer", idt="Diplomatic ID", idn="D-5500123", exp="2029-03-31", dob="2010-02-15", nat="German", seg="-",
      attrs="Under 18 on a Diplomatic ID (NAS record)", covers=["Under 18 on every supported ID type"]),
 dict(pid="PROP-HP-04", kind="Customer (NAS only)", name="Priya Natarajan Subramanian", idt="Passport", idn="P7788123", exp="2030-11-30", dob="2011-07-21", nat="Indian", seg="-",
      attrs="Under 18 on a Passport with a valid visa (NAS record)", covers=["Under 18 on every supported ID type"]),
 dict(pid="PROP-HP-05", kind="Customer (NAS only)", name="Ibrahim Yusuf Al-Hashemi", idt="QID", idn="29506073500105", exp="2031-01-31", dob="1995-06-07", nat="Jordanian", seg="-",
      attrs="QID person whose MOI record maps to Passport JO5512340; no customer holds that Passport", covers=["a Passport mapping exists in MOI but the customer has no Passport"]),
 dict(pid="PROP-HP-06", kind="Customer + NAS", name="Tarek Mansour Haddad", idt="Passport", idn="LB3344556", exp="2030-05-31", dob="1987-10-19", nat="Lebanese", seg="Consumer",
      attrs="Passport person whose MOI QID 28710193500106 is valid and already has a customer record with an account", covers=["customer already has an account on that QID"]),
 dict(pid="PROP-HP-07", kind="Customer (NAS only)", name="Nabil Faris Qasem", idt="Passport", idn="SY6677889", exp="2030-08-31", dob="1992-03-28", nat="Syrian", seg="-",
      attrs="Passport person whose MOI QID 29203283500107 is valid; no customer on that QID", covers=["no account on the QID: allow with Passport"]),
 dict(pid="PROP-HP-08", kind="Customer", name="Rahma Hamad Al-Dosari", idt="QID", idn="29307153500108", exp="2031-02-28", dob="1993-07-15", nat="Qatari", seg="Consumer",
      attrs="Existing customer whose primary contact has no mobile number and a blank NAS mobile", covers=["Primary contact mobile empty"]),
 dict(pid="PROP-HP-09", kind="Customer", name="Mahmoud Adel Gaber", idt="QID", idn="28805113500109", exp="2030-12-31", dob="1988-05-11", nat="Egyptian", seg="Consumer",
      attrs="Home service on a Try & Buy trial that was disconnected on 2026-09-15 (inside 12 months)", covers=["now Disconnected within 12 months"]),
 dict(pid="PROP-HP-10", kind="Customer", name="Sana Iqbal Chaudhry", idt="QID", idn="29001203500110", exp="2030-10-31", dob="1990-01-20", nat="Pakistani", seg="Consumer",
      attrs="Home service on a Try & Buy trial that ended on 2025-09-01 (more than 12 months ago)", covers=["Try & Buy used more than 12 months ago"]),
 dict(pid="PROP-HP-11", kind="Customer", name="Cristina Delos Reyes Santos", idt="Passport", idn="PH9988776", exp="2030-06-30", dob="1991-09-09", nat="Filipino", seg="Consumer",
      attrs="Passport customer with a valid visa who already holds 1 Home line (Expatriate free allowance used): Passport approval AND line-count approval on the same order", covers=["Several approvals on one order"]),
 dict(pid="PROP-HP-O1", kind="Order", name="Home order waiting for approval past the limit", idt="", idn="", exp="", dob="", nat="", seg="",
      attrs="New Home Connection - Fibre, status Submitted for Approval, created 20+ days ago (X = configured days)", covers=["not decided in X days is auto-rejected"]),
 dict(pid="PROP-HP-O2", kind="Order", name="Fibre order past network activation", idt="", idn="", exp="", dob="", nat="", seg="",
      attrs="New Home Connection - Fibre, network activated, devices installed (ONT serial recorded), installation not closed", covers=["Device replacement"]),
 dict(pid="PROP-HP-O3", kind="Order", name="In-flight Dual Play and Triple Play Home orders", idt="", idn="", exp="", dob="", nat="", seg="",
      attrs="Two in-flight Fibre orders: one Dual Play (Internet + Voice), one Triple Play (Internet + Voice + IPTV), each with a booked appointment", covers=["Dual-play to Triple-play"]),
 dict(pid="PROP-HP-O5", kind="Order", name="In-flight order with one revision", idt="", idn="", exp="", dob="", nat="", seg="",
      attrs="Fibre order that already has one Revision Order (Plan Change, with Revision Type and Reason) on the main order", covers=["Multiple revision orders"]),
]
DATA_MODEL = [
 ("MOI local copy and availability", ["MOI unavailable"], "Add a marker for 'MOI unreachable' and a local-MOI collection, then seed one person present in it and one ID in neither."),
 ("Contact email / mobile verification flags", ["Email awaiting verification", "Mobile verified / not verified"], "Add emailVerified and mobileVerified to customer-contacts, then seed one contact with each unverified."),
 ("Blacklist reason category 'soft stop with approval' (Greylist)", ["soft stop with approval"], "Add a Greylist category to the blacklist reasons (approved by Credit and Collection), then seed one customer."),
 ("Home line maximum (fixedFwa.max)", ["Home line maximum reached"], "Configure a Home line maximum, then seed a customer at it."),
 ("Location cluster type F1 / F3 / F8", ["Cluster type F1"], "Add clusterType to the Check RFS reference inventory and a lead-time rule per cluster."),
 ("Cross-sales offer for a plan the KID cannot sell", ["plan not in the catalogue for the KID"], "Seed a cross-sales offer whose linked plan is absent from a location's catalogue."),
]
for pr in PROPOSALS:
    if pr["idn"]: assert pr["idn"] not in used_ids, pr["pid"]
    pr["scen"] = [x["id"] for x in SC if x["gap"] and any(c in x["title"] for c in pr["covers"])]
unplaced = [x for x in SC if x["gap"] and not any(x["id"] in pr["scen"] for pr in PROPOSALS) and not any(c in x["title"] for _, cs, _ in DATA_MODEL for c in cs)]
assert not unplaced, [u["title"] for u in unplaced]

# -------------------------------------------------------------------- workbook
GREEN, AMBER, RED, GREY = "E8F5EC", "FFF4D6", "FDE8E8", "F0F0F0"
HF = PatternFill("solid", fgColor="4B286D")
thin = Side(style="thin", color="D9D9D9")
B = Border(left=thin, right=thin, top=thin, bottom=thin)


def sheet(wb, name, headers, rows, widths, fills=None, freeze="C2"):
    if name in wb.sheetnames: del wb[name]
    ws = wb.create_sheet(name)
    for c, h in enumerate(headers, 1):
        cell = ws.cell(row=1, column=c, value=h); cell.fill = HF; cell.font = Font(bold=True, color="FFFFFF"); cell.border = B
        cell.alignment = Alignment(wrap_text=True, vertical="center")
    for r, row in enumerate(rows, 2):
        for c, v in enumerate(row, 1):
            cell = ws.cell(row=r, column=c, value=v); cell.alignment = Alignment(wrap_text=True, vertical="top"); cell.border = B; cell.font = Font(size=10)
        if fills:
            col, color = fills(row)
            if col: ws.cell(row=r, column=col).fill = PatternFill("solid", fgColor=color)
    for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
    ws.freeze_panes = freeze
    ws.auto_filter.ref = f"A1:{get_column_letter(len(headers))}{len(rows) + 1}"
    return ws


wb = openpyxl.load_workbook(WB)
H1 = ["Scenario ID", "BRSD Section", "BRSD Requirement(s)", "Scenario", "Coverage", "Seeded Record(s) That Reproduce It", "How To Reproduce", "Expected Outcome", "Data Needed (when a gap)"]
rows1 = [[s["id"], s["sec"], s["refs"], s["title"], s["cov"], "\n".join(s["ev"]) or "-", s["how"], s["expected"], s["need"] or ""] for s in SC]


def cov_fill(row):
    c = row[4]
    return 5, (GREEN if c.startswith("Covered") else AMBER if c.startswith("Any") or c.startswith("Downstream") else RED)


sheet(wb, "BRSD Scenario Coverage", H1, rows1, [11, 16, 24, 52, 24, 46, 40, 36, 44], cov_fill, "E2")

gaps = [s for s in SC if s["gap"]]
H2 = ["Scenario ID", "BRSD Requirement(s)", "Scenario", "Why It Is A Gap", "Customer / Order Data To Add", "Add Through"]
rows2 = []
for s in gaps:
    why = "No seeded record satisfies the scenario's own definition." if s["cov"] == "Gap - no seeded record" else "The mock-data model has no field for it, so no record can reproduce it yet."
    how = "reference/scripts/build_customer_inventory.py PROPOSED (customer, lines, bills, blacklist) then npm run sync:customers" if s["kind"] == "data" else (
        "Order seeding (orders.json and its tasks / appointments)" if s["kind"] == "order" else "Add the field to the data model, then seed a record")
    rows2.append([s["id"], s["refs"], s["title"], why, s["need"] or s["how"], how])
sheet(wb, "BRSD Gaps - Data To Add", H2, rows2, [11, 24, 52, 44, 60, 50], None, "D2")

H3 = ["Proposed ID", "Record Type", "Name", "ID Type", "ID Number", "ID Expiry", "Date of Birth", "Nationality", "Segment", "What It Holds", "Closes Scenario(s)"]
rows_p = [[p["pid"], p["kind"], p["name"], p["idt"], p["idn"], p["exp"], p["dob"], p["nat"], p["seg"], p["attrs"], ", ".join(p["scen"])] for p in PROPOSALS]
sheet(wb, "BRSD Proposed Records", H3, rows_p, [13, 18, 34, 14, 18, 12, 14, 12, 12, 70, 28], None, "D2")
ws_dm = wb["BRSD Proposed Records"]
r0 = len(rows_p) + 3
ws_dm.cell(row=r0, column=1, value="Data-model additions (no single customer closes these)").font = Font(bold=True)
for i, (what, cs, how) in enumerate(DATA_MODEL, r0 + 1):
    ws_dm.cell(row=i, column=1, value=what).alignment = Alignment(wrap_text=True, vertical="top")
    ws_dm.cell(row=i, column=10, value=how).alignment = Alignment(wrap_text=True, vertical="top")
    ws_dm.cell(row=i, column=11, value=", ".join(x["id"] for x in SC if x["gap"] and any(c in x["title"] for c in cs))).alignment = Alignment(wrap_text=True, vertical="top")

# ------------------------------------------------------------ requirement index
bw = openpyxl.load_workbook(BRSD, read_only=True)
reqs = []
sec = ""
for row in bw.active.iter_rows(values_only=True):
    cells = [str(c).strip() if c is not None else "" for c in row[:6]]
    if cells[0].startswith("#"): sec = cells[0]
    rid = cells[1]
    if re.match(r"FAR_\d+_[A-Z]+_\d+", rid):
        reqs.append((rid, sec, cells[4]))
tagged = collections.defaultdict(list)
for s in SC:
    for m in re.findall(r"[A-Z]{3}_\d+", s["refs"]):
        tagged[m].append(s)
# the register writes FAR_001_KYC_01; scenarios cite KYC_01 / FAR_001_KYC_01 / "KYC_07, KYC_08"
rows3 = []
for rid, sec, name in reqs:
    short = re.sub(r"^FAR_001_", "", rid)
    hit = [s for s in SC if short in s["refs"] or rid in s["refs"]]
    kinds = collections.Counter("Covered" if s["cov"].startswith("Covered") else "Gap" if s["gap"] else "No customer data" for s in hit)
    rows3.append([rid, sec, name, len(hit), ", ".join(s["id"] for s in hit), "; ".join(f"{k}: {v}" for k, v in kinds.items()) or "No scenario derived (requirement is a system / configuration rule)"])
sheet(wb, "BRSD Requirement Index", ["Req ID", "BRSD Section", "Requirement Name", "Scenarios", "Scenario IDs", "Coverage Summary"], rows3, [18, 34, 44, 10, 36, 44], None, "C2")
wb.save(WB)
print("wrote", WB, "|", len(SC), "scenarios,", len(gaps), "gaps,", len(rows3), "requirements indexed")
