#!/usr/bin/env python3
"""Builds the Trouble Ticket categorization knowledge base from the Vodafone Qatar workbook
'Ticket Type Categorization_DRAFT.xlsx' (the source of truth) into reference/knowledge/trouble-tickets/.

  python3 reference/scripts/build_trouble_ticket_kb.py <path-to-xlsx>           # write the KB
  python3 reference/scripts/build_trouble_ticket_kb.py <path-to-xlsx> --check   # re-read the workbook, fail on any difference

Rules this script follows (do not weaken):
  * Every value is copied verbatim from a cell: no trimming, no case-folding, no renaming, no default for a blank
    (a blank is null), no "fixing" of typos, '#N/A' and 'N/A' stay as written.
  * Every record carries its sheet + row so it can be traced back to the workbook.
  * Relationships are only what the workbook states: a row's own columns, merged cells (a merged header is the
    value in its top-left cell, which is what the sheet means), and the cell comments. Nothing is inferred.
  * Anything odd (duplicates, stray whitespace, names that differ between sheets) is listed under `dataQuality`
    as an observation; it is not corrected.
"""
import hashlib, json, os, re, sys, warnings
from collections import Counter, OrderedDict
import openpyxl
from openpyxl.utils import get_column_letter

warnings.filterwarnings('ignore')
OUT = os.path.join(os.path.dirname(__file__), '..', 'knowledge', 'trouble-tickets')
MAIN = 'List of Issue,SLA,LOV'
DETAILS = 'Ticket Type vs Details View'
FIXED = 'Sheet1'
VALID = 'Validation Values'
PREVIEW = 'Ticket Type Preview Details'
AUTOFETCH = 'Auto-Fetch Requirements'
ACTUAL = 'Actual Issue'
VOLUME = 'Sheet2'

MAIN_KEYS = ['queryCategory', 'queryServiceType', 'queryIssue', 'summary', 'subSummary', 'primarySeverity1',
             'severity2', 'severity2Comments', 'source', 'ttCategory', 'area', 'subArea', 'serviceType', 'segment',
             'nationality', 'language', 'routingLogic', 'queue', 'actualIssue']


def load(path):
    return openpyxl.load_workbook(path), openpyxl.load_workbook(path, data_only=True)


def threaded_comments(path):
    """cell -> [comment text], read from the threaded-comment parts (openpyxl only gives the legacy fallback)."""
    import zipfile
    out = {}
    with zipfile.ZipFile(path) as z:
        for n in z.namelist():
            if n.startswith('xl/threadedComments/') and n.endswith('.xml'):
                s = z.read(n).decode('utf-8')
                for m in re.finditer(r'<threadedComment ([^>]*)>\s*<text>(.*?)</text>', s, re.S):
                    attrs = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
                    out.setdefault(attrs['ref'], []).append({'text': m.group(2).replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>'),
                                                              'createdAt': attrs.get('dT'), 'personId': attrs.get('personId')})
        persons = {}
        if 'xl/persons/person.xml' in z.namelist():
            s = z.read('xl/persons/person.xml').decode('utf-8')
            for m in re.finditer(r'<person ([^>]*)/>', s):
                a = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
                persons[a['id']] = a.get('displayName')
    for v in out.values():
        for c in v:
            c['author'] = persons.get(c.pop('personId'))
    return out


def merged_value(ws, row, col):
    """Value of a cell, or of the top-left cell of the merged range that covers it."""
    for rg in ws.merged_cells.ranges:
        if rg.min_row <= row <= rg.max_row and rg.min_col <= col <= rg.max_col:
            return ws.cell(rg.min_row, rg.min_col).value
    return ws.cell(row, col).value


def sheet_info(wb):
    return [{'sheet': ws.title, 'state': ws.sheet_state, 'dimensions': ws.dimensions,
             'mergedRanges': sorted(str(r) for r in ws.merged_cells.ranges)} for ws in wb]


