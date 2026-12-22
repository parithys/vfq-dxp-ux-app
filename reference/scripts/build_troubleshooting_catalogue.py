#!/usr/bin/env python3
"""Builds the Troubleshooting catalogue the app loads from the handoff package in reference/troubleshooting/.

  reference/troubleshooting/Synthetic_Trouble_Ticket_Guide_Data.xlsx    the source workbook (import_troubleshooting_workbook.py turns it into the file below)
  reference/troubleshooting/TROUBLESHOOTING-CATALOGUE.json    404 guide records, raw source fields (authoritative transcription)
  reference/troubleshooting/troubleshooting-reviewed-rules.json  probe options, decision rules and simulated check results for 5 records, each keyed by the workbook's own text

  public/config/troubleshooting-catalogue.json   (what this writes; what the app loads)
  reference/outputs/Troubleshooting_Coverage_Report.md  (coverage: available / structured / executable / tested / awaiting validation)

Rules (do not weaken):
  * Every raw source field is copied verbatim. Nothing is merged, de-duplicated or corrected: records that share a
    Ticket Type / Issue / Sub-Issue stay separate rows with their own template.
  * The workbook is the only source of a guide's content. Its System Checks, Probing Questions and Troubleshooting Steps columns are read
    as written: a line "1. text" is an item, an indented "- text" line is a detail of the item above it. A line of any other shape, or a
    number out of sequence, stops the build rather than being guessed at.
  * The TT Template is split into fields only where a line has a 'Label :' shape. A field is mandatory only where the source line says MANDATORY.
  * A field is Yes/No only where the source line says (Yes/No); a field is an attachment reference only where it asks for
    a screenshot; everything else is free text. No other type is inferred.
  * "Click here" links and references to other guides are listed for review; they are not resolved.
  * troubleshooting-reviewed-rules.json adds probe options, proposed decision rules and simulated check results to 5 records. It names each
    check, question and step by the workbook's text, so a reworded or removed line stops the build instead of attaching a rule to another line.
    Every other record runs with no rules and its checks marked Manual check unless the customer's records answer them.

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

RAW_FIELDS = ['id', 'sourceRow', 'ticketType', 'issue', 'subIssue', 'systemChecks', 'probingQuestions', 'troubleshootingSteps', 'source', 'ttCategory', 'area', 'subArea', 'ttTemplate',
              'queryServiceType', 'summary', 'subSummary', 'prototypeCoverage', 'ruleReviewStatus']
EXPECTED_RECORDS = 404
EXPECTED_TYPES = 37

ITEM = re.compile(r'^(\d+)\.\s+(\S.*)$')
DETAIL = re.compile(r'^\s+-\s+(\S.*)$')


def clean(s):
    return re.sub(r'\s+', ' ', s).strip()


def parse_list(rid, column, text):
    """One of the workbook's numbered columns as items, each with its indented "- ..." lines as details."""
    items = []
    for raw in text.split('\n'):
        if not clean(raw):
            continue
        item, detail = ITEM.match(raw), DETAIL.match(raw)
        if item:
            if int(item.group(1)) != len(items) + 1:
                sys.exit(f'{rid} {column}: item {item.group(1)} where {len(items) + 1} was expected')
            items.append({'text': clean(item.group(2)), 'details': []})
        elif detail and items:
            items[-1]['details'].append(clean(detail.group(1)))
        else:
            sys.exit(f'{rid} {column}: a line that is neither "1. text" nor an indented "- text": {raw!r}')
    return items


def index_of(rid, kind, items, text):
    """Where the workbook's line `text` is in a guide. A rule written for a line the workbook no longer has stops the build."""
    at = [i for i, x in enumerate(items) if x['text'] == text]
    if len(at) != 1:
        sys.exit(f'{rid}: the reviewed rules name a {kind} the workbook does not have exactly once: {text!r}')
    return at[0]


YESNO = re.compile(r'\(\s*y(?:es)?\s*(?:/|or)\s*no?\s*(?:\)|$)|\byes\s+or\s+no\s*\)', re.I)
# A template line that runs two fields together ("Street Number: Summary of Steps/Troubleshooting done:"): each is its own field.
JOINED = re.compile(r'^(\S.*?:)[ \t]*(summary of steps.*)$', re.I | re.M)
MANDATORY = re.compile(r'\(?\s*mandatory\s*\)?', re.I)


def without_markers(label):
    """A field label without its (Yes/No) and MANDATORY markers; other words in the same brackets stay: "(Mandatory, please specify)" -> "(please specify)"."""
    if re.match(r'^\(\s*mandatory to\b[^()]*\)$', label, re.I):  # a whole line in brackets that says what must be mentioned
        return label.strip('() ')
    if label.count('(') == label.count(')'):  # "(other destinations Yes or No)": the bracket closes the words before the marker
        label = re.sub(r'\s+yes\s+or\s+no\s*\)', ')', label, flags=re.I)
    label = re.sub(r'\(\s*mandatory\s*[,-]\s*', '(', label, flags=re.I)
    label = re.sub(r'\s*[,-]\s*mandatory\s*\)', ')', label, flags=re.I)
    return clean(YESNO.sub('', MANDATORY.sub('', label))).strip(' -?')


