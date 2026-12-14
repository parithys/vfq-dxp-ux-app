// An uploaded or camera-captured document shows its picture where it was attached on a phone or tablet (HeldDocumentPreview), drawn from
// the copy the document file store holds - and nothing at all when no copy is held, so a stand-in never passes for the customer's document.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { boot, load, close } from './harness.mjs';

globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};

let docs, field, lib;
before(async () => {
  await boot();
  docs = await load('/src/components/domain/AdditionalDocumentsUpload.tsx');
  field = await load('/src/components/domain/SupportingDocumentField.tsx');
  // The components reach the library as an external Node module, so the test writes to that same copy of the file store.
  lib = await import('@vfq-it-stack/dxp-ui');
});
after(close);

const JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
const PDF = 'data:application/pdf;base64,JVBERi0xLjQ=';

test('an image document is drawn from its held copy, a PDF as its page, and an unheld one not at all', () => {
  lib.rememberDocumentFile('t-img', JPEG, 'image/jpeg');
  lib.rememberDocumentFile('t-pdf', PDF, 'application/pdf');
  const img = renderToStaticMarkup(createElement(docs.HeldDocumentPreview, { id: 't-img', label: 'Receipt: photo.jpg' }));
  assert.match(img, /<img[^>]+src="data:image\/jpeg/);
  assert.match(img, /alt="Receipt: photo.jpg"/);
  const pdf = renderToStaticMarkup(createElement(docs.HeldDocumentPreview, { id: 't-pdf', label: 'Receipt: scan.pdf' }));
  assert.match(pdf, /<object[^>]+type="application\/pdf"/);
  assert.doesNotMatch(pdf, /<img/);
  assert.equal(renderToStaticMarkup(createElement(docs.HeldDocumentPreview, { id: 'never-held', label: 'x' })), '');
  lib.forgetDocumentFile('t-img');
  lib.forgetDocumentFile('t-pdf');
});

test('with onOpen the picture is a named button that opens the document; without it, a plain frame', () => {
  lib.rememberDocumentFile('t-open', JPEG, 'image/jpeg');
  const open = renderToStaticMarkup(createElement(docs.HeldDocumentPreview, { id: 't-open', label: 'QID: front.jpg', onOpen: () => {} }));
  assert.match(open, /<button type="button" aria-label="Open QID: front.jpg"/);
  const still = renderToStaticMarkup(createElement(docs.HeldDocumentPreview, { id: 't-open', label: 'QID: front.jpg' }));
  assert.doesNotMatch(still, /<button/);
  lib.forgetDocumentFile('t-open');
});

test('a supporting document keeps its file name and Remove together in one group, so a wrapping slot never strands Remove on its own line', () => {
  lib.rememberDocumentFile('t-sup', JPEG, 'image/jpeg');
  // A server render has no viewport (useMinWidth reports wide), so this pins the slot; the phone picture is checked in the browser.
  const html = renderToStaticMarkup(createElement(field.SupportingDocumentField, {
    label: 'Supporting Document',
    document: { id: 't-sup', label: 'Supporting Document', fileName: 'image4.jpeg', sizeBytes: 165000 },
    onChange: () => {},
  }));
  assert.match(html, /class="document-slot-file"[\s\S]*image4\.jpeg[\s\S]*Remove the Attached Document/);
  lib.forgetDocumentFile('t-sup');
});

test('every upload list that previews uses the one hook (no second reading of "phone or tablet")', () => {
  for (const f of ['src/components/domain/AdditionalDocumentsUpload.tsx', 'src/components/domain/SupportingDocumentField.tsx', 'src/components/domain/QidImageUpload.tsx', 'src/capabilities/NumberSelection/WaiveOff.tsx']) {
    const src = fs.readFileSync(f, 'utf8');
    assert.match(src, /usePreviewUploads\(\)/, `${f} decides previews with usePreviewUploads`);
  }
});
