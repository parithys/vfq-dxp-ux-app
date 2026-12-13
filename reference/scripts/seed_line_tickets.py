#!/usr/bin/env python3
"""Seed trouble tickets so every service (MSISDN / fixed service id) the Query flow's Preview can show has Recent Tickets.

The Preview lists a line's own tickets from the last three months (a ticket belongs to the services it names - `msisdns` - else the customer's number). Before this,
only the customers' own numbers had any. This adds one or two tickets, named to the line, for every service that has none: Mobile Complaints issues for a mobile line,
Fixed/5G Complaints issues for a fixed service, taken from the categorization workbook's own issue list (public/config/query-issues.json).

Deterministic (hash of the identifier) and idempotent: tickets this script wrote are TT-6xxxx, tagged in `_note`, and are replaced on a re-run. Mix: most are Closed or
Solved from earlier in the last three months; a few are open and recent (inside their SLA, so the live SLA sweep does not escalate them). Prototype data only."""
import json, pathlib, re, zlib
from datetime import datetime, timedelta, timezone

ROOT = pathlib.Path(__file__).resolve().parents[2]
MOCK = ROOT / 'public' / 'mock-data'
TAG = 'Line ticket seed (Query flow Recent Tickets)'
TODAY = datetime(2026, 12, 11, 9, 0, tzinfo=timezone(timedelta(hours=3)))
h = lambda s, n: zlib.crc32(s.encode()) % n
iso = lambda d: d.isoformat(timespec='seconds')
load = lambda n: json.load(open(MOCK / f'{n}.json'))


def sla_hours():
    """The SLA target by the customer's nationality, read from the app's own rule (data/reference/ticketReferenceData.ts), not restated here."""
    src = open(ROOT / 'src' / 'data' / 'reference' / 'ticketReferenceData.ts').read()
    q, o = map(int, re.search(r"nationality === 'Qatari' \? (\d+) : (\d+)", src).groups())
    nat = {c['customerId']: c.get('nationality') for c in load('customers')}
    return lambda cid: q if nat.get(cid) == 'Qatari' else o


def owners():
    """service identifier -> customerId, by the same linkage the app uses (accounts.json is the owner of record)."""
    acc = {a['accountId']: a['customerId'] for a in load('accounts')}
    out = {}
    for c in load('customers'):
        if c.get('lineType') and c.get('phone'):
            out[c['phone']] = c['customerId']
    for a in load('installed-assets'):
        sid = a.get('serviceId') or a.get('installedAssetId')
        # Only a service the customer holds now: the statuses Customer 360 lists (customerServicesEngine.LIVE_SERVICE_STATUSES).
        if sid and a.get('accountId') in acc and a.get('status') in ('Active', 'Suspended'):
            out.setdefault(sid, acc[a['accountId']])
    for s in load('gigahome-osntv-subscriptions'):
        out.setdefault(s['id'], s['customerId'])
    for b in load('iptv-stb-bundles'):
        if b.get('accountId') in acc and not b.get('removedByCustomer'):
            out.setdefault(b['iptvBundleId'], acc[b['accountId']])
    return out


def issues(kind):
    st = 'Mobile Complaints' if kind == 'mobile' else 'Fixed/5G Complaints'
    return [i for i in json.load(open(ROOT / 'public' / 'config' / 'query-issues.json'))['issues']
            if i.get('serviceType') == st]


def ticket(n, ident, kind, customer, issue, k, hours):
    key = f'{ident}#{k}'
    status = ['Closed', 'Closed', 'Solved', 'Closed', 'Not Solved', 'Assigned'][h(key + 's', 6)]
    open_ = status in ('Not Solved', 'Assigned')
    # Open: created in the last 20h (inside the 24h SLA). Others: spread over the last ~80 days, never in the last 3 days.
    created = TODAY - (timedelta(hours=1 + h(key + 'c', 19)) if open_ else timedelta(days=3 + h(key + 'd', 78), hours=h(key + 'h', 12), minutes=h(key + 'm', 60)))
    t = {
        'ticketId': f'TT-{60000 + n}', 'customerId': customer, 'msisdns': [ident], 'status': status,
        'category': issue['serviceType'], 'area': issue.get('area') if issue.get('area') not in (None, 'N/A', '#N/A') else issue.get('summary', 'General'),
        'ticketType': 'Complaint' if 'Complaint' in issue['serviceType'] else 'Request', 'source': issue.get('source') or 'Customer',
        'ttCategory': issue.get('ticketCategory'), 'subArea': issue.get('subArea') if issue.get('subArea') not in (None, 'N/A', '#N/A') else None,
        'severity': issue.get('severity') if issue.get('severity') not in (None, 'N/A', '#N/A') else None, 'queryCategory': issue.get('category'),
        'hashtags': [], 'actualIssue': issue['ticketActualIssue'] if issue.get('ticketActualIssue') not in (None, 'N/A', '#N/A') else issue['name'],
        'queue': 'FL Agents' if kind == 'fixed' else 'Complaints Team',
        'priority': ['2-High', '3-Medium', '3-Medium', '4-Low'][h(key + 'p', 4)],
        'createdAt': iso(created), 'createdBy': 'AGENT-VINODHINIR',
        'assignedTo': None if open_ and status == 'Not Solved' else 'Omar Al-Mansoori', 'assignedAt': None if open_ and status == 'Not Solved' else iso(created + timedelta(minutes=2 + h(key + 'a', 20))),
        'slaTargetHours': hours,
        'slaDueAt': iso(created + timedelta(hours=hours)),
        'resolutionCode': None if open_ else 'Resolved - Network Fix', 'l3Reference': None, 'escalations': [],
        'activities': [{'type': 'Auto', 'description': 'Ticket created.', 'createdAt': iso(created), 'createdBy': 'System', 'open': False}],
        'attachments': [], 'reopenCount': 0, 'closedAt': iso(created + timedelta(hours=6 + h(key + 'x', 30))) if status == 'Closed' else None,
        'cancelReason': None, 'excludedFromReporting': False, 'publicNotes': [], '_note': TAG,
    }
    if t['assignedAt']:
        t['activities'].append({'type': 'Auto', 'description': f"Ticket assigned to {t['assignedTo']}.", 'createdAt': t['assignedAt'], 'createdBy': 'System', 'open': False})
    return t


def main():
    path = MOCK / 'trouble-tickets.json'
    kept = [t for t in json.load(open(path)) if t.get('_note') != TAG]
    # A service already named (or whose customer number is named by a ticket with no MSISDN) keeps its own tickets and gets none more.
    phones = {c['customerId']: c.get('phone') for c in load('customers')}
    covered = {m for t in kept for m in (t.get('msisdns') or [])} | {phones.get(t['customerId']) for t in kept if not t.get('msisdns')}
    details = {r['identifier']: r['kind'] for r in load('ticket-line-details')}
    owner = owners()
    pools = {k: issues(k) for k in ('mobile', 'fixed')}
    hours_of = sla_hours()
    new, n = [], 1
    for ident, kind in sorted(details.items()):
        if ident in covered or ident not in owner:
            continue
        for k in range(1 + (h(ident + 'n', 3) == 0)):
            issue = pools[kind][h(f'{ident}#{k}i', len(pools[kind]))]
            new.append(ticket(n, ident, kind, owner[ident], issue, k, hours_of(owner[ident])))
            n += 1
    json.dump(kept + new, open(path, 'w'), indent=2, ensure_ascii=False)
    open(path, 'a').write('\n')
    print(len(kept), 'existing +', len(new), 'seeded tickets for', len({t['msisdns'][0] for t in new}), 'services')


if __name__ == '__main__':
    main()
