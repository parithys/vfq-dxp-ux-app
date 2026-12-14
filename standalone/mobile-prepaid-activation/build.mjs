// Builds mobile-prepaid-activation-standalone.html: Vite bundles the application's sources, then the script, styles and (when present) the Figtree font are folded into the one HTML file.
//   node standalone/mobile-postpaid-activation/build.mjs
import { build } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
await build({ configFile: path.join(here, 'vite.config.ts'), logLevel: 'warn' });

const dir = path.join(here, 'out/assets');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(dir);
const js = files.filter((f) => f.endsWith('.js'));
const css = files.filter((f) => f.endsWith('.css'));
if (js.length !== 1) throw new Error(`expected one script, found ${js.length}: ${js.join(', ')}`);

let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
const esc = (t) => t.replace(/<\/(script|style)/gi, '<\\/$1');
html = html.replace(/\s*<link rel="stylesheet"[^>]*>/g, '').replace(/\s*<script type="module"[^>]*><\/script>/g, '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '');

// Figtree (the application's font, a variable woff2 per unicode-range subset, as Google Fonts serves it): embedded from fonts/*.woff2 with its range in the matching *.range.txt. The build is offline: it only reads these files.
const fontDir = path.join(here, '../mobile-postpaid-activation/fonts');
const fontFiles = fs.existsSync(fontDir) ? fs.readdirSync(fontDir).filter((f) => f.endsWith('.woff2')) : [];
const fontCss = fontFiles
  .map((f) => {
    const rangeFile = path.join(fontDir, f.replace(/\.woff2$/, '.range.txt'));
    const range = fs.existsSync(rangeFile) ? `unicode-range:${fs.readFileSync(rangeFile, 'utf8').trim()};` : '';
    return `@font-face{font-family:"Figtree";font-style:normal;font-weight:300 900;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(fontDir, f)).toString('base64')}) format("woff2");${range}}`;
  })
  .join('\n');
const styles = `<style>\n${fontCss}\n${css.map((f) => esc(fs.readFileSync(f, 'utf8'))).join('\n')}\n</style>`;
html = html.replace('<!--FONTS-->', '').replace('</head>', `${styles}\n</head>`);
html = html.replace('</body>', () => `<script type="module">\n${esc(fs.readFileSync(js[0], 'utf8'))}\n</script>\n</body>`);

const out = path.join(here, 'out/mobile-prepaid-activation-standalone.html');
fs.writeFileSync(out, html);
console.log(`${out}  ${(fs.statSync(out).size / 1e6).toFixed(1)} MB${fontFiles.length ? ` (font: ${fontFiles.join(', ')})` : ' (system font fallback: no fonts/*.woff2)'}`);
