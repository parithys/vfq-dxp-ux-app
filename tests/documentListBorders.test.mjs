// Document lists share one border rule: a rule above the first document, one below the last (both for a single document), rules between.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const css = fs.readFileSync('src/app-components.css', 'utf8');

test('the rule is one semantic class: frame top and bottom, the last row gives way to the frame, rows ruled between', () => {
  assert.match(css, /\.data-rows-ruled \{\s*@apply border-y border-border-soft;/);
  assert.match(css, /\.data-rows-ruled > \.data-row:last-child \{\s*@apply border-b-0;/);
  assert.match(css, /\.data-row \{\s*@apply[^;]*border-b border-border-soft/);
});

test('every list of uploaded files that has a Remove action uses it (or the card frame)', () => {
  const offenders = [];
  for (const f of walk('src').filter((x) => x.endsWith('.tsx'))) {
    const src = fs.readFileSync(f, 'utf8');
    for (const m of src.matchAll(/<ul\b[^>]*>([\s\S]{0,900}?)<\/ul>/g)) {
      const body = m[1];
      if (!/Remove \$\{/.test(body)) continue;
      if (!/data-rows-ruled|\bcard\b|row-rule-card/.test(m[0].slice(0, m[0].indexOf('>') + 1))) offenders.push(f);
    }
  }
  assert.deepEqual(offenders, []);
});

test('Create Ticket attachments and the ticket\'s Attachments tab list through the Attachments (Section) capability, whose shared list carries the rule', () => {
  assert.match(fs.readFileSync('src/workspace/support/CreateTicketPage.tsx', 'utf8'), /<AttachmentsSection[\s\S]*?bare[\s\S]*?accept="\*\/\*"/);
  assert.match(fs.readFileSync('src/modules/trouble-ticketing-complaints/screens/TicketAttachmentsTab.tsx', 'utf8'), /<AttachmentsSection[\s\S]*?bare/);
  assert.match(fs.readFileSync('src/components/domain/DocumentList.tsx', 'utf8'), /<ul className=\{rich \? 'data-rows-ruled file-list' : 'data-rows-ruled'\} aria-label=\{ariaLabel\}>/);
});
