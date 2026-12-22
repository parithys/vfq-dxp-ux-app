#!/usr/bin/env python3
"""Builds the Troubleshooting catalogue the app loads from the handoff package in reference/troubleshooting/.

  reference/troubleshooting/Trouble-Ticket-Guide-Data.xlsx    the source workbook (import_troubleshooting_workbook.py turns it into the file below)
  reference/troubleshooting/TROUBLESHOOTING-CATALOGUE.json    404 guide records, raw source fields (authoritative transcription)
  reference/troubleshooting/PROTOTYPE-SAMPLE-CATALOGUE.json   5 records structured by hand in the Version 4 prototype
  reference/troubleshooting/troubleshooting-reviewed-rules.json  probe options, decision rules and diagnostic fixtures for those 5

  public/config/troubleshooting-catalogue.json   (what this writes; what the app loads)
  reference/outputs/Troubleshooting_Coverage_Report.md  (coverage: available / structured / executable / tested / awaiting validation)

Rules (do not weaken):
  * Every raw source field is copied verbatim. Nothing is merged, de-duplicated or corrected: records that share a
    Ticket Type / Issue / Sub-Issue stay separate rows with their own template.
  * The structured layer is a reading aid, never a business rule. It splits the Notes text into System Checks, Probing
    and Troubleshooting Steps only where the source itself has those headings, and splits the TT Template into fields
    only where a line has a 'Label :' shape. A field is mandatory only where the source line says MANDATORY.
  * A field is Yes/No only where the source line says (Yes/No); a field is an attachment reference only where it asks for
    a screenshot; everything else is free text. No other type is inferred.
  * "Click here" links and references to other guides are listed for review; they are not resolved.
  * Only the 5 prototype samples carry probe options, decision rules and diagnostic fixtures. Every other record runs
    with free-text probing, all steps shown, and diagnostics marked Manual check (manual verification).

  python3 reference/scripts/build_troubleshooting_catalogue.py           # write the catalogue + coverage report
  python3 reference/scripts/build_troubleshooting_catalogue.py --check   # rebuild in memory, exit 1 if the written files differ
"""
import json
import re, sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / 'reference' / 'troubleshooting'
OUT = ROOT / 'public' / 'config' / 'troubleshooting-catalogue.json'
REPORT = ROOT / 'reference' / 'outputs' / 'Troubleshooting_Coverage_Report.md'

RAW_FIELDS = ['id', 'sourceRow', 'ticketType', 'issue', 'subIssue', 'notes', 'source', 'ttCategory', 'area', 'subArea', 'ttTemplate',
              'queryServiceType', 'summary', 'subSummary', 'prototypeCoverage', 'ruleReviewStatus']
EXPECTED_RECORDS = 404
EXPECTED_TYPES = 37

ITEM = re.compile(r'^\s*(?:(\d+)\s*[.)]|[•\-*·]|[a-z]\))\s*(.*)$')
HEADING_RULES = [
    # (pattern on a heading line, section). Order matters: combined headings before the single ones.
    (re.compile(r'probing\s*/\s*(troubleshooting|mandatory)', re.I), 'steps'),
    (re.compile(r'system\s*(check|validation)|mandatory checks|open ui', re.I), 'checks'),
    (re.compile(r'^probing( questions)?$', re.I), 'questions'),
    (re.compile(r'^troubleshooting( steps)?$', re.I), 'steps'),
    (re.compile(r'^(notes?|important note)$', re.I), 'guidance'),
]


def clean(s):
    return re.sub(r'\s+', ' ', s).strip()


def heading_of(line):
    """A short line with no item marker that names a section the source uses."""
    s = clean(line).rstrip(':').strip()
    if not s or len(s) > 60 or ITEM.match(line):
        return None
    for pattern, section in HEADING_RULES:
        if pattern.search(s):
            return section
    return None


