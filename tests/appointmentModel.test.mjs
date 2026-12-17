// Technician (WFM) appointments on a ticket (BRSD TT-001-WFM-01): booking, rescheduling and what WFM sends back, checked against small cases written from the rules.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

let m;
before(async () => {
  await boot();
  m = await load('/src/modules/trouble-ticketing-complaints/appointmentModel.ts');
});
after(close);

const cfg = JSON.parse(fs.readFileSync('public/config/wfm-appointment.json', 'utf8'));
const NOW = Date.parse('2026-12-16T08:00:00Z');
const AT = '2026-12-18T10:00:00.000Z';
const ticket = (o = {}) => ({ ticketId: 'TT-1', status: 'Assigned', category: 'Fixed/5G Complaints', queue: 'Complaints Team', assignedTo: 'Current Agent', activities: [], ...o });
const VISIT = { at: AT, slot: '10:00-12:00', contactNumber: '+97455513111' };
const booked = (t = ticket(), over = {}) => ({ ...t, ...m.bookAppointment(t, { ...VISIT, by: 'Current Agent', source: 'Agent' }, NOW).patch, ...over });

test('an appointment may be booked on a configured service type, in a configured status, with none active', () => {
  assert.equal(m.canBookAppointment(ticket(), cfg), true);
  assert.equal(m.canBookAppointment(ticket({ category: 'Mobile Complaints' }), cfg), false, 'a mobile ticket takes no technician visit');
  for (const status of ['Closed', 'Cancelled', 'Solved', 'Completed', 'Pending Approval']) assert.equal(m.canBookAppointment(ticket({ status }), cfg), false, status);
  assert.equal(m.canBookAppointment(booked(), cfg), false, 'one active appointment at a time');
  assert.equal(m.canBookAppointment(booked(ticket(), { appointment: { ...booked().appointment, status: 'Completed' } }), cfg), true, 'a finished visit does not block the next');
});

test('the visit needs a valid future date and time', () => {
  assert.equal(m.appointmentAt('', '10:00'), '');
  assert.equal(m.appointmentAt('2026-12-18', '25:00'), '');
  assert.ok(m.appointmentAt('2026-12-18', '10:00').startsWith('2026-12-18') || m.appointmentAt('2026-12-18', '10:00').startsWith('2026-12-17'));
  assert.equal(m.appointmentProblem('', NOW), 'Choose a date and a time.');
  assert.equal(m.appointmentProblem('2026-12-16T07:00:00Z', NOW), 'Choose a date and time in the future.');
  assert.equal(m.appointmentProblem(AT, NOW), undefined);
});

test('booking stores the appointment and creates its activity and audit entry, by the agent or by the system', () => {
  const a = m.bookAppointment(ticket(), { ...VISIT, notes: ' Home from 10:00 ', by: 'Current Agent', source: 'Agent' }, NOW);
  assert.equal(a.patch.appointment.status, 'Booked');
  assert.equal(a.patch.appointment.slot, '10:00-12:00');
  assert.equal(a.patch.appointment.contactNumber, '+97455513111');
  assert.equal(a.patch.appointment.notes, 'Home from 10:00');
  assert.match(a.patch.activities[0].description, /18\/12\/2026, 10:00 - 12:00/);
  assert.equal(a.patch.appointment.source, 'Agent');
  assert.match(a.patch.appointment.appointmentId, /^WFM-APT-\d{7}$/);
  assert.equal(a.patch.activities.length, 1);
  assert.match(a.patch.activities[0].description, /booked by the agent/);
  assert.equal(a.audit[0].field, 'Appointment');
  const s = m.bookAppointment(ticket(), { ...VISIT, by: 'System', source: 'System', trigger: 'ONT level alarm from AMS' }, NOW);
  assert.equal(s.patch.appointment.source, 'System');
  assert.match(s.patch.activities[0].description, /created automatically \(ONT level alarm from AMS\)/);
  assert.equal(s.patch.activities[0].createdBy, 'System');
});

test('rescheduling keeps the reason and comment, the old time, and logs an activity; it needs a reason and an active appointment', () => {
  const t = booked();
  const later = '2026-12-19T09:00:00.000Z';
  const r = m.rescheduleAppointment(t, { at: later, slot: '14:00-16:00', contactNumber: '+97455513112', by: 'Current Agent', reason: 'Customer not available', notes: ' Away until Friday ' }, NOW + 60000);
  assert.equal(r.patch.appointment.status, 'Rescheduled');
  assert.equal(r.patch.appointment.at, later);
  assert.equal(r.patch.appointment.slot, '14:00-16:00');
  assert.equal(r.patch.appointment.contactNumber, '+97455513112');
  assert.equal(r.patch.appointment.notes, 'Away until Friday');
  assert.deepEqual(r.patch.appointment.history.map((h) => [h.from, h.to, h.reason, h.comment]), [['18/12/2026, 10:00 - 12:00', '19/12/2026, 14:00 - 16:00', 'Customer not available', 'Away until Friday']]);
  assert.equal(r.patch.activities.length, 2);
  assert.equal(r.audit[0].previous.startsWith(t.appointment.appointmentId), true);
  assert.equal(m.rescheduleAppointment(t, { ...VISIT, at: later, by: 'x', reason: '' }, NOW), undefined, 'no reason, no reschedule');
  assert.equal(m.rescheduleAppointment(ticket(), { ...VISIT, at: later, by: 'x', reason: 'Other' }, NOW), undefined, 'nothing to move');
  assert.equal(m.rescheduleAppointment(booked(ticket(), { appointment: { ...t.appointment, status: 'Completed' } }), { ...VISIT, at: later, by: 'x', reason: 'Other' }, NOW), undefined, 'a finished visit is not moved');
});

