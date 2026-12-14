// Runs before dev, build and test: installs the design-system library when node_modules does not hold it. The library is installed with
// --no-save (scripts/install-library.mjs), so every plain `npm install` / `npm ci` removes it; this puts it back instead of failing with
// "Can't resolve '.../preset.css'". It does nothing when the library is already there.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).dxpUi;
const alias = cfg?.alias ?? cfg?.package;
if (alias && !existsSync(path.join(root, 'node_modules', alias, 'package.json'))) {
  console.log(`The design-system library (${alias}) is not installed (npm install removes it): running npm run lib:install`);
  execFileSync(process.execPath, [path.join(root, 'scripts', 'install-library.mjs')], { cwd: root, stdio: 'inherit' });
}