def parse_notes(notes):
    sections = {'checks': [], 'questions': [], 'steps': [], 'guidance': []}
    current = 'guidance'
    last = None  # the item continuation lines attach to
    unheaded = False
    for raw in notes.split('\n'):
        if not clean(raw) or clean(raw) in ('N/A', 'NA'):
            continue
        h = heading_of(raw)
        if h:
            current, last = h, None
            continue
        m = ITEM.match(raw)
        numbered = bool(m and m.group(1))
        if numbered and m.group(1) == '1' and current == 'questions' and any(sections['questions']):
            # Numbering restarts at 1 with no heading after the Probing list: the source's own next block, which in
            # this guide is always the troubleshooting steps. Flagged for review rather than silently merged.
            current, last, unheaded = 'steps', None, True
        text = clean(m.group(2)) if m else clean(raw)
        if not text:
            continue
        if last is not None and not numbered and sections[current]:
            # A bullet or prose line under a numbered item is that item's detail.
            last['details'].append(text)
            continue
        item = {'text': text, 'details': []}
        sections[current].append(item)
        last = item if numbered else None
    sections['unheadedSteps'] = unheaded
    return sections


YESNO = re.compile(r'\(\s*yes\s*/\s*no\s*\)', re.I)
MANDATORY = re.compile(r'\(?\s*mandatory\s*\)?', re.I)


def parse_template(template, fallback_title):
    title, fields, notes = None, [], []
    for raw in template.split('\n'):
        line = clean(raw)
        if not line or line in ('N/A', 'NA'):
            continue
        if title is None and re.match(r'^issue\s*:', line, re.I):
            title = clean(line.split(':', 1)[1]) or None
            continue
        is_question = line.endswith('?') and ':' not in line
        if re.match(r'^note\b', line, re.I) or (':' not in line and not is_question):
            notes.append(line)
            continue
        label_part, hint = (line, '') if is_question else (line.split(':', 1)[0], clean(line.split(':', 1)[1]))
        required = bool(MANDATORY.search(line))
        ftype = 'yesno' if YESNO.search(line) else 'attachment' if re.search(r'screenshot', line, re.I) else 'text'
        label = clean(YESNO.sub('', MANDATORY.sub('', label_part))).strip(' -?') or label_part
        if re.match(r'^(comments?|summary of steps.*)$', label, re.I):
            ftype = 'textarea'
        fields.append({'id': f'f{len(fields) + 1}', 'label': label, 'sourceLine': line, 'type': ftype, 'required': required,
                       **({'hint': hint} if hint else {})})
    return (title or fallback_title), fields, notes


def review_notes(record, sections):
    text = record['notes'] + '\n' + record['ttTemplate']
    out = []
    if sections.get('unheadedSteps'):
        out.append('Steps after the Probing list have no heading in the source; read as Troubleshooting Steps.')
    if re.search(r'click here', text, re.I):
        out.append('Source refers to a "Click here" link that is not part of the guide.')
    for m in re.finditer(r'follow(?:\s+the)?\s+([^.\n]{3,80}?)\s+(?:TT\s+)?guide', text, re.I):
        out.append(f'Cross-guide reference not resolved: "{clean(m.group(0))}".')
    if not record['ttTemplate'].strip() or clean(record['ttTemplate']) in ('N/A', 'NA'):
        out.append('No TT Template in the source: ticket creation needs business review.')
    return sorted(set(out))


# The source text names staff by their work email (escalation contacts). The repository is public: no personal email address is published, in the
# source transcription or the generated catalogue. Each one becomes PLACEHOLDER; the generator aborts if the source still carries one.
EMAIL = re.compile(r'[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}')
EMAIL_PLACEHOLDER = '[staff email removed]'


def redact(value):
    if isinstance(value, str):
        return EMAIL.sub(EMAIL_PLACEHOLDER, value)
    if isinstance(value, list):
        return [redact(v) for v in value]
    if isinstance(value, dict):
        return {k: redact(v) for k, v in value.items()}
    return value


