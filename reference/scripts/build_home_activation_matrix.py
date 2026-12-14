#!/usr/bin/env python3
"""Builds reference/outputs/Home_Postpaid_Activation_Navigation_Matrix.xlsx.

The page statuses are not typed here: `reference/scripts/home_activation_flow.mjs` evaluates the journey's own step rules (skip / autoPass of fixedLineSteps, over draft values built by
rfsDraftValues) for every scenario and this script lays the result out. Regenerate whenever a Home Postpaid Activation step, its skip / autoPass rule, a Check RFS outcome or a plan entry point changes:

    python3 reference/scripts/build_home_activation_matrix.py
"""
import json
import subprocess
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'reference' / 'outputs' / 'Home_Postpaid_Activation_Navigation_Matrix.xlsx'

proc = subprocess.run(['node', 'reference/scripts/home_activation_flow.mjs'], cwd=ROOT, capture_output=True, text=True)
if proc.returncode != 0:
    sys.exit(f'home_activation_flow.mjs failed:\n{proc.stderr[-2000:]}')
data = json.loads(proc.stdout[proc.stdout.index('{'):])
PAGES, SCEN = data['pages'], data['scenarios']
D, S, A, C = data['statuses']['D'], data['statuses']['S'], data['statuses']['A'], data['statuses']['C']
BEFORE = 'Completed before'
page = {p['key']: p for p in PAGES}

# Pages whose status depends on a condition, and the condition (read from the step's rule).
CONDITION = {
    'representative': 'Shown only when the order is for a Customer Representative (isRepresentativeOrder); none of these scenarios is.',
    'deviceScan': 'Shown only for Fiber with Instant Activation; skipped for every other order.',
    'homeOffers': 'Passes through by itself when the journey opens with an offer carried or the product known; the plan wait is only for a carried home offer.',
    'plan': 'Skipped only when a carried Recommended Offers plan is a plan of this connection AND its credit check passed; otherwise shown (its panel is where a balance is acknowledged).',
    'planExtras': "Auto-proceeds unless 'Customise Add-ons' was pressed on a Standard Plan; always passed for an Offers or Recommended Offers plan (pre-bundled).",
    'number': 'Auto-proceeds when the system allocated the number (none reserved for the customer); shown when a number is reserved for the customer.',
    'fwaSim': 'Shown only for FWA with Instant Activation.',
    'appointment': 'Shown for Continue (Field Engineer); skipped for Instant Activation.',
}

RULE = {
    'checkRfs': 'The page where the scenario is chosen: a search or a Demo shortcut returns one of the five outcomes; Instant Activation / Continue start the journey.',
    'contact': 'The customer is identified before Check RFS hands over (or on the common Contact page first); the journey opens past it.',
    'representative': 'The Authorized Person page of a Customer Representative order.',
    'address': 'Skipped: Check RFS gave the address (rfsStarted).',
    'productSelection': 'Skipped: Check RFS named the product (rfsStarted).',
    'feasibility': 'The Check RFS result kept in the Journey Summary; the journey opens past it. Back / Edit from the next page returns to Check RFS.',
    'deviceScan': "Fiber Instant Activation: the ONT serial is scanned and added to the cart; offers 'Continue' beside 'Instant Activation'.",
    'homeOffers': "The home Recommended Offers page; with an offer carried it passes through once its plan is settled (or after a 2.5 s fallback), with none the journey opens past it.",
    'plan': 'Offers tab (pre-bundled plans) and Standard Plans tab (Fiber: Dual / Triple Play cards; 5G Home: 5G Indoor / Outdoor cards); the credit check runs here.',
    'planExtras': "The plan's optional add-ons; the plan's free add-ons are on the order even when this page is passed over.",
    'number': 'The Fixed Line Number: allocated from the Free pool, or the number reserved for the customer.',
    'fwaSim': 'FWA Instant Activation: CPE and SIM scanned in the journey.',
    'installationAddress': 'The address Check RFS identified is the confirmed one; it is put on the order here.',
    'billingAccount': 'The billing account is resolved for the agent (Billing Address = Installation Address for a new customer).',
    'appointment': 'The installation appointment (Field Engineer orders): dates from the first available, slots left per date.',
    'checkout': 'The Order Summary: plan, add-ons, devices, charges, approximate bills.',
    'caf': 'Terms and the customer signature (digital or print and sign).',
    'payment': 'Payment; moves on once paid and submits the order.',
}


