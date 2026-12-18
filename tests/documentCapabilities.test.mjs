// The four document-upload capabilities (Additional Documents, Attachments section, Attachments side-drawer widget, View All Journey Documents):
// registered in the Capability Library, previewable, built on the one capture control / list / side drawer, and each does what its brief says.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { boot, load, close } from './harness.mjs';

globalThis.window.addEventListener ??= () => {};
globalThis.window.removeEventListener ??= () => {};

const read = (f) => fs.readFileSync(f, 'utf8');
const registry = JSON.parse(read('src/capabilities/registry.json'));
const FOUR = [
  { id: 'additional-documents', folder: 'AdditionalDocuments', entry: 'AdditionalDocuments', demo: 'AdditionalDocumentsDemo' },
  { id: 'attachments-section', folder: 'AttachmentsSection', entry: 'AttachmentsSection', demo: 'AttachmentsSectionDemo' },
  { id: 'attachments-drawer', folder: 'AttachmentsDrawer', entry: 'AttachmentsDrawer', demo: 'AttachmentsDrawerDemo' },
  { id: 'journey-documents', folder: 'JourneyDocuments', entry: 'JourneyDocuments', demo: 'JourneyDocumentsDemo' },
];

let additional, list, scans, lib;
before(async () => {
  await boot();
  additional = { ...(await load('/src/capabilities/AdditionalDocuments/AdditionalDocuments.tsx')), ...(await load('/src/capabilities/AdditionalDocuments/missingMandatoryDocuments.ts')) };
  list = await load('/src/components/domain/DocumentList.tsx');
  scans = await load('/src/components/domain/documentScanStore.ts');
  lib = await import('@vfq-it-stack/dxp-ui'); // the same copy of the file store the components write to
});
after(close);

test('each capability is its own registry entry, in the library, with a real home, exported from the barrel and previewable', () => {
  const barrel = read('src/capabilities/index.ts');
  const previews = read('src/capabilities/previews.tsx');
  for (const c of FOUR) {
    const e = registry.find((r) => r.id === c.id);
    assert.ok(e, `${c.id} is registered`);
    assert.equal(e.status, 'consolidated');
    assert.equal(e.entry, c.entry);
    assert.equal(e.home, `capabilities/${c.folder}`);
    assert.ok(fs.existsSync(`src/${e.home}/${c.entry}.tsx`), `${c.id} has its component`);
    assert.match(barrel, new RegExp(`export \\* from './${c.folder}'`), `${c.id} is exported from the barrel`);
    assert.match(previews, new RegExp(`'${c.id}': \\(\\) => <${c.demo} />`), `${c.id} has a live preview`);
    assert.match(read('src/capabilities/previewDemos.tsx'), new RegExp(`export function ${c.demo}\\(`), `${c.demo} exists`);
  }
  assert.equal(new Set(registry.map((r) => r.id)).size, registry.length, 'no duplicate ids');
});

test('every registry part of Document Upload and of the four exists on disk', () => {
  for (const id of ['document-upload', ...FOUR.map((c) => c.id)]) {
    for (const p of registry.find((r) => r.id === id).parts) assert.ok(fs.existsSync(`src/${p}`), `${id}: ${p}`);
  }
});

test('they are built on the one capture control, list and side drawer: no file input of their own, no direct library Drawer, each capture names its document type', () => {
  const files = [...FOUR.map((c) => `src/capabilities/${c.folder}/${c.entry}.tsx`), 'src/components/domain/DocumentList.tsx', 'src/components/domain/DocumentPreviewDrawer.tsx'];
  for (const f of files) {
    const src = read(f);
    assert.doesNotMatch(src, /type="file"/, `${f} owns no file input`);
    assert.doesNotMatch(src, /import\s*\{[^}]*\bDrawer\b[^}]*\}\s*from\s*'@vfq-it-stack\/dxp-ui'/, `${f} reaches the drawer through the SideDrawer capability`);
    for (const tag of src.match(/<DocumentCaptureActions[\s\S]*?\/>/g) ?? []) assert.match(tag, /documentType=\{/, `${f}: a capture control does not name its document type`);
  }
  for (const c of FOUR.filter((x) => x.id !== 'attachments-drawer' && x.id !== 'journey-documents')) assert.match(read(`src/capabilities/${c.folder}/${c.entry}.tsx`), /<DocumentCaptureActions/, c.id);
  assert.match(read('src/capabilities/AttachmentsDrawer/AttachmentsDrawer.tsx'), /from '\.\.\/SideDrawer'/);
});