def build_main(wb, tc):
    ws = wb[MAIN]
    hdr = [c.value for c in ws[1]]
    issues = []
    for row in ws.iter_rows(min_row=2):
        vals = [c.value for c in row]
        if not any(v is not None for v in vals):
            continue
        e = OrderedDict(sourceRow=row[0].row)
        for k, v in zip(MAIN_KEYS, vals):
            e[k] = v
        cm = {}
        for c in row:
            if c.coordinate in tc:
                cm[hdr[c.column - 1]] = [x['text'] for x in tc[c.coordinate]]
        if cm:
            e['cellComments'] = cm
        issues.append(e)
    return hdr, issues


def build_validation(wb):
    rows = [r[0] for r in wb[VALID].iter_rows(values_only=True)]
    return {'header': rows[0], 'values': [{'sourceRow': i + 2, 'value': v} for i, v in enumerate(rows[1:])]}


def numbered(text):
    """'1. MSISDN\n2. Account' -> [{'no':1,'field':'MSISDN'}] ; text kept verbatim apart from the number prefix."""
    out = []
    for ln in str(text).split('\n'):
        m = re.match(r'^(\d+)\.\s(.*)$', ln)
        out.append({'no': int(m.group(1)), 'field': m.group(2)} if m else {'no': None, 'field': ln})
    return out


def build_details(wb, wbv):
    ws, wv = wb[DETAILS], wbv[DETAILS]
    rows = []
    for r in range(2, ws.max_row + 1):
        if ws.cell(r, 3).value is None:
            continue
        d = ws.cell(r, 4).value
        rows.append(OrderedDict(
            sourceRow=r, queryType=merged_value(ws, r, 1), serviceType=ws.cell(r, 2).value,
            detailsVisibleOnJourneyStart=ws.cell(r, 3).value, detailsFields=numbered(ws.cell(r, 3).value),
            ticketDescriptionAutoStamp=d, ticketDescriptionAutoStampCachedValue=wv.cell(r, 4).value,
            autoStampIsFormula=isinstance(d, str) and d.startswith('=')))
    hdr = [c.value for c in ws[1]]
    return {'sheetState': ws.sheet_state, 'columns': hdr, 'rows': rows}


def build_fixed(wb):
    ws = wb[FIXED]
    hdr = [c.value for c in ws[1]]
    rows = []
    for r in ws.iter_rows(min_row=2):
        if any(c.value is not None for c in r):
            rows.append(OrderedDict([('sourceRow', r[0].row)] + [(h, c.value) for h, c in zip(hdr, r)]))
    return {'sheetState': ws.sheet_state, 'columns': hdr, 'rows': rows}


def build_preview(wb, wbv):
    ws, wv = wb[PREVIEW], wbv[PREVIEW]
    # Header rows 4-5: row 4 carries the Query Type (merged across its service-type columns), row 5 the Service Type.
    cols = []
    for c in range(3, 16):
        cols.append(OrderedDict(column=get_column_letter(c), queryType=merged_value(ws, 4, c), serviceType=ws.cell(5, c).value))
    summary_cols = {get_column_letter(c): ws.cell(4, c).value for c in (16, 17, 18)}
    summary_sub = {get_column_letter(c): ws.cell(5, c).value for c in (16, 17, 18)}
    fields = []
    for r in range(6, ws.max_row + 1):
        if ws.cell(r, 1).value is None:
            continue
        f = OrderedDict(sourceRow=r, detailsField=ws.cell(r, 1).value, today=ws.cell(r, 2).value)
        f['applicability'] = [OrderedDict(column=get_column_letter(c), queryType=cols[c - 3]['queryType'],
                                          serviceType=cols[c - 3]['serviceType'], value=ws.cell(r, c).value) for c in range(3, 16)]
        f['applicableCountFormula'] = ws.cell(r, 16).value
        f['applicableCountCached'] = wv.cell(r, 16).value
        f['applicabilityPctCached'] = wv.cell(r, 17).value
        f['majorityApplicableCached'] = wv.cell(r, 18).value
        fields.append(f)
    return OrderedDict(title=ws['A1'].value, note=ws['A2'].value, todayColumnHeader=ws['B4'].value, todayColumnSubHeader=ws['B5'].value,
                       combinationColumns=cols, summaryColumnHeaders=summary_cols, summaryColumnSubHeaders=summary_sub, fields=fields)