def split_label(line):
    """A template line as (label, hint): at its first colon outside brackets, past a leading "Mandatory:"; a colon only inside brackets makes the brackets the hint."""
    lead = re.match(r'^mandatory\s*:\s*(?=\S)', line, re.I)
    body = line[lead.end():] if lead else line
    depth = 0
    for i, c in enumerate(body):
        depth += (c == '(') - (c == ')' and depth > 0)
        if c == ':' and depth == 0:
            return body[:i], clean(body[i + 1:])
    if '(' in body and ':' in body.split('(', 1)[1] and ')' in body.split('(', 1)[1]:
        label, hint = body.split('(', 1)
        return clean(label).strip(' -'), clean('(' + hint.lstrip('( ')).rstrip(': ')
    label, hint = body.split(':', 1)
    return label, clean(hint)


def parse_template(template, fallback_title):
    title, fields, notes = None, [], []
    for raw in JOINED.sub(r'\1\n\2', template).split('\n'):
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
        label_part, hint = (line, '') if is_question else split_label(line)
        if not label_part:  # a line that is only a bracketed remark
            notes.append(line)
            continue
        if YESNO.fullmatch(hint):
            hint = ''
        required = bool(MANDATORY.search(line))
        ftype = 'yesno' if YESNO.search(line.rstrip(': ')) else 'attachment' if re.search(r'screenshot', line, re.I) else 'text'
        label = without_markers(label_part) or label_part
        if re.match(r'^(comments?|summary of steps.*)$', label, re.I):
            ftype = 'textarea'
        fields.append({'id': f'f{len(fields) + 1}', 'label': label, 'sourceLine': line, 'type': ftype, 'required': required,
                       **({'hint': hint} if hint else {})})
    return (title or fallback_title), fields, notes


def guide_text(r):
    return '\n'.join([r['systemChecks'], r['probingQuestions'], r['troubleshootingSteps']])


def review_notes(record):
    text = guide_text(record) + '\n' + record['ttTemplate']
    out = []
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
        if len(words(guide_text(a)) ^ words(guide_text(b))) > 4:
            sys.exit(f'{rid}: guide text differs from {keep} by more than copy-paste noise')

    # Records that share Ticket Type / Issue / Sub-Issue: a variant label tells them apart.
    taxonomy = Counter((r['ticketType'], r['issue'], r['subIssue']) for r in raw)

    records = []
    for r in raw:
        rid = r['id']
        checks = parse_list(rid, 'System Checks', r['systemChecks'])
        questions = parse_list(rid, 'Probing Questions', r['probingQuestions'])
        steps = parse_list(rid, 'Troubleshooting Steps', r['troubleshootingSteps'])
        title, fields, template_notes = parse_template(r['ttTemplate'], r['subIssue'])
        structuring = 'auto-structured' if (checks or questions or steps) and fields else 'raw-only'
        rules = reviewed['records'].get(rid, {})
        for text, spec in rules.get('probes', {}).items():
            questions[index_of(rid, 'question', questions, text)].update(spec)
        decisions = []
        for d in rules.get('decisionRules', []):
            step = index_of(rid, 'step', steps, d['sourceStep'])
            when = {**d['when'], 'question': index_of(rid, 'question', questions, d['when']['question'])}
            then = {**d['then'], 'step': step} if d['then']['kind'] == 'focus-step' else d['then']
            decisions.append({**d, 'when': when, 'then': then, 'sourceStep': step})
        fixture = None
        if 'diagnosticFixture' in rules:
            fixture = [None] * len(checks)
            for text, row in rules['diagnosticFixture'].items():
                fixture[index_of(rid, 'check', checks, text)] = row
        records.append({
            **{k: r[k] for k in RAW_FIELDS},
            'variantOf': taxonomy[(r['ticketType'], r['issue'], r['subIssue'])],
            **({'hiddenFromList': hidden[r['id']]} if r['id'] in hidden else {}),
            'structured': {
                'structuring': structuring,
                'title': title,
                'checks': checks,
                'questions': questions,
                'steps': steps,
                'fields': fields,
                'templateNotes': template_notes,
                'decisionRules': decisions,
                'diagnosticFixture': fixture,
                'reviewNotes': review_notes(r),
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
         f'| Catalogue records available | {len(recs)} | Every source row 2-405 is searchable and opens in the guide workspace with its own checks, questions, steps and template. |',
         f'| Ticket types preserved | {len(cat["ticketTypes"])} | Original primary ticket types, none merged. |',
         f'| Records sharing a taxonomy path | {dup} | Kept as separate variants, told apart by their template title. |',
         f'| Hidden from the guide list | {len(hid)} | Kept in the catalogue and openable by link; the list shows the record that supersedes each (troubleshooting-catalogue-decisions.json). |',
         f'| Workflows structured | {by["auto-structured"]} | Checks, questions, steps and template fields read from the workbook columns, all of them shown. |',
         f'| Raw only | {by["raw-only"]} | No template fields in the source: no ticket form can be built from it. |',
         f'| Workflows with simulated check results | {len(executable)} | Simulated results for the checks they name; every other check shows its checks as Manual checks for manual verification. |',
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