test('Additional Documents: a mandatory document is missing until its own type has a document; Other Documents never count', () => {
  const mandatory = [{ id: 'a', label: 'Upfront Payment Receipt' }, { id: 'b', label: 'Special Needs Card' }];
  const doc = (id, requirementId) => ({ id, label: 'x', fileName: `${id}.pdf`, sizeBytes: 1, requirementId });
  assert.deepEqual(additional.missingMandatoryDocuments(mandatory, []).map((m) => m.id), ['a', 'b']);
  assert.deepEqual(additional.missingMandatoryDocuments(mandatory, [doc('1', 'a'), doc('2')]).map((m) => m.id), ['b'], 'an Other document does not satisfy a mandatory type');
  assert.deepEqual(additional.missingMandatoryDocuments(mandatory, [doc('1', 'a'), doc('2', 'b')]), []);
  assert.deepEqual(additional.missingMandatoryDocuments([], []), [], 'nothing requested, nothing missing');
});

test('Additional Documents: one card per mandatory type (required marker), a separate Other Documents card, and the other documents listed', () => {
  const mandatory = [{ id: 'a', label: 'Upfront Payment Receipt' }, { id: 'b', label: 'Special Needs Card' }];
  const docs = [{ id: 'o1', label: 'Other Documents', fileName: 'Address_Proof.pdf', sizeBytes: 20480 }, { id: 'o2', label: 'Other Documents', fileName: 'Letter.jpg', sizeBytes: 10240 }];
  const html = renderToStaticMarkup(createElement(additional.AdditionalDocuments, { mandatory, documents: docs, onChange() {} }));
  assert.match(html, /Mandatory Documents/);
  assert.equal((html.match(/upload-section/g) ?? []).length, 3, 'two mandatory cards and the Other Documents card');
  assert.match(html, /Upfront Payment Receipt[\s\S]*?aria-hidden="true"> \*/);
  assert.match(html, /Special Needs Card/);
  assert.match(html, /Address_Proof\.pdf[\s\S]*?20 KB/, 'rich rows: the size on its own line');
  assert.match(html, /Letter\.jpg[\s\S]*?10 KB/);
  assert.equal((html.match(/file-tile/g) ?? []).length >= 2, true, 'a file-type tile on each of the other documents');
  const none = renderToStaticMarkup(createElement(additional.AdditionalDocuments, { mandatory: [], documents: [], onChange() {} }));
  assert.doesNotMatch(none, /Mandatory Documents/, 'no mandatory types, no mandatory section');
});