def build_autofetch(wb):
    ws = wb[AUTOFETCH]
    out = OrderedDict(title=ws['A1'].value, subtitle=ws['A2'].value)
    section = None
    sections = OrderedDict()
    for r in range(4, ws.max_row + 1):
        a = ws.cell(r, 1).value
        if a is None:
            continue
        m = re.match(r'^(\d+)\.\s(.+)$', str(a))
        if m and ws.cell(r, 2).value is None:
            section = f'{m.group(1)}. {m.group(2)}'
            sections[section] = []
            continue
        sections[section].append((r, [ws.cell(r, c).value for c in range(1, 7)]))
    res = OrderedDict()
    for name, items in sections.items():
        if name.startswith('1.'):
            res[name] = {'sourceRow': items[0][0], 'text': items[0][1][0]}
        elif name.startswith('2.'):
            res[name] = [OrderedDict(sourceRow=r, step=v[0], description=None) for r, v in items[:1]]
            # two rows: step title row, description row
            steps = items[0][1]
            descs = items[1][1] if len(items) > 1 else [None] * 6
            res[name] = [OrderedDict(sourceRow=items[0][0], step=s, descriptionSourceRow=items[1][0] if len(items) > 1 else None, description=d)
                         for s, d in zip(steps, descs) if s is not None]
        elif name.startswith('3.'):
            h = items[0][1]
            res[name] = [OrderedDict([('sourceRow', r)] + list(zip(h, v))) for r, v in items[1:]]
        elif name.startswith('4.'):
            h = items[0][1]
            rows = []
            for r, v in items[1:]:
                d = OrderedDict([('sourceRow', r)] + list(zip(h, v)))
                d['relevantDetailsList'] = str(v[5]).split('\n') if v[5] is not None else None
                rows.append(d)
            res[name] = rows
        else:
            res[name] = [OrderedDict(sourceRow=r, values=v) for r, v in items]
    out['sections'] = res
    return out


def build_actual(wb):
    ws = wb[ACTUAL]
    rows = [(r[0].row, r[0].value) for r in ws.iter_rows() if r[0].value is not None]
    return {'sheetState': ws.sheet_state, 'header': rows[0][1], 'values': [{'sourceRow': r, 'value': v} for r, v in rows[1:]]}


def build_volume(wb, wbv):
    ws, wv = wb[VOLUME], wbv[VOLUME]
    hdr = [c.value for c in ws[1]]
    rows = []
    for r in range(2, ws.max_row + 1):
        v = [ws.cell(r, c).value for c in range(1, 8)]
        if any(x is not None for x in v):
            rows.append(OrderedDict(sourceRow=r, summary=v[0], subSummary=v[1], source=v[2], area=v[3], subArea=v[4],
                                    countOfTicketId=v[5], unlabelledColumnG=v[6],
                                    unlabelledColumnGCached=wv.cell(r, 7).value))
    return {'sheetState': ws.sheet_state, 'header': hdr, 'rows': rows}


def distinct(issues, k):
    c = Counter(e[k] for e in issues)
    return [{'value': v, 'issueCount': n} for v, n in sorted(c.items(), key=lambda x: (x[0] is None, str(x[0])))]


def group_tree(issues, keys):
    """Nested {value: {...}} in first-appearance order; leaves are lists of sourceRow."""
    root = OrderedDict()
    for e in issues:
        node = root
        for k in keys[:-1]:
            node = node.setdefault(e[k] if e[k] is not None else '(blank)', OrderedDict())
        node.setdefault(e[keys[-1]] if e[keys[-1]] is not None else '(blank)', []).append(e['sourceRow'])
    return root


