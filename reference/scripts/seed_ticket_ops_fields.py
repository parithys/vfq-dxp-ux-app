#!/usr/bin/env python3
"""Seed four operational fields on every trouble ticket (public/mock-data/trouble-tickets.json) for the Tickets dashboard table:

  tnps            the customer's TNPS survey score 0-10, or null when not received
  pendingWith     who the ticket waits on (FST Onshore, FST Offshore, GNOC, TSSI, OSN, Callback, Customer, Field); '' for a closed ticket
  fieldVendor     the field vendor, only where the ticket waits on Field or OSN; null otherwise
  activationDays  days since the customer's line was activated (customers.json carries no activation date)

Prototype data only: the corpus defines none of these. Deterministic (a hash of the ticket id) and idempotent; run it AFTER seed_line_tickets.py, which rewrites the line tickets."""
import json, pathlib, zlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
PATH = ROOT / 'public' / 'mock-data' / 'trouble-tickets.json'
h = lambda s, n: zlib.crc32(s.encode()) % n
PENDING = ['FST Onshore', 'FST Offshore', 'GNOC', 'TSSI', 'OSN', 'Callback', 'Customer', 'Field']
VENDORS = ['Bin Omran', 'SIRTI']
CLOSED = {'Solved', 'Completed', 'Closed', 'Cancelled'}


def main():
    t = json.load(open(PATH))
    for x in t:
        k = x['ticketId']
        x['tnps'] = None if h(k + 'n', 4) == 0 else h(k + 's', 11)
        x['pendingWith'] = '' if x['status'] in CLOSED else PENDING[h(k + 'p', len(PENDING))]
        x['fieldVendor'] = VENDORS[h(k + 'v', 2)] if x['pendingWith'] in ('Field', 'OSN') else None
        x['activationDays'] = 1 + h(k + 'a', 120)
    json.dump(t, open(PATH, 'w'), indent=2, ensure_ascii=False)
    open(PATH, 'a').write('\n')
    print(len(t), 'tickets seeded;', sum(1 for x in t if x['tnps'] is None), 'without a TNPS;', sum(1 for x in t if x['fieldVendor']), 'with a field vendor')


if __name__ == '__main__':
    main()
