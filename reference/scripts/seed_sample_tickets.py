#!/usr/bin/env python3
"""Replace public/mock-data/trouble-tickets.json with the nine operations-sample tickets shown on the Tickets dashboard.

The sample (ticket number, customer, complaint reason, segment, status, SLA remaining, age, last action, reopen count, TNPS, pending with, field vendor,
activation) is the table the product owner supplied. Statuses are mapped to the app's own status list (the sample's wording is kept in the last action):

  IN PROGRESS, RE-ASSIGNED - NETWORK / FIELD, RECEIVED BY HANDOVER -> Assigned      SUBMITTED, CALLBACK -> Not Solved (unassigned)

The customers are CUST-1003 (existing) and CUST-3501..3508 (seeded by build_customer_inventory.py - run `npm run sync:customers` first). Each ticket's number is
the customer's own line (customers.json phone), so Customer 360 finds it. Age and SLA are relative to the moment this script runs: createdAt = now - age and
slaDueAt = now + SLA remaining, so the table reads like the sample when freshly seeded (re-run to refresh). Idempotent.

This REPLACES every ticket (the nine, plus the protected-segment demo ticket TT-40101 that the access-restriction rules need). seed_line_tickets.py / seed_ticket_ops_fields.py / rebase_ticket_timelines.py belong to the previous 350-ticket set: do not run them after.
Then run `node reference/scripts/seed_2026_ticket_volume.mjs`, which adds the year of 2026 tickets back (this script drops them),
and `node reference/scripts/seed_ticket_work_records.mjs`, which adds the work done on the tickets (activities, notes, audit records, integration calls).
"""
import json, pathlib, re, zlib
from datetime import datetime, timedelta, timezone

ROOT = pathlib.Path(__file__).resolve().parents[2]
MOCK = ROOT / 'public' / 'mock-data'
QA = timezone(timedelta(hours=3))
FIXED_AREA = 'EBU-5G Modificaton\nEBU-Fixed Modification\nCBU-5G Modificaton\nCBU-Fixed Modification'
# The target hours a ticket's SLA runs for, read from the app (src/data/reference/ticketReferenceData.ts), not restated: Qatari customers get the first, everyone else the second.
_REF = (ROOT / 'src' / 'data' / 'reference' / 'ticketReferenceData.ts').read_text()
_m = re.search(r"slaTargetHours\(nationality[^)]*\)[^{]*\{\s*return nationality === 'Qatari' \? (\d+) : (\d+)", _REF)
TARGET_QATARI, TARGET_OTHER = int(_m.group(1)), int(_m.group(2))
# A customer whose service is fixed (a GigaHome subscription) rather than a mobile line: the ticket is on that service.
FIXED_SERVICE = {'CUST-1003': 'GHO-15002'}
ME, OTHER = 'Current Agent', 'Omar Al-Mansoori'

# (ticket, customer, reason, subArea, status, assignee, createdBy, remaining h:m, age h:m, last action text, last action HH:MM or None, reopen, tnps, pendingWith, vendor, activation days)
ROWS = [
    ('1-SR-4471902', 'CUST-3501', 'Internet Not Working', 'Internet Not Working', 'Assigned', ME, 'USR-1101', (5, 22), (1, 38), 'Line test run', '14:52', 0, 4, 'FST Onshore', None, 4),
    ('1-SR-4471888', 'CUST-1003', 'Slow Internet', 'Slow Internet', 'Not Solved', None, 'AGENT-VINODHINIR', (0, 8), (1, 52), 'Assigned', '13:10', 0, None, 'FST Offshore', None, 28),
    ('1-SR-4471875', 'CUST-3502', 'Internet Fluctuation', 'Internet Fluctuation', 'Assigned', OTHER, 'USR-1101', (12, 40), (6, 5), 'OWOI ref NW-88214', None, 2, 2, 'GNOC', None, 90),
    ('1-SR-4471861', 'CUST-3503', 'IPTV Issue', 'TBC', 'Not Solved', None, 'AGENT-VINODHINIR', (3, 5), (2, 10), 'Customer asked 18:00', None, 1, 8, 'Callback', None, 7),
    ('1-SR-4471840', 'CUST-3504', 'Landline Issue', 'Voice Calling Issue', 'Assigned', ME, 'AGENT-VINODHINIR', (9, 11), (3, 44), 'ONT power confirmed', None, 0, 9, 'TSSI', None, 43),
    ('1-SR-4471822', 'CUST-3505', 'Customer Request', 'TBC', 'Assigned', ME, 'USR-1101', (0, 26), (0, 46), 'Called · no answer', None, 1, 6, 'Customer', None, 3),
    ('1-SR-4471803', 'CUST-3506', 'Proactive Activity', 'TBC', 'Assigned', OTHER, 'AGENT-VINODHINIR', (29, 40), (18, 20), 'Visit booked 21 Sep', None, 0, 7, 'Field', 'Bin Omran', 65),
    ('1-SR-4471790', 'CUST-3507', 'Internet Not Working', 'Internet Not Working', 'Assigned', OTHER, 'AGENT-VINODHINIR', (16, 48), (7, 12), 'Note from A. Varghese', None, 1, 10, 'OSN', 'SIRTI', 9),
    ('1-SR-4471771', 'CUST-3508', 'Slow Internet', 'Slow Internet', 'Assigned', ME, 'AGENT-VINODHINIR', (12, 55), (11, 5), 'Awaiting CPE swap', None, 0, 5, 'FST Offshore', None, 15),
]


