import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { boot, load, close } from './harness.mjs';

// Every document scanned or uploaded in a journey is kept with the order (an attachment's `fileId` into the session file store) so the approver can open the file itself.
let files, scans, caf, approval;
before(async () => {
  await boot();
  files = await load('/src/engines/orderFiles.ts');
  scans = await load('/src/modules/new-connection/idScanAttachments.ts');
  caf = await load('/src/modules/new-connection/cafAttachments.ts');
  approval = await load('/src/engines/approvalAuthority.ts');
});
after(close);

const PNG = 'data:image/png;base64,iVBORw0KGgo=';
const PDF = 'data:application/pdf;base64,JVBERi0=';

test('keepOrderFile stores any file type and returns the id it is read back by; nothing to keep gives no id', () => {
  const a = files.keepOrderFile(PNG);
  const b = files.keepOrderFile(PDF);
  assert.notEqual(a, b);
  assert.deepEqual(files.orderFileOf(a), { dataUrl: PNG, mime: 'image/png' });
  assert.equal(files.orderFileOf(b).mime, 'application/pdf');
  assert.equal(files.keepOrderFile(undefined), undefined);
  assert.equal(files.keepOrderFile('not a data url'), undefined);
  assert.equal(files.orderFileOf('order-file-gone'), undefined, 'a file the store no longer holds is reported missing, not invented');
});

test('every scanned side of an identity document carries its image; a side that was not scanned gets no row', () => {
  const rows = scans.idScanAttachments('QID', { frontScanned: true, backScanned: true, frontImage: PNG, backImage: PDF }, { idNumber: '12345678901' });
  assert.equal(rows.length, 2);
  assert.equal(files.orderFileOf(rows[0].fileId).mime, 'image/png');
  assert.equal(files.orderFileOf(rows[1].fileId).mime, 'application/pdf');
  const front = scans.idScanAttachments('QID', { frontScanned: true, frontImage: PNG });
  assert.equal(front.length, 1);
  assert.equal(scans.idScanAttachments('QID', { frontScanned: true, backScanned: true }).every((r) => r.fileId === undefined), true, 'a capture that kept no image claims no file');
});

test('the CAF step puts the signature, each signed paper copy and each uploaded document on the order, uploads with their stored file', () => {
  const rows = caf.cafAttachments(
    { cafType: 'Digital', signatureDataUrl: PNG, paperPrimary: [{ id: 'p1', fileName: 'caf-1.pdf', sizeBytes: 1 }, { id: 'p2', fileName: 'caf-2.pdf', sizeBytes: 1 }], paperSecondary: { id: 's1', fileName: 'supp.pdf', sizeBytes: 1 } },
    [{ id: 'u1', label: 'Employer Letter', fileName: 'letter.pdf' }],
  );
  assert.deepEqual(rows.map((r) => r.label), ['Signed CAF', 'Signed CAF (Paper)', 'Signed CAF (Paper)', 'Signed Supplementary CAF (Paper)', 'Employer Letter']);
  assert.deepEqual(rows.map((r) => r.fileId), [undefined, 'p1', 'p2', 's1', 'u1']);
  assert.deepEqual(caf.cafAttachments(undefined, []), []);
});

test('a Missing Information answer keeps the replacement and the supporting documents with their files', () => {
  const out = approval.applyMissingInformation(
    [{ label: 'QID - Front', fileId: 'old' }, { label: 'Passport - Front', fileId: 'keep' }],
    { attachmentIndexes: [0], resignCaf: false, supportingDocuments: true },
    { reuploaded: { 0: { fileName: 'new.pdf', fileId: 'new' } }, supporting: [{ label: 'Utility Bill', fileName: 'bill.pdf', fileId: 'sup' }] },
  );
  assert.deepEqual(out.map((a) => a.fileId), ['new', 'keep', 'sup']);
});

test('the approval Attachments preview opens the stored file before drawing a specimen', () => {
  const src = fs.readFileSync('src/modules/order-management/AttachmentPreview.tsx', 'utf8');
  assert.match(src, /const stored = orderFileOf\(doc\.fileId\);\s*if \(stored\) return <StoredFile/);
});
