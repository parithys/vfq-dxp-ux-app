#!/usr/bin/env python3
"""Checks the Auto-Fetch rules the app uses against their source workbook.

  reference/troubleshooting/Auto-Fetch-Requirements.xlsx   sheet "Query Type + Service Type Fi": Rule ID, Query Type, Service Type, Field Count, Relevant Details Auto-Fetched
  public/config/query-issues.json  ->  preview                what the app reads (built from the knowledge base copy of the same workbook)

Every rule must exist on both sides with the same Query Type, Service Type, Rule ID and Field Count, and the same Relevant Details (as a set: the workbook lists them
alphabetically, the app keeps the Details view's order). The only differences allowed are letter case and one misspelling (see same()); anything else is a disagreement and the check fails.
  python3 reference/scripts/check_autofetch_rules.py
"""
import json
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
WORKBOOK = ROOT / 'reference' / 'troubleshooting' / 'Auto-Fetch-Requirements.xlsx'
CONFIG = ROOT / 'public' / 'config' / 'query-issues.json'


def same(label):
    """A label compared by what it says: case ignored, and the knowledge base copy's one misspelling ("Credit Limt") read as the workbook's "Credit Limit"."""
    return label.strip().lower().replace('limt', 'limit')


def main():
    sheet = openpyxl.load_workbook(WORKBOOK, read_only=True, data_only=True).worksheets[0]
    rows = [r for r in sheet.iter_rows(values_only=True)][1:]
    app = json.loads(CONFIG.read_text())['preview']
    bad = []
    if len(rows) != len(app):
        bad.append(f'{len(rows)} rules in the workbook, {len(app)} in the app')
    by_key = {(c['category'], c['serviceType']): c for c in app}
    for rule_id, qtype, stype, _key, count, details in rows:
        c = by_key.get((qtype, stype))
        if not c:
            bad.append(f'{rule_id}: {qtype} / {stype} is not in the app')
            continue
        fields = [f.strip() for f in str(details).split('\n') if f.strip()]
        if c['ruleId'] != rule_id or int(count) != len(c['fields']) or len(fields) != int(count):
            bad.append(f'{rule_id}: rule id or field count differs')
        if {same(f) for f in fields} != {same(f) for f in c['fields']}:
            bad.append(f'{rule_id}: details differ: {sorted({same(f) for f in fields} ^ {same(f) for f in c["fields"]})}')
    if bad:
        sys.exit('the app\'s Auto-Fetch rules do not match the workbook:\n  ' + '\n  '.join(bad))
    print(f'{len(rows)} Auto-Fetch rules match the workbook.')


if __name__ == '__main__':
    main()