def build():
    raw = json.loads((SRC / 'TROUBLESHOOTING-CATALOGUE.json').read_text())
    if EMAIL.search(json.dumps(raw, ensure_ascii=False)):
        sys.exit('the source catalogue carries an email address: redact it (EMAIL_PLACEHOLDER) before committing the source')
    samples = {s['id']: s for s in json.loads((SRC / 'PROTOTYPE-SAMPLE-CATALOGUE.json').read_text())}
    reviewed = json.loads((SRC / 'troubleshooting-reviewed-rules.json').read_text())
    hidden = json.loads((SRC / 'troubleshooting-catalogue-decisions.json').read_text())['hidden']

    if len(raw) != EXPECTED_RECORDS:
        sys.exit(f'expected {EXPECTED_RECORDS} records, found {len(raw)}')
    ids = [r['id'] for r in raw]
    if len(set(ids)) != len(ids):
        sys.exit('duplicate record id in the source catalogue')
    for i, r in enumerate(raw):
        missing = [k for k in RAW_FIELDS if k not in r]
        if missing:
            sys.exit(f'{r.get("id")}: missing source fields {missing}')
        if r['sourceRow'] != i + 2 or r['id'] != f'TT-{r["sourceRow"]:03d}':
            sys.exit(f'{r["id"]}: id / source row out of sequence')
    types = Counter(r['ticketType'] for r in raw)
    if len(types) != EXPECTED_TYPES:
        sys.exit(f'expected {EXPECTED_TYPES} ticket types, found {len(types)}')
    unknown = set(reviewed['records']) - set(ids)
    if unknown:
        sys.exit(f'reviewed rules for unknown records: {sorted(unknown)}')

    by_id = {r['id']: r for r in raw}
    words = lambda t: set(re.sub(r'[^a-z0-9]+', ' ', t.lower()).split())
    for rid, d in hidden.items():
        keep = d.get('supersededBy')
        if rid not in by_id or keep not in by_id:
            sys.exit(f'hidden record decision names an unknown record: {rid} -> {keep}')
        if keep in hidden:
            sys.exit(f'{rid}: superseded by {keep}, which is itself hidden')
        a, b = by_id[rid], by_id[keep]
        # A decision that has checked a differing Issue column (a copy-paste slip) says so in acceptsIssueDifference; the rest must still match.
        issue_of = (lambda r: '') if d.get('acceptsIssueDifference') else (lambda r: r['issue'].lower())
        if (a['ticketType'], issue_of(a), a['subIssue'].lower(), a['ttTemplate']) != (b['ticketType'], issue_of(b), b['subIssue'].lower(), b['ttTemplate']):
            sys.exit(f'{rid}: not the same guide as {keep} (ticket type, issue, sub-issue or template differ)')
        # The guide text may differ only by stray words from copy-paste (a cut-off or glued heading), never by an instruction.
        if len(words(a['notes']) ^ words(b['notes'])) > 4:
            sys.exit(f'{rid}: guide text differs from {keep} by more than copy-paste noise')

    # Records that share Ticket Type / Issue / Sub-Issue: a variant label tells them apart.
    taxonomy = Counter((r['ticketType'], r['issue'], r['subIssue']) for r in raw)

    records = []
    for r in raw:
        sample = samples.get(r['id'])
        sections = parse_notes(r['notes'])
        title, fields, template_notes = parse_template(r['ttTemplate'], r['subIssue'])
        if sample:
            structuring = 'reviewed-sample'
            title = sample['title']
            checks = [{'text': t, 'details': []} for t in sample['checks']]
            questions = [{'text': t, 'details': []} for t in sample['questions']]
            steps = [{'text': t, 'details': []} for t in sample['steps']]
            fields = [{**f, 'sourceLine': f['label']} for f in sample['fields']]
            escalation = sample['escalation']
        else:
            checks, questions, steps = sections['checks'], sections['questions'], sections['steps']
            structuring = 'auto-structured' if (checks or questions or steps) and fields else 'raw-only'
            escalation = None
        rules = reviewed['records'].get(r['id'], {})
        for i, q in enumerate(questions):
            spec = rules.get('probes', {}).get(str(i))
            if spec:
                q.update(spec)
        records.append({
            **{k: r[k] for k in RAW_FIELDS},
            'variantOf': taxonomy[(r['ticketType'], r['issue'], r['subIssue'])],
            **({'hiddenFromList': hidden[r['id']]} if r['id'] in hidden else {}),
            'structured': {
                'structuring': structuring,
                'title': title,
                'guidance': sections['guidance'],
                'checks': checks,
                'questions': questions,
                'steps': steps,
                'escalation': escalation,
                'fields': fields,
                'templateNotes': template_notes,
                'decisionRules': rules.get('decisionRules', []),
                'diagnosticFixture': rules.get('diagnosticFixture'),
                'reviewNotes': review_notes(r, sections),
            },
        })
    return {
        'version': 1,
        'generatedBy': 'reference/scripts/build_troubleshooting_catalogue.py',
        'source': 'reference/troubleshooting/TROUBLESHOOTING-CATALOGUE.json',
        'ticketTypes': [{'ticketType': t, 'records': n} for t, n in sorted(types.items(), key=lambda x: (-x[1], x[0]))],
        'records': records,
    }