def leave_control(sc, key):
    entry = sc['entry']
    if key == 'checkRfs':
        return 'Instant Activation' if sc['activation'].startswith('Instant') else 'Continue'
    if key == 'deviceScan':
        return "Instant Activation (device in the cart); 'Continue' switches the order to Field Engineer"
    if key == 'plan':
        if entry.startswith('Offers'):
            return 'Choosing a plan card only selects it; Continue goes on (Add-ons are passed over: the plan is pre-bundled)'
        if entry == 'Standard Plans':
            return 'Continue (Add-ons are passed over)'
        if entry == 'Standard Plans + Customise Add-ons':
            return "'Customise Add-ons' (opens Add-ons)"
        return 'Continue'
    if key == 'planExtras':
        return 'Continue'
    if key == 'number':
        return 'Continue'
    if key == 'fwaSim':
        return 'Continue (SIM and CPE validated)'
    if key == 'appointment':
        return 'Continue (appointment booked)'
    if key == 'checkout':
        return 'Continue'
    if key == 'caf':
        return 'Continue (customer signed)'
    if key == 'payment':
        return 'Pay: the order is submitted'
    return ''


def reason(sc, key, status):
    fs = sc['flowStatus']
    entry = sc['entry']
    if key == 'checkRfs':
        return f"Outcome: {sc['rfs']} ({sc['service']}, unit {sc['unit']}). {sc['activationNote']}."
    if key == 'contact':
        return 'Customer already identified; the journey opens past it.'
    if key == 'representative':
        return CONDITION['representative']
    if key == 'address':
        return 'Check RFS supplied the address (rfsStarted).'
    if key == 'productSelection':
        return 'Check RFS named the product (rfsStarted).'
    if key == 'feasibility':
        return 'Journey opens past it; kept in the Journey Summary; Back/Edit returns to Check RFS.'
    if key == 'deviceScan':
        return 'Fiber with Instant Activation: the ONT is scanned here.' if status == D else ('Only Fiber with Instant Activation scans an ONT.' if sc['service'] == 'Fibre' else 'Not Fiber: no ONT to scan (5G Home CPE is handled by SIM Selection / the field engineer).')
    if key == 'homeOffers':
        if sc['kind'] == 'edge':
            return "The carried offer does not fit the service Check RFS found, so it is dropped and this page stays open listing offers; the agent chooses an offer here (or Start Another Journey > New Home, which opens Offers & Plans)."
        if entry == 'Recommended Offers':
            return "Passes through once the offer's plan is settled and its credit check read (2.5 s fallback)."
        return 'No offer carried: the journey opens past it, on Offers & Plans.'
    if key == 'plan':
        if status == S:
            return "Skipped: the accepted offer's plan is a plan of this connection and its credit check passed. (If the credit check did not pass, the page is shown.) Edit from the Order Summary returns to Number & Devices."
        if sc['kind'] == 'edge':
            return 'Skipped once the agent chooses a fitting offer on Recommended Offers. Offers & Plans opens only through Start Another Journey > New Home.'
        return 'Shown: the agent chooses the plan here.'
    if key == 'planExtras':
        if status == D:
            return "Shown: 'Customise Add-ons' was pressed on a Standard Plan."
        if entry.startswith('Offers') or entry == 'Recommended Offers':
            return 'Passed over: an Offers or Recommended Offers plan is pre-bundled and takes no add-ons. Its free add-ons are applied automatically.'
        return "Passed over: 'Customise Add-ons' was not pressed. The plan's free add-ons are applied automatically."
    if key == 'number':
        return 'Passed over: the system allocated a Fixed Line Number (none reserved for the customer); viewable from the rail. Shown instead when a number is reserved for the customer.'
    if key == 'fwaSim':
        return 'FWA with Instant Activation: CPE and Physical SIM are scanned here.' if status == D else ('Skipped: not an FWA order.' if sc['service'] == 'Fibre' else 'Skipped: Continue (the field engineer scans the SIM and CPE).')
    if key == 'installationAddress':
        return 'Passed over: the address from Check RFS (with a KID) is the confirmed one.'
    if key == 'billingAccount':
        return 'Passed over: the billing account is resolved for the agent.'
    if key == 'appointment':
        return 'Shown: Field Engineer (Continue) books the installation visit.' if status == D else 'Skipped: Instant Activation has no installation visit (devices are scanned in the journey).'
    if key == 'checkout':
        return 'Always shown.'
    if key == 'caf':
        return 'Always shown.'
    if key == 'payment':
        return 'Always shown; submits the order once paid.'
    return ''