def data_quality(issues, hdr):
    dq = OrderedDict()
    dq['whitespaceInValue'] = [{'sourceRow': e['sourceRow'], 'field': k, 'value': v} for e in issues for k, v in e.items()
                               if isinstance(v, str) and v != v.strip()]
    for k in ('queryIssue', 'subSummary'):
        c = Counter(e[k] for e in issues)
        dq[f'duplicate_{k}'] = [{'value': v, 'sourceRows': [e['sourceRow'] for e in issues if e[k] == v]} for v, n in c.items() if n > 1]
    dq['naLiteralValues'] = [{'sourceRow': e['sourceRow'], 'field': k, 'value': v} for e in issues for k, v in e.items()
                             if isinstance(v, str) and v.strip() == '#N/A']
    dq['blankArea'] = [e['sourceRow'] for e in issues if e['area'] is None]
    dq['blankSubArea'] = [e['sourceRow'] for e in issues if e['subArea'] is None]
    dq['caseVariantsOfAny'] = Counter(e[k] for e in issues for k in ('serviceType', 'segment', 'nationality', 'language') if e[k] is not None)
    dq['caseVariantsOfAny'] = dict(dq['caseVariantsOfAny'])
    # an issue named the same in two categories / service types
    by = {}
    for e in issues:
        by.setdefault(e['queryIssue'], set()).add((e['queryCategory'], e['queryServiceType']))
    dq['queryIssueInMultipleCategoryServiceTypes'] = [{'value': k, 'categoryServiceTypes': sorted(v)} for k, v in by.items() if len(v) > 1]
    return dq


def build_all(path):
    wb, wbv = load(path)
    tc = threaded_comments(path)
    hdr, issues = build_main(wb, tc)
    raw = open(path, 'rb').read()
    meta = OrderedDict(
        title='Trouble Ticket categorization knowledge base',
        sourceOfTruth=os.path.basename(path), sourceSha256=hashlib.sha256(raw).hexdigest(), sourceBytes=len(raw),
        generatedBy='reference/scripts/build_trouble_ticket_kb.py',
        policy='Verbatim copy of the workbook. No value is trimmed, renamed, defaulted or inferred; observations are under dataQuality.',
        workbookSheets=sheet_info(wb),
        counts=OrderedDict(issues=len(issues), cellComments=sum(len(v) for v in tc.values())))
    cat = OrderedDict(meta=meta)
    cat['mainSheet'] = OrderedDict(sheet=MAIN, columnHeaders=hdr, columnKeys=MAIN_KEYS,
                                   columnNotes='Header cell text is verbatim; the *Key* name is the camelCase field used in `issues`.')
    cat['ticketTypeLov'] = build_validation(wb)
    cat['distinctValues'] = OrderedDict((k, distinct(issues, k)) for k in MAIN_KEYS if k not in ('queryIssue', 'subSummary'))
    cat['hierarchies'] = OrderedDict(
        queryCategory_queryServiceType_queryIssue=group_tree(issues, ['queryCategory', 'queryServiceType', 'queryIssue']),
        summary_subSummary=group_tree(issues, ['summary', 'subSummary']),
        ttCategory_area_subArea=group_tree(issues, ['ttCategory', 'area', 'subArea']),
        note='Leaves are `sourceRow` numbers into `issues`. Each tree only groups what the rows themselves state.')
    cat['actualIssueLov'] = build_actual(wb)
    cat['issues'] = issues
    cat['dataQuality'] = data_quality(issues, hdr)
    det = OrderedDict(meta=OrderedDict(sourceOfTruth=meta['sourceOfTruth'], sourceSha256=meta['sourceSha256']),
                      ticketTypeVsDetailsView=build_details(wb, wbv), fixedFiveGDetailsBySummary=build_fixed(wb),
                      ticketTypePreviewDetails=build_preview(wb, wbv), autoFetchRequirements=build_autofetch(wb))
    vol = OrderedDict(meta=OrderedDict(sourceOfTruth=meta['sourceOfTruth'], sourceSha256=meta['sourceSha256']), ticketVolumeBySummary=build_volume(wb, wbv))
    return cat, det, vol