# More tickets in the same shape, so the table has 30+ records: one per customer that holds a mobile line (the nine sample customers excluded), numbered down from the sample.
# Everything is chosen by a hash of the ticket number, so a re-run gives the same table (Age and SLA are relative to the run, as for the sample).
h = lambda k, n: zlib.crc32(k.encode()) % n
EXTRA = 25
REASONS = [('Internet Not Working', 'Internet Not Working'), ('Slow Internet', 'Slow Internet'), ('Internet Fluctuation', 'Internet Fluctuation'), ('IPTV Issue', 'TBC'),
           ('Landline Issue', 'Voice Calling Issue'), ('Customer Request', 'TBC'), ('Proactive Activity', 'TBC')]
ACTIONS = ['Line test run', 'Assigned', 'Customer asked 18:00', 'ONT power confirmed', 'Called \u00b7 no answer', 'Awaiting CPE swap', 'Note from A. Varghese', 'OWOI ref NW-', 'Visit booked 21 Sep', 'Router reset requested']
PENDING = ['FST Onshore', 'FST Offshore', 'GNOC', 'TSSI', 'OSN', 'Callback', 'Customer', 'Field']
VENDORS = ['Bin Omran', 'SIRTI']


# Callbacks scheduled on some tickets, in minutes from the time of the run (negative: due already): what the dashboard's Callback and In Progress cards count.
CALLBACKS = {}


def featured_rows(customers, used):
    """Tickets the signed-in agent (USR-1101) raised today, one or more for every stage and measure of the At a Glance panel, so none of its figures is empty."""
    pool = sorted(c for c, v in customers.items() if c not in used and v.get('lineType') and v.get('phone') and v.get('segment') in ('Consumer', 'Consumer (HRN)', 'Enterprise (EBU)'))
    by = 'USR-1101'
    spec = [
        # status, who, remaining (h, m), age (h, m), last action, reopen, pending, vendor, callback minutes
        ('Not Solved', None, (-2, 0), (6, 10), 'Awaiting assignment', 0, 'FST Offshore', None, None),
        ('Not Solved', None, (5, 0), (1, 5), 'Submitted from the counter', 0, 'FST Onshore', None, None),
        ('Assigned', ME, (7, 30), (2, 15), 'Line test run', 0, 'FST Onshore', None, -20),
        ('Assigned', ME, (8, 0), (3, 40), 'Customer asked 18:00', 1, 'FST Onshore', None, None),
        ('Assigned', ME, (4, 0), (2, 5), 'Customer asked 18:00', 0, 'Callback', None, 90),
        ('Assigned', OTHER, (6, 0), (1, 30), 'Called \u00b7 no answer', 0, 'Callback', None, 150),
        ('Assigned', ME, (9, 0), (4, 20), 'OWOI ref NW-90417', 0, 'GNOC', None, None),
        ('Assigned', ME, (10, 0), (3, 10), 'Router reset requested', 0, 'TSSI', None, None),
        ('Assigned', OTHER, (11, 0), (5, 0), 'Visit booked 21 Sep', 1, 'Field', 'Bin Omran', None),
        ('Assigned', ME, (12, 0), (2, 50), 'Awaiting CPE swap', 0, 'Field', 'SIRTI', None),
        ('Assigned', OTHER, (14, 0), (6, 30), 'Note from A. Varghese', 0, 'OSN', 'SIRTI', None),
        ('Assigned', ME, (13, 0), (1, 45), 'Note from A. Varghese', 2, 'OSN', 'Bin Omran', None),
        ('Closed', ME, (0, 0), (9, 0), 'Resolved on the call', 0, '', None, None),
        ('Closed', OTHER, (0, 0), (8, 0), 'Closed after the field visit', 0, '', 'SIRTI', None),
    ]
    rows = []
    for i, (status, who, rem, age, text, reopen, pending, vendor, cb) in enumerate(spec):
        tid = f'1-SR-{4471500 - 7 * i}'
        cid = pool[i % len(pool)]
        CALLBACKS[tid] = cb
        rows.append((tid, cid, REASONS[i % len(REASONS)][0], REASONS[i % len(REASONS)][1], status, who, by, rem, age, text, None, reopen, 3 + (i * 3) % 8, pending, vendor, 2 + i * 9))
    return rows


