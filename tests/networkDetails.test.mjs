import test from 'node:test';
import assert from 'node:assert/strict';
import { load, close } from './harness.mjs';

const M = '/src/modules/trouble-ticketing-complaints/networkDetailsModel.ts';
const records = [
  { identifier: '+974555', system: 'AM', retrievedFields: { 'Provisioning State': 'Provisioned' } },
  { identifier: '+974555', system: 'IN', retrievedFields: { 'Main Balance': 'QAR 10' } },
];

test('services to fetch for: the ticket MSISDNs, else its service details, else the customer number; each once', async () => {
  const m = await load(M);
  assert.deepEqual(m.ticketServiceIdentifiers({ msisdns: ['a', 'a', 'b'], serviceDetails: [{ msisdn: 'c' }] }, 'p'), ['a', 'b']);
  assert.deepEqual(m.ticketServiceIdentifiers({ serviceDetails: [{ msisdn: 'c' }] }, 'p'), ['c']);
  assert.deepEqual(m.ticketServiceIdentifiers({}, 'p'), ['p']);
  assert.deepEqual(m.ticketServiceIdentifiers({}, undefined), []);
});

test('a fetch returns one capture per chosen system; a system with no record returns nothing, never a guess', async () => {
  const m = await load(M);
  const c = m.fetchCaptures(records, '+974555', ['AM', 'BNG', 'IN'], '2026-12-09T10:00:00.000Z');
  assert.deepEqual(c.map((x) => x.system), ['AM', 'BNG', 'IN']);
  assert.deepEqual({ ...c[0].fields }, { 'Provisioning State': 'Provisioned' });
  assert.deepEqual({ ...c[1].fields }, {}, 'BNG holds nothing for it');
  assert.ok(c.every((x) => x.mode === 'Manual' && x.identifier === '+974555'));
});

test('a new fetch never overwrites an earlier one, and the saved fetches group by service, newest first', async () => {
  const m = await load(M);
  const first = m.fetchCaptures(records, '+974555', ['AM'], '2026-12-09T10:00:00.000Z');
  const second = m.fetchCaptures(records, '+974555', ['AM'], '2026-12-09T11:00:00.000Z');
  const kept = m.keepWithEarlier(first, second);
  assert.equal(kept.length, 2);
  const g = m.groupByService([...kept, ...m.fetchCaptures(records, '+974777', ['IN'], '2026-12-09T09:00:00.000Z')]);
  assert.deepEqual(g.map((x) => x.identifier), ['+974555', '+974777']);
  assert.deepEqual(g[0].captures.map((x) => x.retrievedAt), ['2026-12-09T11:00:00.000Z', '2026-12-09T10:00:00.000Z']);
  await close();
});
