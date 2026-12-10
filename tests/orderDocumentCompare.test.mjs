import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Order Details (order approval) - the entered details and the order's documents side by side, so an approver compares them without switching tabs.
const read = (f) => fs.readFileSync(f, 'utf8');

test('the Order Details tab offers "Compare with Documents": details on the left, the documents (sticky) on the right', () => {
  const cmp = read('src/modules/order-management/OrderDocumentCompare.tsx');
  assert.match(cmp, /Compare with Documents/);
  assert.match(cmp, /aria-pressed=\{compare\}/, 'the toggle says whether the comparison is open');
  assert.match(cmp, /<div className="two-col-top">[\s\S]*renderDetails\(true\)[\s\S]*<aside className="min-w-0 lg:sticky lg:top-4"/, 'details beside a sticky documents pane');
  assert.match(cmp, /<AttachmentPreview doc=\{doc\} order=\{order\} \/>/, 'the document is drawn by the same preview as the Attachments tab');
  assert.match(cmp, /Entered Details to Check Against This Document/);
  const detail = read('src/modules/order-management/OrderApprovalDetail.tsx');
  assert.match(detail, /key: 'order-details',[\s\S]*?<OrderDocumentCompare[\s\S]*?attachments=\{order\.attachments \?\? \[\]\}/, 'the Order Details tab, not only Attachments, carries it');
  assert.match(detail, /compact \? 'space-y-4' : 'two-col-top'/, 'the details collapse to one column beside the documents');
});

test('what is checked follows the document: an ID scan against name and ID number, a CAF against customer, ID number, order and MSISDN', () => {
  const cmp = read('src/modules/order-management/OrderDocumentCompare.tsx');
  assert.match(cmp, /kind === 'id-scan' \|\| kind === 'office-id'[\s\S]*?label: 'Name'[\s\S]*?label: 'ID Number'/);
  assert.match(cmp, /kind === 'caf'[\s\S]*?label: 'Customer'[\s\S]*?label: 'Order'[\s\S]*?label: 'MSISDN'/);
});

test('the comparison opens by itself for an order awaiting approval that has documents, and can still be closed', () => {
  const cmp = read('src/modules/order-management/OrderDocumentCompare.tsx');
  assert.match(cmp, /useState\(defaultOpen && attachments\.length > 0\)/, 'no empty documents pane for an order with none');
  const detail = read('src/modules/order-management/OrderApprovalDetail.tsx');
  assert.match(detail, /defaultOpen=\{order\.status === ORDER_AWAITING_DECISION\}/);
  assert.match(detail, /<OrderDocumentCompare[\s\S]*?key=\{order\.orderId\}/, 'each order starts from its own status, not the previous order\'s state');
});

test('Check RFS calls the field-engineer route "Continue" and the instant route "Instant Activation"; the Device Scanning page says Instant Activation', () => {
  const rfs = fs.readFileSync('src/modules/check-rfs/ServiceAvailability.tsx', 'utf8');
  assert.match(rfs, /variant="secondary" onClick=\{activate\}>\s*Instant Activation\s*<\/Button>/, 'Instant Activation is the secondary button');
  const scan = fs.readFileSync('src/modules/fixed-line-fibre/fixedActivation/fixedSteps.tsx', 'utf8');
  assert.match(scan, /onClick=\{goNext\}>\s*Instant Activation\s*<Icon/);
  assert.doesNotMatch(rfs + scan, />\s*Activate Now\s*</, 'no button still says Activate Now');
  assert.match(rfs, /<Link to=\{startTarget\.to\} state=\{startTarget\.state\} className="btn btn-lg btn-primary">\s*Continue\s*<Icon/, 'Continue, the link that starts the field-engineer journey, is the primary button');
  assert.doesNotMatch(rfs, />\s*Activate Later\s*</);
});

test('on Check RFS, Instant Activation comes first and Continue (the field-engineer route) after it', () => {
  const rfs = fs.readFileSync('src/modules/check-rfs/ServiceAvailability.tsx', 'utf8');
  assert.match(rfs, /<div className="cluster gap-3">\s*\{canActivate && \([\s\S]*?Instant Activation[\s\S]*?\)\}\s*\{action\}\s*<\/div>/);
});