# ---- styles ------------------------------------------------------------------------------------------------------------------------
FILL = {
    D: PatternFill('solid', fgColor='C6EFCE'),
    S: PatternFill('solid', fgColor='D9D9D9'),
    A: PatternFill('solid', fgColor='FFE699'),
    C: PatternFill('solid', fgColor='D9C2E8'),
    BEFORE: PatternFill('solid', fgColor='DDEBF7'),
}
HEAD = PatternFill('solid', fgColor='E60000')
HEAD_FONT = Font(bold=True, color='FFFFFF')
THIN = Side(style='thin', color='BFBFBF')
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical='top')
CENTER = Alignment(wrap_text=True, vertical='center', horizontal='center')


def header(ws, row, values, widths=None):
    for i, v in enumerate(values, 1):
        c = ws.cell(row=row, column=i, value=v)
        c.fill, c.font, c.alignment, c.border = HEAD, HEAD_FONT, CENTER, BORDER
    if widths:
        for i, w in enumerate(widths, 1):
            ws.column_dimensions[get_column_letter(i)].width = w


def landing(sc):
    """The pages the agent actually lands on, in order (Displayed only; Auto-proceeds / Skipped / Completed pages are passed over)."""
    return [p['key'] for p in PAGES if sc['flowStatus'][p['key']] == D]


wb = Workbook()

