#!/usr/bin/env python3
"""Seed public/mock-data/ticket-line-details.json: the per-service Details the Query flow's Preview shows that no other record carries
(Ticket Type Categorization.xlsx - 'Ticket Type Preview Details' / 'Auto-Fetch Requirements': Network Barring, Recent OOB Charge, ODS Sync, Device Version,
Campaign / Balance Language, Advance Credit, VAS Charges, Lock-Ins, Device Type and Serial, ONT / CPE / STB, Mesh Count, Spend Limit, Installation Remarks, FUP,
Throttling, 5G Site Lock ...).

One record per service identifier: every mobile line (customers.json phone + installed assets), and every fixed service (installed asset, GigaHome
subscription, IPTV bundle). Values are derived from a hash of the identifier, so a re-run gives the same file. Prototype data only - the real source
systems for these fields are the ones the workbook's 'TODAY' column names (Siebel, Surepay, ODS, CRM); none is defined in the corpus.

What the data says is kept, not guessed: a line's billing type comes from its product name the way the app's classifyProductName reads it, and the
corpus has no 5G / FWA line (customerServicesEngine says nothing distinguishes one from fibre), so the 5G-only fields are written as
'Not applicable (fibre service)' rather than given a value."""
import json, re, zlib, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
MOCK = ROOT / 'public' / 'mock-data'
h = lambda s, n: zlib.crc32(s.encode()) % n
pick = lambda i, salt, xs: xs[h(i + salt, len(xs))]


def load(name):
    return json.load(open(MOCK / f'{name}.json'))


def mobile_identifiers():
    """identifier -> product name (None when only the customer record knows the line)."""
    ids = {}
    for c in load('customers'):
        if c.get('lineType') and c.get('phone'):
            ids[c['phone']] = f"{c['lineType']} mobile line"
    for a in load('installed-assets'):
        sid = a.get('serviceId') or a.get('installedAssetId') or ''
        if sid and re.search(r'prepaid|postpaid', a.get('productServiceName') or '', re.I):
            ids[sid] = a['productServiceName']
    return ids


def fixed_identifiers():
    ids = {}
    for a in load('installed-assets'):
        sid, name = a.get('serviceId') or a.get('installedAssetId'), a.get('productServiceName') or ''
        if not sid or re.search(r'prepaid|postpaid', name, re.I):
            continue
        if re.search(r'iptv|\bosn|\btv\b|fixed[ -]?(voice )?line|landline|broadband|fibre|fiber|gigahome|\bhome\b', name, re.I):
            ids[sid] = name
    for s in load('gigahome-osntv-subscriptions'):
        ids[s['id']] = (s.get('acceptanceForm') or {}).get('planName') or 'GigaHome'
    for b in load('iptv-stb-bundles'):
        ids[b['iptvBundleId']] = 'IPTV'
    return ids


LANGS = ['English', 'Arabic']
OOB_TYPES = ['International call', 'Roaming data', 'Premium SMS', 'Out-of-bundle data', 'Directory enquiry']
VAS = ['Caller Tunes', 'Cricket Alerts', 'Music Pass', 'Video Pass', 'News Alerts']
DEVICES = ['iPhone 15 / iOS 18.1', 'Samsung Galaxy S24 / Android 15', 'Huawei P60 / Android 13', 'iPhone 13 / iOS 17.6', 'Google Pixel 8 / Android 15']
FIXED_DEVICES = [('ONT', 'Huawei HG8010H'), ('Combo Box', 'Huawei HG8145X6'), ('ONT', 'Nokia G-010G-A'), ('Combo Box', 'ZTE F670L')]
REMARKS = ['Installed on the first floor; ONT mounted behind the TV unit.', 'Fibre drop from the roof; cable run through the balcony duct.',
           'Customer asked for the router in the majlis; extender added.', 'No issues at handover; speed test passed.', 'Second visit needed for mesh placement; completed.']


def mobile(i, name):
    prepaid = bool(re.search(r'prepaid', name, re.I))
    rec = {'identifier': i, 'kind': 'mobile', 'billingType': 'Prepaid' if prepaid else 'Postpaid',
           'networkBarring': pick(i, 'nb', ['No', 'No', 'No', 'No', 'Yes - Outgoing calls']),
           'odsSyncStatus': pick(i, 'ods', ['Yes', 'Yes', 'Yes', 'No']),
           'deviceVersion': pick(i, 'dv', DEVICES),
           'campaignLanguage': pick(i, 'cl', LANGS), 'balanceLanguage': pick(i, 'bl', LANGS)}
    if prepaid:
        rec['advanceCreditQar'] = None if h(i + 'ac', 4) else 5 * (1 + h(i + 'am', 4))
    elif h(i + 'oob', 3):
        rec['oobCharge'] = {'type': pick(i, 'ot', OOB_TYPES), 'amountQar': 5 + h(i + 'oa', 120), 'date': f'2026-12-{1 + h(i + "od", 9):02d}'}
    if not prepaid:
        n = h(i + 'vn', 3)
        rec['vasCharges'] = [{'name': VAS[(h(i, 5) + k) % 5], 'amountQar': 5 + 5 * h(i + str(k), 6)} for k in range(n)]
        rec['lockIn'] = pick(i, 'li', ['None', 'None', '12-month contract - 7 months remaining', '24-month contract - 3 months remaining (breaching if cancelled)'])
    return rec


def fixed(i, name):
    typ, model = pick(i, 'fd', FIXED_DEVICES)
    tv = bool(re.search(r'iptv|osn|\btv\b', name, re.I))
    na = 'Not applicable (fibre service)'
    return {'identifier': i, 'kind': 'fixed', 'deviceType': typ, 'deviceModel': model,
            'deviceSerial': f'{model.split()[0][:2].upper()}{h(i + "s", 90000000) + 10000000}',
            'ontType': model, 'ontSerial': f'ONT{h(i + "o", 90000000) + 10000000}', 'cpeSerial': f'CPE{h(i + "c", 90000000) + 10000000}',
            'stbCount': (1 + h(i + 'st', 3)) if tv else 0, 'stbSerial': f'STB{h(i + "b", 90000000) + 10000000}' if tv else None,
            'meshCount': h(i + 'mc', 3), 'spendLimitQar': pick(i, 'sl', [500, 1000, 1500]),
            'installationDate': f'2026-0{1 + h(i + "id", 9)}-{1 + h(i + "ix", 28):02d}', 'installationRemarks': pick(i, 'ir', REMARKS),
            'notificationNo': f'NTF-{h(i + "n", 900000) + 100000}', 'lastBucketUsed': 'Home data bucket',
            'fup': na, 'throttling': na, 'siteLock': na,
            'lockIn': pick(i, 'fl', ['12-month fibre lock-in - 7 months remaining', '24-month fibre lock-in - 14 months remaining'])}


def main():
    out = []
    for i, name in sorted(mobile_identifiers().items()):
        out.append(mobile(i, name))
    for i, name in sorted(fixed_identifiers().items()):
        if i not in {r['identifier'] for r in out}:
            out.append(fixed(i, name))
    for n, r in enumerate(out, 1):
        r['id'] = f'TLD-{n:05d}'
    (MOCK / 'ticket-line-details.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    print(len(out), 'records:', sum(r['kind'] == 'mobile' for r in out), 'mobile,', sum(r['kind'] == 'fixed' for r in out), 'fixed')


if __name__ == '__main__':
    main()
