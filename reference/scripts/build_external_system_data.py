#!/usr/bin/env python3
"""Seed public/mock-data/external-system-data.json: what the AM, IN and BNG systems return for a service, for the Query flow's
"External Systems" retrieval (troubleshooting details copied to the trouble ticket).

One record per (service identifier, system). Mobile numbers (+974...) get AM and IN; every other service identifier on an installed asset
(fibre / broadband / TV) gets AM and BNG. Values are derived from a hash of the identifier, so a re-run gives the same file.
Prototype data only: the field names follow the requirement's systems (AM, BNG, IN); the real interfaces are not defined in the corpus."""
import json, zlib, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
MOCK = ROOT / 'public' / 'mock-data'
h = lambda s, n: zlib.crc32(s.encode()) % n


def identifiers():
    ids = {}
    for c in json.load(open(MOCK / 'customers.json')):
        if c.get('lineType') and c.get('phone'):
            ids[c['phone']] = 'mobile'
    for a in json.load(open(MOCK / 'installed-assets.json')):
        sid = a.get('serviceId')
        if sid:
            ids[sid] = 'mobile' if sid.startswith('+974') else 'fixed'
    return ids


def am(i):
    states = ['Provisioned', 'Provisioned', 'Provisioned', 'Pending Sync']
    return {
        'Provisioning State': states[h(i, 4)],
        'Last Provisioning Event': f'2026-11-{1 + h(i + "a", 28):02d} {h(i + "b", 24):02d}:{h(i + "c", 60):02d}',
        'Service Profile Sync': 'In Sync' if h(i, 4) != 3 else 'Out Of Sync',
    }


def intel(i):
    return {
        'Main Balance': f'QAR {h(i + "m", 400) + 5}',
        'Data Balance': f'{h(i + "d", 40000) + 500} MB',
        'Last Recharge': f'2026-12-{1 + h(i + "r", 8):02d}',
        'Rate Plan On IN': 'Active' if h(i + "p", 6) else 'Not Found',
        'Last CDR Received': f'2026-12-09 {h(i + "t", 24):02d}:{h(i + "u", 60):02d}',
    }


def bng(i):
    online = h(i + "s", 5) != 0
    return {
        'Session State': 'Online' if online else 'Offline',
        'IP Address': f'10.{h(i + "x", 200)}.{h(i + "y", 250)}.{1 + h(i + "z", 250)}',
        'Sync Speed (Down / Up)': f'{[100, 300, 500, 1000][h(i + "w", 4)]} / {[20, 50, 100, 200][h(i + "v", 4)]} Mbps',
        'Last Disconnect Reason': 'None' if online else 'Link Down (LOS)',
        'Authentication Result': 'Accept' if online else 'No Recent Request',
    }


def main():
    out, n = [], 1
    for ident, kind in sorted(identifiers().items()):
        for system, fn in (('AM', am), ('IN', intel)) if kind == 'mobile' else (('AM', am), ('BNG', bng)):
            out.append({'id': f'EXT-{n:05d}', 'identifier': ident, 'system': system, 'retrievedFields': fn(ident)})
            n += 1
    json.dump(out, open(MOCK / 'external-system-data.json', 'w'), indent=1, ensure_ascii=False)
    print(f'{len(out)} records for {len({r["identifier"] for r in out})} services')


if __name__ == '__main__':
    main()