# ---- 1. Read Me --------------------------------------------------------------------------------------------------------------------
ws = wb.active
ws.title = 'Read Me'
lines = [
    ('Home Postpaid Activation - Navigation Matrix', True),
    ('New Home Connection (Fiber, Fixed Line and 5G Home / FWA): the page flow and navigation for every combination of plan-selection entry point and Service Feasibility outcome.', False),
    ('', False),
    ('How to read it', True),
    ('Navigation Matrix: one row per scenario, one column per page, each cell the page\'s status. "Pages the agent lands on" is the sequence the agent actually sees.', False),
    ('Flow Detail: the same scenarios page by page: status, why, how the agent leaves the page, and the next page.', False),
    ('Page Rules: each page, the rule that decides its status and where that rule lives in the source.', False),
    ('Scenario Inputs: the Check RFS outcomes (the demo building, unit and device behind each), the plan entry points, and which combinations offer Instant Activation.', False),
    ('Evidence & Gaps: what was confirmed by driving the running app, what is derived from the step rules only, and the edge cases.', False),
    ('', False),
    ('Status legend', True),
    (f'{D}: the agent lands on the page.', False),
    (f'{S}: the page is not in this journey for this order (skip rule true); it does not appear.', False),
    (f'{A}: the page is in the journey but passed over by itself (autoPass / pass-through); it stays in the Journey Summary rail and can be opened from it.', False),
    (f'{C}: the page appears only under a condition, stated in the Condition column; the scenario does not meet it.', False),
    (f'{BEFORE}: done before the journey opens (the customer is identified before Check RFS hands over).', False),
    ('A dagger (†) beside a status marks a page whose status depends on a condition (see Page Rules).', False),
    ('', False),
    ('Scope and assumptions', True),
    ('Role: Retail Sales (ROLE-01), a role that scans devices, so Instant Activation is available where the unit allows it. A role without device-scan runs every order as Continue.', False),
    ('Customer: identified, not a Customer Representative order; no Fixed Line Number reserved for them (the system allocates one); the credit check passes.', False),
    ('A plan card (Offers, Standard Plans, Special Offers) only selects; Continue moves on. On Recommended Offers, Select Offer goes straight to the next page.', False),
    ('Recommended Offers rows assume the offer fits the service (a fibre offer for a Fiber result, the 5G Outdoor offer for a 5G Home result). An offer of the wrong kind never starts the journey (see Evidence & Gaps).', False),
    ('', False),
    ('Generated: do not edit by hand. Regenerate with  python3 reference/scripts/build_home_activation_matrix.py  (it runs reference/scripts/home_activation_flow.mjs, which evaluates the step rules).', False),
]
for i, (t, b) in enumerate(lines, 1):
    c = ws.cell(row=i, column=1, value=t)
    c.font = Font(bold=b, size=14 if i == 1 else 11)
    c.alignment = Alignment(wrap_text=True, vertical='top')
ws.column_dimensions['A'].width = 150

# ---- 2. Navigation Matrix -----------------------------------------------------------------------------------------------------------
ws = wb.create_sheet('Navigation Matrix')
cols = ['Scenario', 'Service Feasibility option', 'Service', 'Activation', 'Plan selection entry point', 'Plan'] + [p['label'] for p in PAGES] + ['Pages the agent lands on (in order)', 'Pages seen']
header(ws, 1, cols, [60, 28, 16, 28, 30, 30] + [17] * len(PAGES) + [90, 9])
ws.row_dimensions[1].height = 60
for r, sc in enumerate(SCEN, 2):
    seq = landing(sc)
    row = [f"{sc['rfs']} | {'Instant Activation' if sc['activation'].startswith('Instant') else 'Continue'} | {sc['entry']}", sc['rfs'], sc['service'], sc['activation'], sc['entry'], sc['plan']]
    for p in PAGES:
        st = sc['flowStatus'][p['key']]
        row.append(st + (' †' if p['key'] in CONDITION and st != C else ''))
    row += [' > '.join(page[k]['label'] for k in seq) + ' > Order confirmation', len(seq) + 1]
    for i, v in enumerate(row, 1):
        c = ws.cell(row=r, column=i, value=v)
        c.border, c.alignment = BORDER, WRAP
        if 7 <= i < 7 + len(PAGES):
            key = v.replace(' †', '')
            c.fill = FILL.get(key, PatternFill())
            c.alignment = CENTER
ws.freeze_panes = 'G2'
ws.auto_filter.ref = f'A1:{get_column_letter(len(cols))}{len(SCEN) + 1}'

# ---- 3. Flow Detail -------------------------------------------------------------------------------------------------------------------
ws = wb.create_sheet('Flow Detail')
header(ws, 1, ['Scenario', 'Service Feasibility option', 'Activation', 'Plan selection entry point', 'Seq', 'Page', 'Status', 'Conditional page', 'Why', 'How the agent leaves the page', 'Next page the agent lands on'],
       [60, 26, 26, 28, 6, 36, 16, 12, 70, 52, 42])