def report(cat):
    recs = cat['records']
    by = Counter(r['structured']['structuring'] for r in recs)
    executable = [r for r in recs if r['structured']['diagnosticFixture']]
    review = [r for r in recs if r['structured']['reviewNotes']]
    dup = sum(1 for r in recs if r['variantOf'] > 1)
    hid = [r for r in recs if r.get('hiddenFromList')]
    L = ['# Troubleshooting Coverage Report', '',
         '_Generated by `reference/scripts/build_troubleshooting_catalogue.py`. Do not edit by hand._', '',
         '| Measure | Records | Meaning |', '|---|---|---|',
         f'| Catalogue records available | {len(recs)} | Every source row 2-405 is searchable and opens in the guide workspace with its raw notes and template. |',
         f'| Ticket types preserved | {len(cat["ticketTypes"])} | Original primary ticket types, none merged. |',
         f'| Records sharing a taxonomy path | {dup} | Kept as separate variants, told apart by their template title. |',
         f'| Hidden from the guide list | {len(hid)} | Kept in the catalogue and openable by link; the list shows the record that supersedes each (troubleshooting-catalogue-decisions.json). |',
         f'| Workflows reviewed (prototype samples) | {by["reviewed-sample"]} | Structured by hand in the Version 4 prototype: checks, probe options, steps, typed fields. |',
         f'| Workflows auto-structured | {by["auto-structured"]} | Sections and template fields split mechanically from source headings; free-text probing, all steps shown. |',
         f'| Raw only | {by["raw-only"]} | No section headings or no template fields in the source: the agent works from the raw text. |',
         f'| Workflows executable with diagnostic fixtures | {len(executable)} | Deterministic local fixtures; every other record shows its checks as Manual checks for manual verification. |',
         f'| Workflows tested (automated) | {len(executable)} | `tests/troubleshooting.test.mjs` checks each fixture-backed sample\'s diagnostics and TT-388\'s decision rules (each rule and its fallbacks); diagnostics, progress, validation and workflow shape are checked on all {len(recs)}. The full journey (probing to ticket) was exercised by hand in the browser for TT-388 and TT-002 only. |',
         f'| Awaiting business validation | {len(recs)} | All records: source rules are transcribed, not approved. |',
         f'| Records with review notes | {len(review)} | Unresolved links, cross-guide references or a missing template. |', '',
         '## Hidden from the guide list', '', '| Record | Shown instead | Decided | Reason |', '|---|---|---|---|']
    for r in hid:
        h = r['hiddenFromList']
        L.append(f'| {r["id"]} | {h["supersededBy"]} | {h["decided"]} | {h["reason"]} |')
    L += ['', '## Records with review notes', '', '| Record | Source row | Ticket type | Sub-issue | Notes |', '|---|---|---|---|---|']
    for r in review:
        L.append(f'| {r["id"]} | {r["sourceRow"]} | {r["ticketType"]} | {r["subIssue"]} | {"<br>".join(r["structured"]["reviewNotes"])} |')
    return '\n'.join(L) + '\n'


def main():
    cat = redact(build())
    text = json.dumps(cat, ensure_ascii=False, separators=(',', ':')) + '\n'
    rep = report(cat)
    if '--check' in sys.argv:
        bad = [p for p, t in ((OUT, text), (REPORT, rep)) if not p.exists() or p.read_text() != t]
        if bad:
            sys.exit('out of date: ' + ', '.join(str(p.relative_to(ROOT)) for p in bad) + ' - run build_troubleshooting_catalogue.py')
        print('Troubleshooting catalogue is up to date.')
        return
    OUT.write_text(text)
    REPORT.write_text(rep)
    by = Counter(r['structured']['structuring'] for r in cat['records'])
    print(f'{len(cat["records"])} records, {len(cat["ticketTypes"])} ticket types -> {OUT.relative_to(ROOT)} ({len(text) // 1024} KB); {dict(by)}')


if __name__ == '__main__':
    main()