test('the shared document list shows file name, file size and a delete on every row; the name is a preview link only when previewable', () => {
  const documents = [{ id: 'd1', label: 'x', fileName: 'Router_Photo.jpg', sizeBytes: 98304 }, { id: 'd2', label: 'x', fileName: 'Report.pdf', sizeBytes: 217088 }];
  lib.rememberDocumentFile('d1', 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==', 'image/jpeg'); // d1 has a held copy (its name opens the preview); d2 has none (plain text)
  const html = renderToStaticMarkup(createElement(list.DocumentList, { documents, ariaLabel: 'Attachments', onRemove() {} }));
  assert.match(html, /Router_Photo\.jpg[\s\S]*?\(96 KB\)/);
  assert.match(html, /Report\.pdf[\s\S]*?\(212 KB\)/);
  assert.equal((html.match(/aria-label="Remove /g) ?? []).length, 2, 'a delete on each row');
  assert.match(html, /<button[^>]*>Router_Photo\.jpg<\/button>/, 'the name of a document with a held copy opens the preview');
  assert.doesNotMatch(html, /<button[^>]*>Report\.pdf<\/button>/, 'a document with no copy to show is plain text, not a dead link');
  const plain = renderToStaticMarkup(createElement(list.DocumentList, { documents, ariaLabel: 'Other', previewable: false, onRemove() {} }));
  assert.doesNotMatch(plain, /<button[^>]*>Router_Photo\.jpg<\/button>/, 'not a link when it does not preview');
});

test('the side-drawer widget is configured by maxDocuments: one replaces, several fill up to the limit, and required holds Apply', () => {
  const src = read('src/capabilities/AttachmentsDrawer/AttachmentsDrawer.tsx');
  assert.match(src, /maxDocuments = 1/, 'single by default');
  assert.match(src, /const single = maxDocuments <= 1/);
  assert.match(src, /multiple=\{!single\}/, 'several files at once only when several are allowed');
  assert.match(src, /hasDocument=\{single && documents\.length > 0\}/, 'a single document is replaced, not added to');
  assert.match(src, /disabled=\{!single && room <= 0\}/, 'full: no more can be added');
  assert.match(src, /disabled=\{required && draft\.length === 0\}/, 'required holds Apply');
  assert.match(src, /draft\.filter\(\(d\) => !documents\.some\(\(x\) => x\.id === d\.id\)\)\.forEach\(releaseDocument\)/, 'Cancel lets go of what was added but not applied');
});

test('View All Journey Documents lists every document with name, size and scan result, opens a preview from the name, and has no delete', () => {
  const src = read('src/capabilities/JourneyDocuments/JourneyDocuments.tsx');
  assert.match(src, /<DocumentList documents=\{documents\} ariaLabel=\{title\} rich \/>/, 'rich rows, previewable (the default) and not deletable: no onRemove');
  assert.doesNotMatch(src, /onRemove/);
  assert.match(src, /documents\.length/, 'the count');
  const documents = [{ id: 'j1', label: 'x', fileName: 'Router_Photo.jpg', sizeBytes: 98304 }];
  const html = renderToStaticMarkup(createElement(list.DocumentList, { documents, ariaLabel: 'All Journey Documents' }));
  assert.match(html, /Router_Photo\.jpg/);
  assert.doesNotMatch(html, /aria-label="Remove /, 'no delete on a row');
});

test('a scan or camera capture is reviewed (picture, Accept, Retake) before it joins the list; an upload goes in at once', () => {
  const review = read('src/components/domain/ScanReview.tsx');
  assert.match(review, /<FileImagePreview file=\{pages\[0\]\} \/>/, 'the scanned picture is shown');
  assert.match(review, />\s*Accept\s*</);
  assert.match(review, />\s*Retake\s*</);
  for (const f of ['AdditionalDocuments/AdditionalDocuments.tsx', 'AttachmentsSection/AttachmentsSection.tsx', 'AttachmentsDrawer/AttachmentsDrawer.tsx']) {
    const src = read(`src/capabilities/${f}`);
    assert.match(src, /onFile=\{(?:review|otherReview)\.stage\}/, `${f}: a scan is staged, not attached`);
    assert.match(src, /onUpload=\{/, `${f}: an upload is attached at once`);
    assert.match(src, /<ScanReview /, `${f}: the review is shown`);
  }
});

// ---- the simulated scan: every document, one result, the same everywhere ----
test('the mock scan outcome is decided by the file name, with a finding in words', () => {
  const at = new Date('2026-12-18T12:00:00Z');
  const table = [
    ['Customer_ID_Front.png', 'Passed', 'No threats found'],
    ['Service_Fault_Report.pdf', 'Passed', 'No threats found'],
    ['my-virus-sample.pdf', 'Failed', 'Threat detected: Mock.Test.Signature'],
    ['MALWARE.jpg', 'Failed', 'Threat detected: Mock.Test.Signature'],
    ['infected copy.jpeg', 'Failed', 'Threat detected: Mock.Test.Signature'],
    ['eicar.pdf', 'Failed', 'Threat detected: Mock.Test.Signature'],
  ];
  for (const [name, status, detail] of table) {
    const out = scans.mockScanOutcome(name, at);
    assert.equal(out.status, status, name);
    assert.equal(out.detail, detail, name);
    assert.equal(out.scannedAt, at.toISOString());
  }
});

test('a document is Scanning at once and has its result after the scan time; a removed document is let go; a scan runs once', async () => {
  scans.startScan({ id: 'scan-a', fileName: 'Report.pdf' });
  scans.startScan({ id: 'scan-b', fileName: 'virus.pdf' });
  scans.startScan({ id: 'scan-c', fileName: 'Gone.pdf' });
  assert.equal(scans.scanOf('scan-a').status, 'Scanning');
  assert.equal(scans.scanOf('scan-a').detail, undefined, 'no finding while scanning');
  scans.forgetScan('scan-c');
  assert.equal(scans.scanOf('scan-c'), undefined);
  const before = scans.scanVersion();
  scans.startScan({ id: 'scan-a', fileName: 'Report.pdf' });
  assert.equal(scans.scanVersion(), before, 'a document already being scanned is not scanned again');
  await new Promise((r) => setTimeout(r, scans.SCAN_DURATION_MS + 300));
  assert.equal(scans.scanOf('scan-a').status, 'Passed');
  assert.equal(scans.scanOf('scan-b').status, 'Failed');
  assert.equal(scans.scanOf('scan-c'), undefined, 'a removed document is not resurrected by its timer');
});

test('a document whose scan failed does not satisfy a mandatory type', () => {
  const mandatory = [{ id: 'a', label: 'Receipt' }];
  const docs = [{ id: '1', label: 'x', fileName: 'virus.pdf', sizeBytes: 1, requirementId: 'a' }];
  assert.deepEqual(additional.missingMandatoryDocuments(mandatory, docs, (d) => d.fileName.includes('virus')).map((m) => m.id), ['a']);
  assert.deepEqual(additional.missingMandatoryDocuments(mandatory, docs), [], 'no scan result known: it counts');
});

test('every list and preview of uploaded documents scans, shows the result and links the name to a side-drawer preview', () => {
  const listSrc = read('src/components/domain/DocumentList.tsx');
  assert.match(listSrc, /useDocumentScans\(documents\)/, 'the list scans its documents');
  assert.match(listSrc, /<ScanStatusBadge scan=\{scanOf\(d\.id\)\} \/>/, 'status on every row');
  assert.doesNotMatch(listSrc, /\.detail/, 'no separate finding line under the name: the badge says it');
  assert.match(listSrc, /<Button variant="link"[^>]*onClick=\{\(\) => \(onOpen \? onOpen\(d\) : setViewing\(d\)\)\}/, 'the name is a link that opens the preview (or the caller\'s viewer)');
  assert.match(read('src/components/domain/DocumentPreviewDrawer.tsx'), /<Drawer open=\{Boolean\(document\)\}/, 'the preview is a side drawer');
  for (const c of FOUR) {
    const src = read(`src/capabilities/${c.folder}/${c.entry}.tsx`);
    assert.match(src, /DocumentList/, `${c.id} lists its documents with the shared list`);
  }
  assert.doesNotMatch(read('src/components/domain/documentScanStore.ts'), /fetch\(|XMLHttpRequest|axios/, 'front-end only: no service is called');
});

test('only an uploaded file is scanned for threats: a document taken with Initiate Scan carries capture "scan" and shows no result', () => {
  assert.match(read('src/components/domain/useDocumentScans.ts'), /documents\.filter\(\(d\) => d\.capture === 'upload'\)\.forEach\(startScan\)/);
  assert.match(read('src/components/domain/heldDocuments.ts'), /capture: 'upload' \| 'scan' = 'upload'/, 'a held file is an upload unless it was accepted from a scan');
  for (const f of ['AdditionalDocuments/AdditionalDocuments.tsx', 'AttachmentsSection/AttachmentsSection.tsx', 'AttachmentsDrawer/AttachmentsDrawer.tsx']) {
    const src = read(`src/capabilities/${f}`);
    assert.match(src, /onAccept=\{\(f\) => (?:void )?[a-zA-Z]+\(\[?f\]?, 'scan'\)\}|onAccept=\{\(f\) => onTake\(f, 'scan'\)\}/, `${f}: an accepted scan is held as a scan`);
    assert.match(src, /'upload'/, `${f}: an upload is held as an upload`);
  }
});

test('Initiate Scan takes several pages into one document, reusing the existing flatbed pieces: Add Page, per-page delete, pages joined into one PDF', () => {
  const hook = read('src/components/domain/useScanReview.ts');
  const view = read('src/components/domain/ScanReview.tsx');
  // The same library pieces Additional Documents' flatbed scan uses, not a second implementation.
  assert.match(hook, /pdfFromImageFiles\(pages, scannedFileName\(new Date\(\), documentType, 'pdf'\)\)/, 'pages joined into one PDF named for the document type');
  assert.match(hook, /scan\.scan\(\(f\) => setPages\(\(p\) => \[\.\.\.p, f\]\), scansTaken\.current\)/, 'the next page is scanned with its page number');
  assert.match(hook, /canAddPage: !tablet/, 'the desk scanner takes pages; a tablet camera does not');
  assert.match(hook, /stage: \(file: File \| undefined\) => \(file \? startWith\(file\) : discard\(\)\)/, 'a new Initiate Scan starts a new document');
  assert.match(view, /<FilePagesPreview files=\{pages\} onDelete=\{review\.removePage\} \/>/, 'every page shown, each deletable');
  assert.match(view, /Add Page/);
  assert.match(view, /\(\{pages\.length\} pages, added as one PDF\)/);
  assert.match(view, /const file = await review\.document\(\);/, 'Accept hands over the one file');
  assert.doesNotMatch(hook + view, /buildPdf|jsPDF/, 'no second PDF builder');
});

test('the Attachments section and the side-drawer widget share one drop zone and the rich document rows', () => {
  for (const f of ['AttachmentsSection/AttachmentsSection.tsx', 'AttachmentsDrawer/AttachmentsDrawer.tsx']) {
    const src = read(`src/capabilities/${f}`);
    assert.match(src, /<UploadDropZone\b/, `${f}: the drop zone`);
    assert.match(src, /<DocumentList [^>]*\brich\b/, `${f}: rich rows`);
    assert.match(src, /onDropFiles=\{\(files\) => void take\(files, 'upload'\)\}/, `${f}: a dropped file is an upload`);
  }
  assert.doesNotMatch(read('src/capabilities/AttachmentsDrawer/AttachmentsDrawer.tsx'), /className="document-slot"/, 'no second hand-made slot');
});

test('Additional Documents: Other Documents uses the shared drop zone; the mandatory cards lead with the primary Upload Document', () => {
  const src = read('src/capabilities/AdditionalDocuments/AdditionalDocuments.tsx');
  assert.match(src, /<UploadDropZone\b/, 'Other Documents: the drop zone');
  assert.match(src, /onDropFiles=\{\(files\) => void takeOthers\(files, 'upload'\)\}/, 'a dropped file is an upload');
  assert.match(src, /<span className="cluster dropzone-actions">\s*<DocumentCaptureActions what=\{type\.label\.toLowerCase\(\)\}/, 'the mandatory card buttons take the primary Upload Document style');
  assert.doesNotMatch(src, /className="document-slot"/, 'no hand-made slot left');
});