test('WFM resolving the visit resolves the ticket, unless an ITSM ticket is still open on it', () => {
  const outcome = { kind: 'resolved', customerIssue: 'No internet', resolutionDescription: 'Replaced the ONT.', supervisorComment: 'Done' };
  const r = m.wfmUpdate(booked(), outcome, cfg, NOW);
  assert.equal(r.patch.status, 'Solved');
  assert.equal(r.patch.resolutionCode, cfg.resolutionCode);
  assert.equal(r.patch.appointment.status, 'Completed');
  assert.equal(r.patch.appointment.wfm.activityStatus, 'Completed');
  assert.equal(r.patch.appointment.wfm.resolutionDescription, 'Replaced the ONT.');
  assert.deepEqual(r.audit.map((a) => a.field), ['Appointment', 'Status']);
  const open = m.wfmUpdate(booked(ticket({ l3Reference: 'ITSM-77' })), outcome, cfg, NOW);
  assert.equal(open.patch.status, undefined, 'the ticket is left alone');
  assert.equal(open.patch.appointment.status, 'Completed');
  assert.match(open.patch.activities.at(-1).description, /ITSM-77/);
  assert.equal(m.wfmUpdate(ticket(), outcome, cfg, NOW), undefined, 'no appointment, no update');
});

test('WFM asking for another team sends the ticket to the configured back-office queue; with none configured it stays', () => {
  const t = booked();
  const r = m.wfmUpdate(t, { kind: 'needs-other-team', reason: 'Roll out support required', customerIssue: 'Drop damaged' }, cfg, NOW);
  assert.equal(r.patch.queue, 'Field Engineering');
  assert.equal(r.patch.assignedTo, null, 'released from the agent, as a reassignment does');
  assert.equal(r.patch.appointment.status, 'Needs Other Team');
  assert.equal(r.patch.appointment.wfm.handoffReason, 'Roll out support required');
  assert.deepEqual(r.audit.map((a) => a.field), ['Appointment', 'Queue']);
  const unknown = m.wfmUpdate(t, { kind: 'needs-other-team', reason: 'Something else' }, cfg, NOW);
  assert.equal('queue' in unknown.patch, false);
  assert.equal(unknown.audit.length, 1);
});

test('the queue WFM hands a ticket to is one the app has, and the resolution code is one the app offers', () => {
  const ref = fs.readFileSync('src/data/reference/ticketReferenceData.ts', 'utf8');
  for (const q of Object.values(cfg.handoff)) assert.ok(ref.includes(`'${q}'`), q);
  assert.ok(ref.includes(`'${cfg.resolutionCode}'`), cfg.resolutionCode);
});

test('a slot is the installation booking\'s own ("10:00-12:00"): its start, and how the visit reads', async () => {
  assert.equal(m.slotStart('10:00-12:00'), '10:00');
  assert.equal(m.slotStart('10:00'), '', 'a time is not a slot');
  assert.equal(m.slotStart('10:00–12:00'), '', 'nor is a slot with another dash');
  assert.equal(m.describeVisit({ at: AT, slot: '10:00-12:00' }), '18/12/2026, 10:00 - 12:00');
  assert.match(m.describeVisit({ at: AT }), /^18\/12\/2026/, 'an appointment saved before slots shows its date and time');
  assert.ok(!m.describeVisit({ at: AT }).includes('undefined'));
  const pm = await load('/src/components/patterns/appointmentModel.ts');
  for (const slot of pm.TIME_SLOTS) assert.ok(m.slotStart(slot), `${slot} is a slot the model reads`);
});

test('cancelling an active appointment records the reason, adds an activity and an audit entry, and frees the ticket for another booking', () => {
  const t = booked();
  const c = m.cancelAppointment(t, { by: 'Current Agent', reason: 'Booked in error', comment: ' Wrong ticket ' }, NOW + 60000);
  assert.equal(c.patch.appointment.status, 'Cancelled');
  assert.deepEqual({ reason: c.patch.appointment.cancellation.reason, comment: c.patch.appointment.cancellation.comment, by: c.patch.appointment.cancellation.by }, { reason: 'Booked in error', comment: 'Wrong ticket', by: 'Current Agent' });
  assert.equal(c.patch.appointment.appointmentId, t.appointment.appointmentId, 'the same appointment, now cancelled');
  assert.match(c.patch.activities.at(-1).description, /cancelled - Booked in error \(Wrong ticket\)/);
  assert.equal(c.audit[0].field, 'Appointment');
  assert.match(c.audit[0].next, /Cancelled \(Booked in error\)/);
  assert.equal(m.canBookAppointment({ ...t, ...c.patch }, cfg), true, 'another appointment can be booked');
  assert.equal(m.isActiveAppointment(c.patch.appointment), false);
  // A reason is required, and only an active appointment can be cancelled.
  assert.equal(m.cancelAppointment(t, { by: 'x', reason: '' }, NOW), undefined);
  assert.equal(m.cancelAppointment(ticket(), { by: 'x', reason: 'Other' }, NOW), undefined, 'nothing to cancel');
  assert.equal(m.cancelAppointment({ ...t, ...c.patch }, { by: 'x', reason: 'Other' }, NOW), undefined, 'not twice');
  const done = booked(ticket(), { appointment: { ...t.appointment, status: 'Completed' } });
  assert.equal(m.cancelAppointment(done, { by: 'x', reason: 'Other' }, NOW), undefined, 'a completed visit is not cancelled');
  assert.ok(cfg.cancelReasons.length > 1 && cfg.cancelReasons.every((r) => typeof r === 'string' && r));
});
