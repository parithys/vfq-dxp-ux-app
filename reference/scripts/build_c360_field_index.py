#!/usr/bin/env python3
"""Builds public/config/c360-field-index.json: every field label on each Customer 360 page, under the section (card) it sits in.

The in-page search (Customer 360's "How can we help today?") finds a page, a section or a field and shows where it is:
"Alerts & Risks > Risk & Eligibility Indicators > Credit Score". The index is read from the section sources, not typed by hand, so a label added to
a section is found by running this script again (`--check` fails when the file is stale; tests/c360FieldIndex.test.mjs runs it).

How a section is read: its file maps to one tab (TABS below); a <Panel ... title="X"> opens section X (a card titled at run time opens an unnamed one); a label is a static string given as
`label: 'X'`, `label="X"` or `<dt>X</dt>`, belonging to the last section opened above it (none: the page itself). A label built at run time
(a template string, a value from data) is not static, so it is not indexed.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SECTIONS = ROOT / "src/workspace/customer360/sections"
OUT = ROOT / "public/config/c360-field-index.json"

# section file -> (tab key, tab label); the labels are those of queryFlow/containerIndex.ts TAB_LABELS.
TABS = {
    "C360AccountInformation.tsx": ("account-info", "Account Information"),
    "C360ProductsServices.tsx": ("products-services", "Products & Services"),
    "C360BillingPayments.tsx": ("billing", "Billing & Payments"),
    "C360OffersLeads.tsx": ("offers-leads", "Offers & Leads"),
    "C360ContactIdentity.tsx": ("contact-identity", "Contact & Identity"),
    "C360Documents.tsx": ("documents", "Documents"),
    "C360Orders.tsx": ("orders", "Orders"),
    "C360TicketsSupport.tsx": ("tickets-support", "Tickets & Support"),
    "C360Activities.tsx": ("activities", "Activities"),
    "C360AlertsRisks.tsx": ("alerts-risks", "Alerts & Risks"),
    "C360AddressService.tsx": ("address-service", "Address & Service"),
}

PANEL_START = re.compile(r"<(?:Panel|SectionCard)\b")
EXPLICIT_ID = re.compile(r"\bid=\"([^\"]+)\"")


def static_title(window):
    """The static part of a card's title prop: "X", {'X'}, {<CardTitle ...>X</CardTitle>} or a template {`X (${n})`} ("X" is kept, the count is not)."""
    m = re.search(r"\btitle=", window)
    if not m:
        return None
    rest = window[m.end() : m.end() + 260]
    if rest.startswith('"'):
        return rest[1:].split('"', 1)[0]
    if rest.startswith("{'"):
        return rest[2:].split("'", 1)[0]
    if rest.startswith("{<"):
        tag_end = rest.find(">")
        rest = rest[tag_end + 1 :] if tag_end >= 0 else ""
        rest = rest.split("</", 1)[0]
        rest = rest.lstrip("{")
    elif rest.startswith("{`"):
        rest = rest[2:]
    else:
        return None
    rest = rest.lstrip("`")
    text = re.split(r"\$\{|`|\}", rest, maxsplit=1)[0]
    text = text.rstrip(" (")
    return text or None


def container_id(title):
    """queryFlow/containerIndex.ts containerId(): the id a card's data-container-id takes from its title."""
    return "c360-" + re.sub(r"^-|-$", "", re.sub(r"[^a-z0-9]+", "-", re.sub(r"\s*\(.*\)\s*$", "", title).lower()))


LABEL = re.compile(r"""\blabel(?:=|:\s*)(?:"([^"]+)"|'([^']+)')|<dt\b[^>]*>([A-Za-z][^<{}]{1,60})</dt>""")


def clean(text):
    text = re.sub(r"\s+", " ", text).strip()
    return text


def plausible(label):
    # A field label reads like a label: starts with a letter, no template or code, not a sentence.
    if not re.match(r"^[A-Za-z][A-Za-z0-9 &/()'.,+\-]*$", label):
        return False
    return 2 <= len(label) <= 60 and len(label.split()) <= 8 and not label.endswith(".") and not re.search(r"\b(please|search|select|enter|choose)\b", label, re.I)


def build():
    entries = []
    for fname, (tab, tab_label) in TABS.items():
        src = (SECTIONS / fname).read_text()
        events = []
        for m in PANEL_START.finditer(src):
            # The card's title, when it has a static part among its first props; a card titled wholly at run time is a section with no name to give.
            window = src[m.end() : m.end() + 700]
            title = static_title(window)
            ident = EXPLICIT_ID.search(window)
            events.append((m.start(), "section", (clean(title), ident.group(1) if ident else container_id(clean(title))) if title else None))
        for m in LABEL.finditer(src):
            events.append((m.start(), "field", clean(m.group(1) or m.group(2) or m.group(3))))
        events.sort(key=lambda e: e[0])
        section = None  # (title, container id) of the card the next labels sit in
        seen = set()
        for _, kind, text in events:
            if kind == "section":
                section = text
                continue
            if text is None or not plausible(text) or (section and text == section[0]) or text == tab_label:
                continue
            key = (tab, section, text)
            if key in seen:
                continue
            seen.add(key)
            entries.append({"tab": tab, "section": section[0] if section else None, "sectionId": section[1] if section else None, "field": text})
    return {
        "_note": "Generated by reference/scripts/build_c360_field_index.py from src/workspace/customer360/sections/C360*.tsx. Do not edit by hand.",
        "entries": entries,
    }


def main():
    text = json.dumps(build(), indent=1, ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        if not OUT.exists() or OUT.read_text() != text:
            print("c360-field-index.json is stale: run python3 reference/scripts/build_c360_field_index.py")
            sys.exit(1)
        print("In sync.")
        return
    OUT.write_text(text)
    d = json.loads(text)["entries"]
    print(f"{len(d)} fields in {len({e['tab'] for e in d})} pages")


if __name__ == "__main__":
    main()
