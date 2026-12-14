import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// Barcode scanning in the customer search fields: the camera reader, its fallbacks, and where it is wired.
let scan;
before(async () => {
  await boot();
  scan = await load('/src/lib/barcodeScan.ts');
});
after(close);

const fakeTrack = () => ({ stopped: false, stop() { this.stopped = true; } });
const fakeEnv = (reads, { fail } = {}) => {
  const track = fakeTrack();
  return {
    track,
    env: {
      BarcodeDetector: class { async detect() { return reads.length ? reads.shift() : []; } },
      navigator: { mediaDevices: { getUserMedia: async () => { if (fail) throw Object.assign(new Error('x'), { name: fail }); return { getTracks: () => [track] }; } } },
    },
  };
};
const fakeVideo = () => ({ srcObject: undefined, play: async () => undefined });

test('scanning is offered only where the browser has a barcode reader and a camera', () => {
  assert.equal(scan.barcodeScanSupported({}), false);
  assert.equal(scan.barcodeScanSupported({ BarcodeDetector: class {} }), false, 'no camera');
  assert.equal(scan.barcodeScanSupported({ navigator: { mediaDevices: { getUserMedia() {} } } }), false, 'no reader');
  assert.equal(scan.barcodeScanSupported(fakeEnv([]).env), true);
});

test('the first barcode read is handed over once, trimmed, and the camera is switched off', async () => {
  const { env, track } = fakeEnv([[], [{ rawValue: '  +97455512001 ' }, { rawValue: 'other' }], [{ rawValue: 'later' }]]);
  const video = fakeVideo();
  const got = [];
  const stop = await scan.startBarcodeScan(video, { onValue: (v) => got.push(v), onError: (m) => got.push(`ERR ${m}`) }, { env, intervalMs: 5 });
  await new Promise((r) => setTimeout(r, 120));
  assert.deepEqual(got, ['+97455512001'], 'one value, trimmed, the first of the reads');
  assert.equal(track.stopped, true, 'the camera is stopped');
  assert.equal(video.srcObject, null);
  stop();
});

test('stopping early switches the camera off and reads nothing more', async () => {
  const { env, track } = fakeEnv([[{ rawValue: 'x' }]]);
  const got = [];
  const stop = await scan.startBarcodeScan(fakeVideo(), { onValue: (v) => got.push(v), onError: () => undefined }, { env, intervalMs: 500 });
  stop();
  await new Promise((r) => setTimeout(r, 60));
  assert.deepEqual(got, []);
  assert.equal(track.stopped, true);
});

test('a refused or missing camera is reported in plain words, not thrown', async () => {
  for (const [name, text] of [['NotAllowedError', /refused/], ['NotFoundError', /No camera/], ['NotReadableError', /in use/], ['Weird', /could not be started/]]) {
    const { env } = fakeEnv([], { fail: name });
    const errors = [];
    await scan.startBarcodeScan(fakeVideo(), { onValue: () => undefined, onError: (m) => errors.push(m) }, { env });
    assert.match(errors[0], text, name);
  }
  const errors = [];
  await scan.startBarcodeScan(fakeVideo(), { onValue: () => undefined, onError: (m) => errors.push(m) }, { env: {} });
  assert.match(errors[0], /cannot read barcodes/);
});

test('the barcode icon sits in both customer search fields and fills the field; the Android app may use the camera', () => {
  const dash = fs.readFileSync('src/modules/Dashboard.tsx', 'utf8');
  const page = fs.readFileSync('src/workspace/customer-search/CustomerSearchPage.tsx', 'utf8');
  assert.match(dash, /<BarcodeScanButton[\s\S]*?setCustomerQuery\(value\)/);
  assert.match(page, /<BarcodeScanButton[\s\S]*?setQuery\(value\)/);
  const btn = fs.readFileSync('src/components/domain/BarcodeScanButton.tsx', 'utf8');
  assert.match(btn, /if \(!supported && !SHOW_DEMO_CONTENT\) return null;/, 'a production build with no reader shows nothing');
  assert.match(btn, /Demo Only - Simulate a Scan/);
  const customers = JSON.parse(fs.readFileSync('public/mock-data/customers.json', 'utf8'));
  const sample = /DEMO_BARCODE_SAMPLE = '(\d+)'/.exec(btn)?.[1];
  assert.ok(customers.some((c) => c.qid === sample), 'the demo scan reads the QID of a customer in the demo data, so the search finds them');
  assert.match(btn, /\(!supported \|\| problem\) && SHOW_DEMO_CONTENT/, 'the demo scan is also offered when the camera refused');
  const manifest = fs.existsSync('android/app/src/main/AndroidManifest.xml') ? fs.readFileSync('android/app/src/main/AndroidManifest.xml', 'utf8') : null;
  if (manifest) assert.match(manifest, /android\.permission\.CAMERA/);
});