r = 2
for sc in SCEN:
    seq = landing(sc)
    n = 0
    for p in PAGES:
        k = p['key']
        st = sc['flowStatus'][k]
        n += 1
        if st == D:
            idx = seq.index(k)
            nxt = page[seq[idx + 1]]['label'] if idx + 1 < len(seq) else 'Order confirmation (journey ends)'
            control = leave_control(sc, k)
        else:
            nxt, control = '', ''
        if k == 'checkRfs':
            nxt = page[seq[1]]['label'] if len(seq) > 1 else ''
        row = [f"{sc['rfs']} | {'Instant Activation' if sc['activation'].startswith('Instant') else 'Continue'} | {sc['entry']}", sc['rfs'], sc['activation'], sc['entry'], n, p['label'], st, 'Yes' if k in CONDITION else '', reason(sc, k, st), control, nxt]
        for i, v in enumerate(row, 1):
            c = ws.cell(row=r, column=i, value=v)
            c.border, c.alignment = BORDER, WRAP
            if i == 7:
                c.fill = FILL.get(st, PatternFill())
        r += 1
ws.freeze_panes = 'G2'
ws.auto_filter.ref = f'A1:K{r - 1}'

# ---- 4. Page Rules --------------------------------------------------------------------------------------------------------------------
ws = wb.create_sheet('Page Rules')
header(ws, 1, ['Seq', 'Page', 'What it is', 'Conditional page', 'Condition', 'Rule lives in'], [6, 36, 70, 12, 80, 70])
for i, p in enumerate(PAGES, 1):
    row = [i, p['label'], RULE[p['key']], 'Yes' if p['key'] in CONDITION else '', CONDITION.get(p['key'], ''), p['source']]
    for j, v in enumerate(row, 1):
        c = ws.cell(row=i + 1, column=j, value=v)
        c.border, c.alignment = BORDER, WRAP
ws.freeze_panes = 'C2'

# ---- 5. Scenario Inputs ---------------------------------------------------------------------------------------------------------------
ws = wb.create_sheet('Scenario Inputs')
header(ws, 1, ['Service Feasibility option', 'RFS status', 'Service', 'Demo unit used', 'Units in the demo building (device, reuse)', 'Instant Activation offered?', 'Why'], [26, 16, 16, 14, 90, 18, 80])
for i, rf in enumerate(data['rfs'], 2):
    units = '; '.join(f"{u['unit']}: {u['device'] or 'no device'} ({u['deviceReuse']})" for u in rf['units'])
    row = [rf['label'], rf['status'], 'Fibre' if rf['service'] == 'fibre' else '5G Home', rf['unit'], units, 'Yes' if rf['instant']['offered'] else 'No (Continue only)', rf['instant']['why']]
    for j, v in enumerate(row, 1):
        c = ws.cell(row=i, column=j, value=v)
        c.border, c.alignment = BORDER, WRAP
base = len(data['rfs']) + 3
ws.cell(row=base, column=1, value='Plan selection entry points').font = Font(bold=True, size=12)
header(ws, base + 1, ['Entry point', 'How the agent gets there'])
for i, (k, v) in enumerate(data['entries'].items(), base + 2):
    for j, val in enumerate([v['label'], v['how']], 1):
        c = ws.cell(row=i, column=j, value=val)
        c.border, c.alignment = BORDER, WRAP

