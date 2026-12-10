#!/usr/bin/env python3
"""Re-anchor the seeded trouble tickets' timelines (public/mock-data/trouble-tickets.json) to the current time.

Each ticket gets a creation time a stated number of hours ago (AGE below), the SLA target the app configures for the customer's nationality
(slaTargetHours in src/data/reference/ticketReferenceData.ts: 24h Qatari, 48h otherwise - parsed from there, not retyped), and a due time of
created + target. Everything else on the ticket that carries a time (assignment, notes, activities, escalations, attachments) keeps its order and
is moved with it, compressed only if the ticket is younger than its own history so nothing lies in the future. A Closed ticket closes a stated
number of hours after it was created.

The app's own SLA rule (BR-349) makes the RAG from the clock, and its sweep escalates an open ticket that is past due, so: an open ticket is
within its target (Green) unless it is Escalate, and an Escalate ticket is past due by the hours listed (breached, escalated by the sweep).
Run again to refresh the dates (npm run sync:ticket-timelines); the tickets drift to overdue as real time passes, by design of the SLA clock."""
import json, pathlib, re
from datetime import datetime, timedelta, timezone

ROOT = pathlib.Path(__file__).resolve().parents[2]
TICKETS = ROOT / 'public' / 'mock-data' / 'trouble-tickets.json'
TZ = timezone(timedelta(hours=3))  # the records' own offset (Qatar)

# ticket -> (hours since created, hours from creation to closing for a Closed ticket)
AGE = {
    'TT-40001': (7, None),      # Not Solved, unassigned
    'TT-40002': (84, 12),       # Closed 3 days ago: inside the 7-day reopen window
    'TT-40003': (54, None),     # Escalate, breached 6h ago (48h target)
    'TT-40004': (1080, 22),     # Closed about 44 days ago: outside the reopen window
    'TT-40005': (5, None),      # Assigned
    'TT-40301': (15, None),
    'TT-40302': (2, None),
    'TT-40101': (11, None),
    'TT-40501': (6, None),
    'TT-40502': (26, None),
    'TT-40503': (30, None),
    'TT-40504': (23, None),
    'TT-40505': (21, None),
    'TT-40506': (20, None),     # Pending Approval
    'TT-40507': (12, None),     # Pending Approval
    'TT-40508': (18, None),     # Solved
    'TT-40509': (40, None),     # Solved
    'TT-40510': (52, None),     # Cancelled
    'TT-40511': (30, None),     # Cancelled
    'TT-40512': (27, None),     # Escalate, breached 3h ago (24h target)
    'TT-40513': (50, None),     # Escalate, breached 26h ago
    'TT-40514': (44, None),     # Escalate, breached 20h ago
}
ISO = re.compile(r'^\d{4}-\d\d-\d\dT\d\d:\d\d')
SKIP = {'slaDueAt', 'closedAt'}


def sla_hours_rule():
    src = (ROOT / 'src' / 'data' / 'reference' / 'ticketReferenceData.ts').read_text()
    m = re.search(r"nationality === 'Qatari' \? (\d+) : (\d+)", src)
    assert m, 'slaTargetHours rule not found'
    return int(m.group(1)), int(m.group(2))


def parse(s):
    return datetime.fromisoformat(s)


def fmt(d):
    return d.astimezone(TZ).strftime('%Y-%m-%dT%H:%M:%S+03:00')


def times(o, acc):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in SKIP:
                continue
            if isinstance(v, str) and ISO.match(v):
                acc.append(parse(v))
            else:
                times(v, acc)
    elif isinstance(o, list):
        for v in o:
            times(v, acc)
    return acc


def remap(o, f):
    if isinstance(o, dict):
        return {k: (v if k in SKIP else (fmt(f(parse(v))) if isinstance(v, str) and ISO.match(v) else remap(v, f))) for k, v in o.items()}
    if isinstance(o, list):
        return [remap(v, f) for v in o]
    return o


def main():
    qatari, other = sla_hours_rule()
    customers = {c['customerId']: c for c in json.load(open(ROOT / 'public' / 'mock-data' / 'customers.json'))}
    now = datetime.now(TZ).replace(second=0, microsecond=0)
    tickets = json.load(open(TICKETS))
    out = []
    for t in tickets:
        age, close_after = AGE[t['ticketId']]
        hours = qatari if customers[t['customerId']].get('nationality') == 'Qatari' else other
        old_created = parse(t['createdAt'])
        created = now - timedelta(hours=age)
        limit = timedelta(hours=close_after) if close_after is not None else now - created
        old_span = max([x - old_created for x in times(t, [])] or [timedelta(0)])
        # keep the history's order and spacing; squeeze it only when it would not fit between creation and now (or closing)
        room = limit - timedelta(minutes=5)
        scale = min(1.0, room / old_span) if old_span > timedelta(0) and room > timedelta(0) else 1.0
        n = remap(t, lambda d, oc=old_created, c=created, s=scale: c + (d - oc) * s)
        n['createdAt'] = fmt(created)
        n['slaTargetHours'] = hours
        n['slaDueAt'] = fmt(created + timedelta(hours=hours))
        n['closedAt'] = fmt(created + timedelta(hours=close_after)) if close_after is not None else None
        out.append(n)
    json.dump(out, open(TICKETS, 'w'), indent=2, ensure_ascii=False)
    open(TICKETS, 'a').write('\n')
    print(f'{len(out)} tickets re-anchored to {fmt(now)}')


if __name__ == '__main__':
    main()
