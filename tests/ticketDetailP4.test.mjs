// The P4 ticket-detail models: ITSM incident, escalation schedule, resolution form and survey, SLA strip and team time.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { boot, load, close } from './harness.mjs';

before(boot);
after(close);

const H = 3600000;
const T0 = Date.UTC(2026, 11, 20, 8);
const at = (ms) => new Date(ms);
const R = async () => {
  const fs = await import('node:fs');
  const { mergeTicketDetailRules } = await load('/src/modules/trouble-ticketing-complaints/p4/ticketDetailRules.ts');
  return mergeTicketDetailRules(JSON.parse(fs.readFileSync('public/config/ticket-detail-rules.json', 'utf8')));
};

test('rules file and the built-in defaults agree on every section', async () => {
  const fs = await import('node:fs');
  const file = JSON.parse(fs.readFileSync('public/config/ticket-detail-rules.json', 'utf8'));
  const { mergeTicketDetailRules } = await load('/src/modules/trouble-ticketing-complaints/p4/ticketDetailRules.ts');
  const merged = mergeTicketDetailRules(file);
  const def = await R();
  assert.deepEqual(merged.sla, def.sla);
  assert.deepEqual(merged.escalation.levels, def.escalation.levels);
  assert.deepEqual(merged.survey.excludedSegments, def.survey.excludedSegments);
});

test('ITSM: one open incident at a time, required fields, refresh sequence ends at Resolved, reopen needs a reason', async () => {
  const m = await load('/src/modules/trouble-ticketing-complaints/p4/itsmModel.ts');
  const r = await R();
  const ok = { team: r.itsm.teams[0], priority: r.itsm.priorities[0], comments: 'Radio fault' };
  assert.deepEqual(m.validateIncident(ok, r, []), {});
  assert.ok(m.validateIncident({ ...ok, comments: ' ' }, r, []).comments);
  assert.ok(m.validateIncident({ ...ok, team: 'x' }, r, []).team);
  let inc = m.createIncident('TT-650911', ok, [], 'agent', at(T0));
  assert.equal(inc.status, 'New');
  assert.ok(m.validateIncident(ok, r, [inc]).general);
  inc = m.refreshIncident(inc, r, at(T0 + H)).incident;
  assert.equal(inc.status, 'In Progress');
  assert.ok('error' in m.reopenIncident(inc, 'x', 'a', at(T0)));
  inc = m.refreshIncident(inc, r, at(T0 + 2 * H)).incident;
  assert.equal(inc.status, 'Resolved');
  assert.equal(m.refreshIncident(inc, r, at(T0)).changed, false);
  assert.ok('error' in m.updateIncident(inc, { comment: 'c' }, r, 'a', at(T0)));
  assert.ok('error' in m.reopenIncident(inc, ' ', 'a', at(T0)));
  const re = m.reopenIncident(inc, 'still failing', 'a', at(T0 + 3 * H));
  assert.equal(re.incident.status, 'Reopened');
  assert.equal(m.openIncidentCount([re.incident]), 1);
  assert.equal(m.refreshIncident(re.incident, r, at(T0)).incident.status, 'Resolved');
  assert.equal(m.resolvedIncidentHandoff(r).queue, 'Back Office');
});

