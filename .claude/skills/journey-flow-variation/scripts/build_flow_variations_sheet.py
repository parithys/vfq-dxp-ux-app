#!/usr/bin/env python3
"""Lays out the output of evaluate_flow_variations.mjs as a single-sheet Excel file: one column per flow variation, pages top to bottom.

    node .claude/skills/journey-flow-variation/scripts/evaluate_flow_variations.mjs <adapter.mjs> > flow.json
    python3 .claude/skills/journey-flow-variation/scripts/build_flow_variations_sheet.py flow.json <out.xlsx> [--sheet "Sheet name"]

Format (the team's Service_Feasibility_Scenario_Matrix): Tenorite 14; yellow rows are the agent's choices, white rows are pages the agent sees, grey rows are pages the agent does not see
("(Skipped)": not in this order's journey; "(Auto-proceeds)": in the journey but passed over by itself). Header row on top, coloured per group, three plain-word lines, no codes.
A legend sits under the table. Statuses are never typed here; they come from the journey's own rules (see the evaluator).
"""
import argparse
import json
import sys
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

# White text reads on every one of these. Assigned to groups in order of first appearance; more groups than colours cycle.
PALETTE = ['1F4E79', '2E75B6', '375623', '548235', 'C55A11', 'BF8F00', '7030A0', '0E7C86', 'A61C3C', '5B5B5B', '2F5597', '8A5A00']
FONT, SIZE = 'Tenorite', 14
YELLOW = PatternFill('solid', fgColor='FFFF00')
GREY = PatternFill('solid', fgColor='D9D9D9')
THIN = Side(style='thin', color='BFBFBF')
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical='center')

ap = argparse.ArgumentParser()
ap.add_argument('json_path')
ap.add_argument('out_path')
ap.add_argument('--sheet', default=None)
args = ap.parse_args()

data = json.loads(Path(args.json_path).read_text())
V = data['variations']
st = data['statuses']
if not V:
    sys.exit('no variations in the input')

groups = {}
for v in V:
    groups.setdefault(v['group'], {'label': v.get('groupLabel') or v['group'], 'fill': PatternFill('solid', fgColor=PALETTE[len(groups) % len(PALETTE)])})


def rows_of(v):
    rows = [(r['text'], r.get('kind', 'page')) for r in v['leadRows']]
    for p in v['pages']:
        if p['status'] == st['displayed']:
            rows.append((p['label'], 'page'))
        elif p['status'] == st['skipped']:
            rows.append((f"{p['baseLabel']} (Skipped)", 'grey'))
        elif p['status'] == st['auto']:
            rows.append((f"{p['baseLabel']} (Auto-proceeds)", 'grey'))
        else:
            rows.append((f"{p['baseLabel']} (not evaluated)", 'grey'))
    rows += [(r['text'], r.get('kind', 'page')) for r in v['tailRows']]
    return rows


wb = Workbook()
ws = wb.active
ws.title = (args.sheet or data['journey'])[:31]
height = 0
for c, v in enumerate(V, 1):
    h = ws.cell(row=1, column=c, value='\n'.join(v['header']))
    h.font = Font(name=FONT, size=SIZE, bold=True, color='FFFFFF')
    h.fill, h.border = groups[v['group']]['fill'], BORDER
    h.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
    ws.column_dimensions[get_column_letter(c)].width = 46
    rows = rows_of(v)
    height = max(height, len(rows))
    for r, (text, kind) in enumerate(rows, 2):
        cell = ws.cell(row=r, column=c, value=text)
        cell.font, cell.alignment, cell.border = Font(name=FONT, size=SIZE), WRAP, BORDER
        if kind == 'choice':
            cell.fill = YELLOW
        elif kind == 'grey':
            cell.fill = GREY
ws.row_dimensions[1].height = 24 * max(len(v['header']) for v in V) + 6
for r in range(2, height + 2):
    ws.row_dimensions[r].height = 42
ws.freeze_panes = 'A2'

# "How to read it" lives on its own sheet, so the matrix sheet is only the table: how to read it, the header colours (one swatch per group), then the adapter's own notes (assumptions, conditions).
rd = wb.create_sheet('How to read it')
rd.column_dimensions['A'].width = 8
rd.column_dimensions['B'].width = 150
r = 1


def note(text, bold=False):
    global r
    c = rd.cell(row=r, column=1, value=text)
    c.font = Font(name=FONT, size=SIZE, bold=bold)
    c.alignment = Alignment(wrap_text=True, vertical='top')
    if text:
        rd.merge_cells(start_row=r, start_column=1, end_row=r, end_column=2)
        rd.row_dimensions[r].height = 24 if bold else max(30, 28 * (1 + len(text) // 140))
    r += 1


note('How to read it', True)
note('One column per flow variation on the first sheet, pages in the order the agent meets them. Yellow: a choice the agent makes. White: a page the agent sees. Grey: a page the agent does not see.')
note('(Skipped): not part of this order\'s journey. (Auto-proceeds): part of the journey but passed over by itself; it stays in the Journey Summary and can be opened from it.')
if len(groups) > 1:
    r += 1
    note('Header colours', True)
    for g in groups.values():
        sw = rd.cell(row=r, column=1, value='')
        sw.fill, sw.border = g['fill'], BORDER
        lab = rd.cell(row=r, column=2, value=g['label'])
        lab.font, lab.alignment = Font(name=FONT, size=SIZE), Alignment(vertical='center')
        rd.row_dimensions[r].height = 28
        r += 1
if data.get('legend'):
    r += 1
    note('Assumptions and conditions', True)
    for t in data['legend']:
        note(t)

Path(args.out_path).parent.mkdir(parents=True, exist_ok=True)
wb.save(args.out_path)
print(f'Wrote {args.out_path}: {len(V)} flow variations x {height} rows')