def md_escape(v):
    return '' if v is None else str(v).replace('|', '\\|').replace('\n', '<br>')


def write_markdown(cat, det, vol):
    issues = cat['issues']
    L = ['# Trouble Ticket issue catalogue', '',
         f"Generated from `{cat['meta']['sourceOfTruth']}` (sheet `{MAIN}`); {len(issues)} issues. Verbatim values; a blank cell is shown empty. "
         'Do not edit: re-run `python3 reference/scripts/build_trouble_ticket_kb.py <xlsx>`.', '']
    cols = ['queryServiceType', 'queryIssue', 'summary', 'subSummary', 'primarySeverity1', 'severity2', 'severity2Comments', 'ttCategory', 'area', 'subArea',
            'serviceType', 'segment', 'nationality', 'language', 'routingLogic', 'queue', 'actualIssue']
    pairs = Counter((e['queryCategory'], e['queryServiceType']) for e in issues)
    L += ['## Summary: issues per Query Category and Query Service Type', '', '| Query Category | Query Service Type | Issues |', '|---|---|---|']
    L += [f'| {md_escape(a)} | {md_escape(b)} | {n} |' for (a, b), n in pairs.items()] + ['']
    for cname in dict.fromkeys(e['queryCategory'] for e in issues):
        grp = [e for e in issues if e['queryCategory'] == cname]
        L += [f'## {cname} ({len(grp)})', '', '| Row | ' + ' | '.join(cols) + ' | Cell comments |', '|' + '---|' * (len(cols) + 2)]
        for e in grp:
            cm = '; '.join(f'{k}: {" / ".join(v)}' for k, v in e.get('cellComments', {}).items())
            L.append(f"| {e['sourceRow']} | " + ' | '.join(md_escape(e[c]) for c in cols) + f' | {md_escape(cm)} |')
        L.append('')
    open(os.path.join(OUT, 'issue-catalogue.md'), 'w').write('\n'.join(L))

    d = det['ticketTypeVsDetailsView']
    M = ['# Ticket details view, preview applicability and auto-fetch rules', '',
         f"Generated from `{cat['meta']['sourceOfTruth']}`. Do not edit.", '', '## Details visible when starting a ticket-type journey (sheet `Ticket Type vs Details View`)', '']
    for r in d['rows']:
        M += [f"### {r['queryType']} | {r['serviceType']} (row {r['sourceRow']})", '', '```', r['detailsVisibleOnJourneyStart'], '```', '',
              f"Ticket description (auto-stamp), source cell: `{r['ticketDescriptionAutoStamp']}`"
              + (' (a formula in the workbook)' if r['autoStampIsFormula'] else ''), '']
    p = det['ticketTypePreviewDetails']
    M += ['## Details field applicability (sheet `Ticket Type Preview Details`)', '', p['note'], '']
    hdr = ['Details field', p['todayColumnHeader'] or 'TODAY'] + [f"{c['queryType']} / {c['serviceType']}" for c in p['combinationColumns']]
    M += ['| ' + ' | '.join(md_escape(h) for h in hdr) + ' |', '|' + '---|' * len(hdr)]
    for f in p['fields']:
        M.append('| ' + ' | '.join(md_escape(x) for x in [f['detailsField'], f['today']] + [a['value'] for a in f['applicability']]) + ' |')
    M += ['', '## Fixed / 5G details by summary (sheet `Sheet1`, hidden)', '']
    fx = det['fixedFiveGDetailsBySummary']
    M += ['| ' + ' | '.join(fx['columns']) + ' |', '|' + '---|' * len(fx['columns'])]
    for r in fx['rows']:
        M.append('| ' + ' | '.join(md_escape(r[c]) for c in fx['columns']) + ' |')
    a = det['autoFetchRequirements']
    M += ['', f"## {a['title']}", '', a['subtitle'], '']
    for name, body in a['sections'].items():
        M += [f'### {name}', '']
        if isinstance(body, dict):
            M += [body['text'], '']
        elif body and 'relevantDetailsList' in body[0]:
            M += ['| Rule ID | Query Type | Service Type | Backend Match Key | Field Count | Relevant Details Auto-Fetched |', '|---|---|---|---|---|---|']
            for r in body:
                vals = list(r.values())
                M.append('| ' + ' | '.join(md_escape(x) for x in vals[1:7]) + ' |')
            M.append('')
        elif body and 'step' in body[0]:
            for s in body:
                M.append(f"- {s['step']}: {s['description']}")
            M.append('')
        elif body and 'values' in body[0]:
            for s in body:
                M.append('- ' + ' | '.join(md_escape(x) for x in s['values'] if x is not None))
            M.append('')
        else:
            keys = [k for k in body[0] if k != 'sourceRow']
            M += ['| ' + ' | '.join(keys) + ' |', '|' + '---|' * len(keys)]
            for r in body:
                M.append('| ' + ' | '.join(md_escape(r[k]) for k in keys) + ' |')
            M.append('')
    open(os.path.join(OUT, 'details-and-auto-fetch.md'), 'w').write('\n'.join(M))


