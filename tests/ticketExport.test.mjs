// The ticket list's Export menu (CSV / PDF) and the hand-written PDF it uses.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { load, close } from './harness.mjs';

let pdf;
before(async () => {
  pdf = await load('/src/engines/pdfExport.ts');
});
after(close);

const text = (bytes) => Buffer.from(bytes).toString('latin1');
const table = (n) => ({ title: 'Trouble Tickets', subtitle: `${n} tickets`, columns: ['Ticket #', 'Customer', 'Category', 'Queue', 'Priority', 'Status', 'Assigned To'], rows: Array.from({ length: n }, (_, i) => [`TT-${40000 + i}`, 'CUST-1001', 'Mobile Complaints', 'Complaints Team', '3-Medium', 'Assigned', i % 2 ? 'Current Agent' : '']) });

test('the PDF is well formed: header, trailer, and every xref offset points at its object', () => {
  const s = text(pdf.buildTablePdf(table(5)));
  assert.ok(s.startsWith('%PDF-1.4\n') && s.trimEnd().endsWith('%%EOF'));
  const start = Number(s.match(/startxref\n(\d+)/)[1]);
  assert.ok(s.slice(start).startsWith('xref\n'));
  const entries = [...s.slice(start).matchAll(/(\d{10}) 00000 n /g)].map((m) => Number(m[1]));
  entries.forEach((off, i) => assert.ok(s.slice(off).startsWith(`${i + 1} 0 obj`), `object ${i + 1} sits at its offset`));
  assert.match(s, /\/Count 1 /);
  for (const t of ['Trouble Tickets', 'TT-40000', 'Mobile Complaints', 'Page 1 of 1']) assert.ok(s.includes(`(${t})`) || s.includes(t), t);
});

test('a long list runs over several pages, each with the header row and its own page number; an empty one still has a page', () => {
  const s = text(pdf.buildTablePdf(table(100)));
  const pages = Number(s.match(/\/Count (\d+)/)[1]);
  assert.ok(pages > 1);
  assert.equal((s.match(/\(Ticket #\) Tj/g) ?? []).length, pages, 'the header repeats on every page');
  assert.ok(s.includes(`(Page ${pages} of ${pages})`));
  for (let i = 0; i < 100; i++) assert.ok(s.includes(`(TT-${40000 + i})`), `row ${i} is on a page`);
  const empty = text(pdf.buildTablePdf(table(0)));
  assert.match(empty, /\/Count 1 /);
  assert.ok(empty.includes('No rows to show.'));
});

test('text that PDF strings or Latin-1 cannot carry is escaped or replaced, never breaking the file', () => {
  const t = table(1);
  t.rows[0][2] = 'A (b) \\ c عربي';
  const s = text(pdf.buildTablePdf(t));
  assert.ok(s.includes('A \\(b\\) \\\\ c ????'));
  const widths = pdf.columnWidths(t.columns, t.rows);
  assert.ok(Math.abs(widths.reduce((a, b) => a + b, 0) - (842 - 80)) < 0.001, 'the columns fill the printable width');
});

test('the Export button opens a CSV / PDF menu under it that closes on an outside click, Escape and a choice; both formats export the filtered rows', () => {
  const menu = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketExportMenu.tsx', 'utf8');
  assert.match(menu, /document\.addEventListener\('mousedown', outside\)/);
  assert.match(menu, /e\.key === 'Escape'/);
  assert.match(menu, /role="menuitem"[^>]*onClick=\{\(\) => choose\(onCsv\)\}>CSV</);
  assert.match(menu, /role="menuitem"[^>]*onClick=\{\(\) => choose\(onPdf\)\}>PDF</);
  assert.match(menu, /aria-haspopup="menu" aria-expanded=\{open\}/);
  const dash = fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketsDashboard.tsx', 'utf8');
  assert.match(dash, /<TicketExportMenu disabled=\{filtered\.length === 0\} selectedCount=\{selectedIds\.size > 0 \? exportTickets\.length : 0\} onCsv=\{exportCsv\} onPdf=\{exportPdf\} \/>/);
  assert.match(dash, /const exportCsv = \(\) => downloadCsv\(`trouble-tickets-\$\{exportStamp\(\)\}\.csv`, exportRows\(\)\)/);
  assert.doesNotMatch(dash, /Export \(CSV\)/);
});