test('escalation: level follows the SLA position, a pause excludes its time and resumes from the same stage, a manual escalation stops it', async () => {
  const m = await load('/src/modules/trouble-ticketing-complaints/p4/escalationScheduleModel.ts');
  const r = await R();
  const t = { createdAt: at(T0).toISOString(), slaDueAt: at(T0 + 10 * H).toISOString(), status: 'Assigned' };
  assert.equal(m.escalationState(t, at(T0 + 5 * H), r).reachedLevel, 0);
  assert.equal(m.escalationState(t, at(T0 + 5 * H), r).next.level, 1);
  assert.equal(m.escalationState(t, at(T0 + 10 * H), r).reachedLevel, 1);
  assert.equal(m.escalationState(t, at(T0 + 13 * H), r).reachedLevel, 2);
  assert.equal(m.escalationState(t, at(T0 + 16 * H), r).reachedLevel, 3);
  assert.equal(m.escalationState({ ...t, status: 'Closed' }, at(T0 + 16 * H), r).stopped, 'closed');
  const p = m.newPause({ amount: 4, unit: 'Hours' }, 'agent', at(T0 + 6 * H));
  const paused = { ...t, escalationPauses: [p] };
  assert.equal(m.escalationState(paused, at(T0 + 8 * H), r).paused.remainingMs, 2 * H);
  // 10h of SLA: 6h elapsed before the pause, 4h paused, so at +11h only 7h counts.
  assert.equal(m.escalationState(paused, at(T0 + 11 * H), r).elapsedMs, 7 * H);
  assert.equal(m.escalationState(paused, at(T0 + 11 * H), r).reachedLevel, 0);
  assert.ok(m.validatePause({ amount: 1, unit: 'Hours' }, paused, r, at(T0 + 7 * H)));
  assert.ok(m.validatePause({ amount: 0, unit: 'Hours' }, t, r, at(T0)));
  assert.ok(m.validatePause({ amount: 999, unit: 'Days' }, t, r, at(T0)));
  assert.equal(m.validatePause({ amount: 2, unit: 'Days' }, t, r, at(T0)), undefined);
  const manual = { ...t, escalations: [{ escalatedAt: 'x', escalatedBy: 'agent' }] };
  assert.equal(m.escalationState(manual, at(T0 + 16 * H), r).stopped, 'manual');
  assert.ok(m.validatePause({ amount: 1, unit: 'Hours' }, manual, r, at(T0)));
  const sys = { ...t, escalations: [{ escalatedAt: 'x', escalatedBy: 'System (SLA breach)' }] };
  assert.equal(m.manualEscalation(sys), false);
});

test('resolution: dependent lists clear on parent change, validation per field, WFM comments added once, one survey per resolution, exclusions skip', async () => {
  const m = await load('/src/modules/trouble-ticketing-complaints/p4/resolutionFeedbackModel.ts');
  const r = await R();
  const issues = ['No Data', 'Slow Data'];
  assert.deepEqual(m.issuesFor('Q', issues, r), issues);
  assert.deepEqual(m.issuesFor('Q', issues, { resolution: { ...r.resolution, issueScopeByQueue: { Q: ['Slow Data'] } } }), ['Slow Data']);
  let f = { ...m.EMPTY_RESOLUTION, actualIssue: 'No Data', rootCause: 'x' };
  assert.ok(m.validateResolutionForm(f, r, issues).category);
  f = m.withChange(f, 'category', 'Resolved by Agent', r);
  f = m.withChange(f, 'subcategory', 'Account Updated', r);
  assert.deepEqual(m.validateResolutionForm(f, r, issues), {});
  f = m.withChange(f, 'category', 'No Fault Found', r);
  assert.equal(f.subcategory, '', 'a sub-category not under the new category is cleared');
  assert.ok(m.validateResolutionForm({ ...f, actualIssue: 'Other' }, r, issues).actualIssue);
  assert.equal(m.appendWfmComments('a', ['b', 'a', 'b']), 'a\nb');
  const tk = { ticketId: 'TT-77' };
  const now = at(T0);
  assert.equal(m.surveyFor(tk, 'k', { phone: '555' }, now, r).status, 'Sent');
  assert.equal(m.surveyFor(tk, 'k', { email: 'a@b' }, now, r).status, 'Sent');
  assert.equal(m.surveyFor(tk, 'k', {}, now, r).status, 'Skipped');
  assert.equal(m.surveyFor(tk, 'k', undefined, now, r).status, 'Skipped');
  for (const s of r.survey.excludedSegments) assert.equal(m.surveyFor(tk, 'k', { phone: '1', segment: s.toUpperCase() }, now, r).status, 'Skipped', s);
  assert.equal(m.surveyFor(tk, 'k', { phone: '1', segment: 'Consumer' }, now, r).status, 'Sent');
  const s1 = m.surveyFor(tk, 'k', { phone: '1' }, now, r);
  assert.equal(m.surveyFor({ ...tk, survey: s1 }, 'k', { phone: '1' }, at(T0 + H), r), s1, 'no second survey for one resolution');
  assert.notEqual(m.surveyFor({ ...tk, survey: s1 }, 'k2', { phone: '1' }, at(T0 + H), r), s1);
  assert.ok('error' in m.recordSurveyResponse({ ...s1, status: 'Skipped' }, 5, now));
  assert.ok('error' in m.recordSurveyResponse(s1, 11, now));
  const done = m.recordSurveyResponse(s1, 9, now);
  assert.equal(done.status, 'Response Received');
  assert.ok('error' in m.recordSurveyResponse(done, 9, now));
});