def dump(obj, name):
    with open(os.path.join(OUT, name), 'w') as f:
        json.dump(obj, f, ensure_ascii=False, indent=1)
        f.write('\n')


def check(path):
    """Independent re-read: every issue/cell in the JSON must equal the workbook cell, and nothing may be missing."""
    wb, wbv = load(path)
    tc = threaded_comments(path)
    cat = json.load(open(os.path.join(OUT, 'ticket-categorization.json')))
    det = json.load(open(os.path.join(OUT, 'ticket-details.json')))
    vol = json.load(open(os.path.join(OUT, 'ticket-volumes.json')))
    bad = []
    ws = wb[MAIN]
    src_rows = [r for r in range(2, ws.max_row + 1) if any(ws.cell(r, c).value is not None for c in range(1, 20))]
    got = {e['sourceRow']: e for e in cat['issues']}
    if sorted(got) != src_rows:
        bad.append(f'issue rows differ: json={len(got)} workbook={len(src_rows)}')
    for r in src_rows:
        for i, k in enumerate(MAIN_KEYS):
            if got.get(r, {}).get(k) != ws.cell(r, i + 1).value:
                bad.append(f'{MAIN}!{get_column_letter(i + 1)}{r}: {got.get(r, {}).get(k)!r} != {ws.cell(r, i + 1).value!r}')
    n_cm = sum(len(v) for e in cat['issues'] for v in e.get('cellComments', {}).values())
    if n_cm != sum(len(v) for v in tc.values()):
        bad.append(f'comment count {n_cm} != {sum(len(v) for v in tc.values())}')
    for e in cat['issues']:
        for h, texts in e.get('cellComments', {}).items():
            col = cat['mainSheet']['columnHeaders'].index(h) + 1
            if [x['text'] for x in tc[f'{get_column_letter(col)}{e["sourceRow"]}']] != texts:
                bad.append(f'comment mismatch {get_column_letter(col)}{e["sourceRow"]}')
    # tree leaves must account for every issue exactly once
    def leaves(n):
        return [x for v in n.values() for x in (leaves(v) if isinstance(v, dict) else v)]
    for k, t in cat['hierarchies'].items():
        if k != 'note' and sorted(leaves(t)) != src_rows:
            bad.append(f'hierarchy {k} does not cover every issue exactly once')
    # LOVs
    if [v['value'] for v in cat['actualIssueLov']['values']] != [r[0] for r in wb[ACTUAL].iter_rows(min_row=2, values_only=True) if r[0] is not None]:
        bad.append('Actual Issue LOV differs')
    if [v['value'] for v in cat['ticketTypeLov']['values']] != [r[0] for r in wb[VALID].iter_rows(min_row=2, values_only=True)]:
        bad.append('Validation Values differ')
    # other sheets
    d = wb[DETAILS]
    for r in det['ticketTypeVsDetailsView']['rows']:
        if r['detailsVisibleOnJourneyStart'] != d.cell(r['sourceRow'], 3).value or r['ticketDescriptionAutoStamp'] != d.cell(r['sourceRow'], 4).value:
            bad.append(f'{DETAILS} row {r["sourceRow"]}')
        if [f['field'] for f in r['detailsFields']] != [re.sub(r'^\d+\.\s', '', x) for x in r['detailsVisibleOnJourneyStart'].split('\n')]:
            bad.append(f'{DETAILS} field split row {r["sourceRow"]}')
    if len(det['ticketTypeVsDetailsView']['rows']) != sum(1 for r in range(2, d.max_row + 1) if d.cell(r, 3).value is not None):
        bad.append(f'{DETAILS} row count')
    f = wb[FIXED]
    if len(det['fixedFiveGDetailsBySummary']['rows']) != sum(1 for r in range(2, f.max_row + 1) if any(f.cell(r, c).value is not None for c in range(1, 7))):
        bad.append('Sheet1 row count')
    for r in det['fixedFiveGDetailsBySummary']['rows']:
        for h in det['fixedFiveGDetailsBySummary']['columns']:
            if r[h] != f.cell(r['sourceRow'], det['fixedFiveGDetailsBySummary']['columns'].index(h) + 1).value:
                bad.append(f'Sheet1 row {r["sourceRow"]} {h}')
    p = wb[PREVIEW]
    for fld in det['ticketTypePreviewDetails']['fields']:
        r = fld['sourceRow']
        if fld['detailsField'] != p.cell(r, 1).value or fld['today'] != p.cell(r, 2).value:
            bad.append(f'{PREVIEW} row {r}')
        for a in fld['applicability']:
            if a['value'] != p[f'{a["column"]}{r}'].value:
                bad.append(f'{PREVIEW}!{a["column"]}{r}')
    if len(det['ticketTypePreviewDetails']['fields']) != sum(1 for r in range(6, p.max_row + 1) if p.cell(r, 1).value is not None):
        bad.append(f'{PREVIEW} field count')
    # every non-empty autofetch cell must be present somewhere in the JSON
    blob = json.dumps(det['autoFetchRequirements'], ensure_ascii=False)
    a = wb[AUTOFETCH]
    for row in a.iter_rows():
        for c in row:
            if c.value is not None and json.dumps(c.value, ensure_ascii=False)[1:-1] not in blob:
                bad.append(f'{AUTOFETCH}!{c.coordinate} missing')
    v = wb[VOLUME]
    if len(vol['ticketVolumeBySummary']['rows']) != sum(1 for r in range(2, v.max_row + 1) if any(v.cell(r, c).value is not None for c in range(1, 8))):
        bad.append('Sheet2 row count')
    for r in vol['ticketVolumeBySummary']['rows']:
        for i, k in enumerate(['summary', 'subSummary', 'source', 'area', 'subArea', 'countOfTicketId', 'unlabelledColumnG']):
            if r[k] != v.cell(r['sourceRow'], i + 1).value:
                bad.append(f'Sheet2!{get_column_letter(i + 1)}{r["sourceRow"]}')
    # every sheet must be accounted for
    if [s['sheet'] for s in cat['meta']['workbookSheets']] != wb.sheetnames:
        bad.append('sheet list differs')
    for b in bad[:40]:
        print('DIFF', b)
    print('In sync.' if not bad else f'{len(bad)} difference(s).')
    return 0 if not bad else 1


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    os.makedirs(OUT, exist_ok=True)
    if '--check' in sys.argv:
        sys.exit(check(args[0]))
    cat, det, vol = build_all(args[0])
    dump(cat, 'ticket-categorization.json')
    dump(det, 'ticket-details.json')
    dump(vol, 'ticket-volumes.json')
    write_markdown(cat, det, vol)
    print(json.dumps(cat['meta']['counts']), 'written to', os.path.normpath(OUT))