def extra_rows(customers):
    sample = {r[1] for r in ROWS}
    pool = sorted(c for c, v in customers.items() if c not in sample and v.get('lineType') and v.get('phone') and v.get('segment') in ('Consumer', 'Consumer (HRN)', 'Enterprise (EBU)'))
    rows = []
    for i in range(EXTRA):
        tid = f'1-SR-{4471759 - 11 * i}'
        k = lambda salt: h(tid + salt, 10 ** 6)
        reason, sub = REASONS[k('r') % len(REASONS)]
        cid = pool[(k('c') + i * 7) % len(pool)]
        pool.remove(cid)
        pending = PENDING[k('p') % len(PENDING)]
        kind = 'Closed' if i % 12 == 11 else 'Escalate' if i % 8 == 3 else 'Not Solved' if i % 5 == 0 else 'Assigned'
        who = None if kind == 'Not Solved' else (ME, OTHER)[k('w') % 2]
        age = (1 + k('a') % 40, k('b') % 60)
        rem = (0, 5 + k('m') % 50) if k('t') % 5 == 0 else (k('m') % 30, k('n') % 60)
        text = ACTIONS[k('x') % len(ACTIONS)]
        text = text + str(10000 + k('y') % 90000) if text.endswith('NW-') else text
        rows.append((tid, cid, reason, sub, kind, who, ('USR-1101', 'AGENT-VINODHINIR')[k('u') % 2], rem, age, text, None, k('o') % 3 if k('o') % 4 == 0 else 0,
                     None if k('s') % 4 == 0 else k('q') % 11, '' if kind == 'Closed' else pending, VENDORS[k('v') % 2] if pending in ('Field', 'OSN') and kind != 'Closed' else None, 1 + k('d') % 120))
    return rows


def iso(d):
    return d.astimezone(QA).strftime('%Y-%m-%dT%H:%M:00+03:00')


