// Icons come from the design system: no emoji or text glyph standing in for one, and a size from the size tokens.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk('src').filter((f) => f.endsWith('.tsx') && !f.includes(`${path.sep}synthetic${path.sep}`));
const code = (line) => !/^\s*(\/\/|\*|\/\*)/.test(line);

test('no emoji, tick or arrow glyph stands in for an icon in a screen', () => {
  const GLYPH = /[\u{1F300}-\u{1FAFF}☀-➿⭐✓✔↗]/u;
  const found = [];
  for (const f of files) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => code(l) && GLYPH.test(l) && found.push(`${f}:${i + 1}`));
  assert.deepEqual(found, []);
});

test('an Icon that is 3.5, 4 or 5 units wide uses icon-xs / icon-sm / icon-md rather than a one-off size', () => {
  const found = [];
  for (const f of files) {
    fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
      for (const tag of l.match(/<Icon\b[^\n]*?(?:\/>|>)/g) ?? []) if (/(?<![\w.-])size-(3\.5|4|5)(?![\w.-])/.test(tag)) found.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(found, []);
});
