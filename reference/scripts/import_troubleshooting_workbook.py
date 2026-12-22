#!/usr/bin/env python3
"""Imports the Troubleshooting Guide list from its source workbook into the handoff source catalogue.

  reference/troubleshooting/Synthetic_Trouble_Ticket_Guide_Data.xlsx          the source of record (Sheet1: one row per guide; an optional Mapping Log: row -> Ticket Type / Issue / Sub-Issue)
  reference/troubleshooting/TROUBLESHOOTING-CATALOGUE.json          what this writes: one record per workbook row, only what the workbook holds

Every column of Sheet1 is copied (Ticket Type, Issue, Sub-Issue, System Checks, Probing Questions, Troubleshooting Steps, Source, TT Category, Area, Sub-Area, TT Template, Query Service Type, Summary, Sub-Summary).
The only change is whitespace: a non-breaking space becomes a space, a one-line field has its line breaks and runs of spaces collapsed and each line of a multi-line column loses its trailing spaces, so one Ticket Type is not two because of an invisible
character. Nothing is merged, corrected or added. A record's id is TT-<row>. `prototypeCoverage` and `ruleReviewStatus` are this project's own review markers (which rows
have a hand-reviewed prototype sample), not workbook data. The staff email addresses the workbook names are replaced by a placeholder (the repository is public).
When the workbook has a Mapping Log sheet it must agree with Sheet1 row by row, or the import aborts.

  python3 reference/scripts/import_troubleshooting_workbook.py           # write the source catalogue from the workbook
  python3 reference/scripts/import_troubleshooting_workbook.py --check   # exit 1 if the written source catalogue differs from the workbook
Then run reference/scripts/build_troubleshooting_catalogue.py to rebuild what the app loads.
"""
import json
import re
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / 'reference' / 'troubleshooting'
WORKBOOK = DIR / 'Synthetic_Trouble_Ticket_Guide_Data.xlsx'
OUT = DIR / 'TROUBLESHOOTING-CATALOGUE.json'
SAMPLES = DIR / 'PROTOTYPE-SAMPLE-CATALOGUE.json'

COLUMNS = {
    'Ticket Type': 'ticketType', 'Issue': 'issue', 'Sub-Issue': 'subIssue', 'System Checks': 'systemChecks', 'Probing Questions': 'probingQuestions',
    'Troubleshooting Steps': 'troubleshootingSteps', 'Source': 'source', 'TT Category': 'ttCategory',
    'Area': 'area', 'Sub-Area': 'subArea', 'TT Template': 'ttTemplate', 'Query Service Type': 'queryServiceType', 'Summary': 'summary', 'Sub-Summary': 'subSummary',
}
ORDER = ['id', 'sourceRow', 'ticketType', 'issue', 'subIssue', 'systemChecks', 'probingQuestions', 'troubleshootingSteps', 'source', 'ttCategory', 'area', 'subArea', 'ttTemplate', 'queryServiceType', 'summary', 'subSummary',
         'prototypeCoverage', 'ruleReviewStatus']
EMAIL = re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')
STATUS = 'source-transcribed; normalization and business validation pending'


MULTILINE = {'System Checks', 'Probing Questions', 'Troubleshooting Steps', 'TT Template'}


def tidy(v, multiline=False):
    """The cell's text with non-breaking spaces as spaces; a one-line field also has its line breaks and runs of spaces collapsed (a stray line break inside a Sub-Issue is not a new name)."""
    if v is None:
        return ''
    text = str(v).replace('\xa0', ' ')
    text = '\n'.join(line.rstrip() for line in text.split('\n')).strip() if multiline else ' '.join(text.split())
    return EMAIL.sub('[staff email removed]', text)


def build():
    wb = openpyxl.load_workbook(WORKBOOK, read_only=True, data_only=True)
    rows = list(wb['Sheet1'].iter_rows(values_only=True))
    header, data = [str(h).strip() for h in rows[0]], rows[1:]
    missing = [c for c in COLUMNS if c not in header]
    if missing:
        sys.exit(f'Sheet1 has no column {missing}')
    # The Mapping Log is a cross-check the workbook may carry; the current workbook has Sheet1 only, so then Sheet1 alone is the source.
    log = list(wb['Mapping Log'].iter_rows(values_only=True))[1:] if 'Mapping Log' in wb.sheetnames else None
    if log is not None and len(log) != len(data):
        sys.exit(f'Mapping Log has {len(log)} rows, Sheet1 has {len(data)}')
    sample_ids = {s['id'] for s in json.loads(SAMPLES.read_text())}
    records = []
    for i, row in enumerate(data):
        r = {COLUMNS[h]: tidy(row[header.index(h)], h in MULTILINE) for h in COLUMNS}
        n = i + 2
        if log is not None and (int(log[i][0]) != n or tuple(tidy(x) for x in log[i][1:4]) != (r['ticketType'], r['issue'], r['subIssue'])):
            sys.exit(f'Mapping Log row {n} disagrees with Sheet1 ({log[i]})')
        rid = f'TT-{n:03d}'
        records.append({'id': rid, 'sourceRow': n, **r, 'prototypeCoverage': 'sample' if rid in sample_ids else 'catalogued-only', 'ruleReviewStatus': STATUS})
    return [{k: r[k] for k in ORDER} for r in records]


def main():
    text = json.dumps(build(), ensure_ascii=False, indent=1) + '\n'
    if '--check' in sys.argv:
        if not OUT.exists() or OUT.read_text() != text:
            sys.exit(f'{OUT.relative_to(ROOT)} does not match {WORKBOOK.name}: run import_troubleshooting_workbook.py')
        print('Source catalogue matches the workbook.')
        return
    OUT.write_text(text)
    print(f'{len(json.loads(text))} records -> {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