test('SLA strip RAG at the configured thresholds, cycles kept across reopens, team time from Queue audit entries', async () => {
  const m = await load('/src/modules/trouble-ticketing-complaints/p4/slaTeamTimeModel.ts');
  const r = await R();
  const t = { createdAt: at(T0).toISOString(), slaDueAt: at(T0 + 100 * H).toISOString(), slaTargetHours: 100, status: 'Assigned', queue: 'A', closedAt: null };
  const rag = (h) => m.slaStrip(t, at(T0 + h * H), r).rag;
  assert.deepEqual([rag(10), rag(75), rag(90), rag(101)], ['Green', 'Amber', 'Red', 'Breached']);
  assert.equal(m.slaStrip(t, at(T0 + 110 * H), r).overdueMs, 10 * H);
  assert.equal(m.slaStrip({ ...t, status: 'Closed', closedAt: at(T0 + 120 * H).toISOString() }, at(T0 + 200 * H), r).rag, 'Not applicable');
  const audit = [
    { fieldModified: 'Status', newValue: 'Solved', timestamp: at(T0 + 10 * H).toISOString() },
    { fieldModified: 'Status', newValue: 'Not Solved (Reopened)', timestamp: at(T0 + 20 * H).toISOString() },
    { fieldModified: 'Status', newValue: 'Solved', timestamp: at(T0 + 30 * H).toISOString() },
  ];
  const cycles = m.slaCycles(t, audit);
  assert.equal(cycles.length, 2);
  assert.equal(cycles[0].to, at(T0 + 10 * H).toISOString());
  assert.equal(cycles[1].start, 'Reopened');
  assert.equal(m.slaCycles(t, []).length, 1);
  const q = [{ fieldModified: 'Queue', previousValue: 'A', newValue: 'B', timestamp: at(T0 + 4 * H).toISOString() }, { fieldModified: 'Queue', previousValue: 'B', newValue: 'A', timestamp: at(T0 + 6 * H).toISOString() }];
  const segs = m.teamSegments(t, q, at(T0 + 10 * H));
  assert.equal(segs.length, 3);
  assert.equal(m.totalTeamTime(segs), 10 * H, 'segments add up to the ticket age');
  assert.deepEqual(m.timeByTeam(segs).find((x) => x.team === 'A').durationMs, 8 * H);
  assert.equal(m.teamSegments(t, [], at(T0 + 3 * H))[0].team, 'A');
});

test('the SLA panel beside the ticket title: time left while running, how late once breached, and no bar when the SLA no longer applies', async () => {
  const { TicketSlaPanel } = await load('/src/modules/trouble-ticketing-complaints/screens/TicketSlaPanel.tsx');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const H = 3600000;
  const base = { durationHours: 24, dueAt: '2026-12-25T13:15:00Z', paused: false };
  const html = (sla) => renderToStaticMarkup(createElement(TicketSlaPanel, { sla: { ...base, ...sla } }));
  const running = html({ rag: 'Green', breached: false, elapsedMs: 6 * H, remainingMs: 18 * H, percent: 25 });
  assert.match(running, /18h 0m remaining/);
  assert.match(running, /6h 0m of 24h elapsed/);
  assert.match(running, /aria-valuenow="25"/);
  const late = html({ rag: 'Breached', breached: true, elapsedMs: 26 * H, remainingMs: -2 * H, overdueMs: 2 * H, percent: 108 });
  assert.match(late, /2h 0m overdue/);
  assert.match(late, /aria-valuenow="100"/);
  const done = html({ rag: 'Not applicable', breached: false, elapsedMs: 5 * H, remainingMs: 19 * H, percent: 20 });
  assert.match(done, /Not Applicable/);
  assert.doesNotMatch(done, /progressbar|remaining|elapsed/, 'no end recorded: no time taken');
  assert.match(html({ rag: 'Not applicable', breached: false, durationHours: undefined, dueAt: undefined }), /No SLA target/);
});