# ---- 6. Evidence & Gaps ---------------------------------------------------------------------------------------------------------------
ws = wb.create_sheet('Evidence & Gaps')
header(ws, 1, ['Topic', 'Detail', 'Basis'], [38, 120, 34])
ev = [
    ('Status of every page, every scenario', 'Evaluated from the journey\'s own skip / autoPass rules over draft values built by Check RFS (rfsDraftValues).', 'Derived from the step rules (generated)'),
    ('Fiber, Recommended Offers offer: Offers & Plans skipped, then Book Appointment (Continue)', 'Journey summary showed no Offers & Plans; landed on Book Appointment (step 8 of 11).', 'Driven in the running app'),
    ('Fiber, Instant Activation: CPE / ONT, plan, Add-ons, Number, Address, Billing, Order Summary, CAF', 'Order of pages and the auto-passed Add-ons / Number / Address / Billing confirmed.', 'Driven in the running app'),
    ('FWA Indoor, Continue, no offer: opens on Offers & Plans; Offers tab choose the plan card, then Continue, goes to Book Appointment', 'A plan card (Offers, Standard Plans, Special Offers) only selects the plan; Continue moves on.', 'Driven in the running app'),
    ('Recommended Offers cards', 'Select Offer goes straight to the next page (there is no Continue on Recommended Offers): a postpaid offer goes to Number Selection, a New Home offer to Check RFS. Driven in the running app.', 'Driven in the running app'),
    ('Standard Plans + Customise Add-ons: Add-ons shown, then continues', 'Add-ons page with tabs, free add-ons pre-selected, paid add-ons, billing choices.', 'Driven in the running app (Fiber)'),
    ('Postpaid / MNP offers (not Home)', 'Offers & Plans is skipped for an accepted postpaid or Port-in offer; shown after Start Another Journey > New Postpaid.', 'Driven in the running app'),
    ('Not driven in the running app', 'FWA Outdoor, FWA Indoor & Outdoor, Fiber Limited, FWA Indoor with Instant Activation, and the Recommended Offers rows for 5G Home are derived from the rules only.', 'Derived from the step rules'),
    ('Number Selection', 'Shown above as auto-proceeding (the system allocates a number). When a number is reserved for the customer, the page is shown instead.', 'Condition; not varied per scenario'),
    ('Credit check', 'All scenarios assume it passes. If it does not pass, Offers & Plans is shown even for an accepted offer (its panel is where a balance is acknowledged), and an Offers-tab selection does not go straight on.', 'Step rules'),
    ('Where Offers & Plans comes from', 'Offers, Standard Plans and Customise Add-ons rows are the Start Another Journey > New Home route (no offer chosen). Opened from the menu with nobody identified, Check RFS goes to Contact first (driven in the app).', 'Driven in the running app'),
    ('Recommended Offers x 5G Home', 'The only 5G Home standard offer in the data is GigaHome Premium 5G Outdoor (PROD-200). The rule that settles an offer\'s plan checks the plan type (5G Home), not Indoor / Outdoor, so that offer would also settle on an FWA Indoor result.', 'Data and rule as found; not driven'),
    ('Recommended Offers offer of the wrong kind', 'A fibre offer carried to a 5G Home address (or the reverse) cannot start the journey: Check RFS shows "The offer you chose does not fit this location" with no Instant Activation / Continue. The agent goes Back to choose another offer, or starts New Home from Start Another Journey. This keeps Recommended Offers from being shown a second time and Offers & Plans for Start Another Journey only.', 'Driven in the running app'),
    ('Instant Activation availability', 'Only for Fiber and FWA Indoor, a role that scans, and a unit whose device is reusable and supports Zero Touch. Other demo units (for example Fiber unit 102, a Nokia device) are Continue only. Units in service or with a KID in use go through the KID In Use dialog first.', 'ServiceAvailability.tsx (canActivate)'),
    ('Entry routes not modelled as separate rows', 'The journey can begin from Check RFS with nobody identified (the common Contact page and New Connection Recommended Offers come first), or from a New Home offer sent to Check RFS. Both arrive at the same journey; only the pages before Check RFS differ.', 'Scope'),
]
for i, row in enumerate(ev, 2):
    for j, v in enumerate(row, 1):
        c = ws.cell(row=i, column=j, value=v)
        c.border, c.alignment = BORDER, WRAP

OUT.parent.mkdir(parents=True, exist_ok=True)
wb.save(OUT)
print(f'Wrote {OUT.relative_to(ROOT)}: {len(SCEN)} scenarios x {len(PAGES)} pages')