def main():
    now = datetime.now(QA).replace(second=0, microsecond=0)
    customers = {c['customerId']: c for c in json.load(open(MOCK / 'customers.json'))}
    phone = {k: c['phone'] for k, c in customers.items()}
    rows = ROWS + extra_rows(customers)
    rows += featured_rows(customers, {r[1] for r in rows})
    out = []
    for n, (tid, cid, reason, sub, status, who, by, rem, age, last, at, reopen, tnps, pending, vendor, act) in enumerate(rows):
        created = now - timedelta(hours=age[0], minutes=age[1])
        due = now + timedelta(hours=rem[0], minutes=rem[1])
        if status == 'Escalate':  # escalated because its SLA was breached
            due = now - timedelta(hours=1 + n % 5, minutes=n % 50)
        if at:  # the sample states the time of day of the last action: the latest such time that is not in the future
            h, m = map(int, at.split(':'))
            when = now.replace(hour=h, minute=m)
            when = when - timedelta(days=1) if when > now else when
        else:
            when = created + (now - created) / 2
        when = max(when, created + timedelta(minutes=1))
        acts = [{'type': 'Auto', 'description': 'Ticket created.', 'createdAt': iso(created), 'createdBy': 'System', 'open': False},
                {'type': 'Auto', 'description': last, 'createdAt': iso(when), 'createdBy': who or 'System', 'open': False}]
        if CALLBACKS.get(tid) is not None:
            acts.append({'type': 'Manual', 'description': 'Callback to the customer', 'createdAt': iso(created + timedelta(minutes=2)), 'createdBy': who or 'System', 'open': True,
                         'callback': {'at': iso(now + timedelta(minutes=CALLBACKS[tid])), 'status': 'Scheduled'}})
        out.append({
            'ticketId': tid, 'customerId': cid, 'msisdns': [FIXED_SERVICE.get(cid, phone[cid])], 'status': status,
            'category': 'Fixed/5G Complaints', 'area': FIXED_AREA, 'ticketType': 'Complaint', 'source': 'Customer', 'ttCategory': 'Fixed_QA',
            'subArea': sub, 'severity': None, 'queryCategory': 'Network Related', 'hashtags': [], 'actualIssue': reason,
            'queue': 'FL Agents', 'priority': '3-Medium', 'createdAt': iso(created), 'createdBy': by,
            'assignedTo': who, 'assignedAt': iso(created + timedelta(minutes=5)) if who else None,
            # The target follows the customer's nationality; the due time follows the sample's remaining time (the clock pauses while a ticket waits on the customer or a callback).
            'slaTargetHours': TARGET_QATARI if customers[cid].get('nationality') == 'Qatari' else TARGET_OTHER, 'slaDueAt': iso(due),
            'resolutionCode': 'Resolved - Network Fix' if status == 'Closed' else None, 'l3Reference': None, 'escalations': [{'reason': 'SLA Breach Imminent', 'escalatedAt': iso(due), 'escalatedBy': 'System (SLA auto-escalation)'}] if status == 'Escalate' else [], 'activities': acts, 'attachments': [], 'reopenCount': reopen,
            'closedAt': iso(when) if status == 'Closed' else None, 'cancelReason': None, 'excludedFromReporting': False, 'publicNotes': [],
            '_note': 'Operations sample (Tickets dashboard table)',
            'tnps': tnps, 'pendingWith': pending, 'fieldVendor': vendor, 'activationDays': act,
        })
    # Kept from the previous data: the protected-segment demo ticket (a Safwa / Safwa+ / Royal customer's), the one record the access-restriction rules and tests have to hide.
    created = now - timedelta(hours=4)
    out.append({
        'ticketId': 'TT-40101', 'customerId': 'CUST-3102', 'status': 'Not Solved', 'category': 'Mobile Complaints', 'area': 'Data', 'hashtags': ['#SlowData', '#Postpaid'],
        'actualIssue': 'Slow Data Performance', 'queue': 'FL Agents', 'priority': '3-Medium', 'createdAt': iso(created), 'createdBy': 'AGENT-VINODHINIR',
        'assignedTo': None, 'assignedAt': None, 'slaTargetHours': TARGET_QATARI, 'slaDueAt': iso(created + timedelta(hours=TARGET_QATARI)), 'resolutionCode': None, 'l3Reference': None,
        'escalations': [], 'activities': [{'type': 'Auto', 'description': 'Ticket created.', 'createdAt': iso(created), 'createdBy': 'System', 'open': False}],
        'attachments': [], 'reopenCount': 0, 'closedAt': None, 'cancelReason': None, 'excludedFromReporting': False,
        'publicNotes': [{'author': ME, 'text': 'Slow data on the postpaid line. Customer asked for a call back once the network team has checked.', 'createdAt': iso(created + timedelta(minutes=20))}],
        '_note': 'Demo seed (2026-10-22) - belongs to a protected-segment customer (Safwa / Safwa+ / Royal): shown only to a role holding that segment\'s grant; every other role sees these lists without it.',
        'tnps': None, 'pendingWith': 'TSSI', 'fieldVendor': None, 'activationDays': 34,
    })
    json.dump(out, open(MOCK / 'trouble-tickets.json', 'w'), indent=2, ensure_ascii=False)
    open(MOCK / 'trouble-tickets.json', 'a').write('\n')
    print(len(out), 'tickets written (sample + generated + 1 protected-segment demo)')


if __name__ == '__main__':
    main()
