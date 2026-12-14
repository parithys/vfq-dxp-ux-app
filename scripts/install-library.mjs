// Installs the design-system library (dxpUi.package in package.json) into node_modules, WITHOUT a folder link and, when a library folder is at hand,
// WITHOUT GitHub Packages access. The same script runs in the prototype and in dxp-ux-app; the only per-project setting is "dxpUi" in package.json:
//   "package": the npm name (@vfq-it-stack/dxp-ui), "alias": where node_modules holds it (dxp-ui; omit to use the npm name), "version": the registry version.
//
// Where the library comes from, in order:
//   1. the argument: a library FOLDER (packed here with `npm pack`), a .tgz, a tarball URL or an npm spec
//   2. DXP_UI_SOURCE: the same forms
//   3. the library folder next to this one (../vfq-dxp-ui-library-app, or DXP_UI_DIR): packed here, so sharing the library folder is enough
//   4. the registry: dxpUi.package@dxpUi.version (needs NODE_AUTH_TOKEN where the registry is private)
//
//   npm run lib:install                                    # 3 (or 4 when there is no library folder)
//   npm run lib:install -- ../vfq-dxp-ui-library-app           # pack that folder and install the result
//   npm run lib:install -- ../some/vfq-it-stack-dxp-ui-0.1.3.tgz
//   DXP_UI_SOURCE=npm:@vfq-it-stack/dxp-ui@^0.1.3 npm run lib:install      # CI: from the registry
//
// It installs with --no-save, so package.json and the lockfile name only what the project itself needs. Run it after every `npm install` / `npm ci`.
// It never links the folder: a symlink makes the app build fail (Turbopack will not read outside the project) and reads the library's own dependencies.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cfg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8')).dxpUi;
if (!cfg?.package || !cfg?.version) throw new Error('package.json has no "dxpUi": { "package": ..., "version": ... }');
const alias = cfg.alias ?? cfg.package;
const win = process.platform === 'win32';
const npm = win ? 'npm.cmd' : 'npm';
const packDir = path.join(root, 'node_modules', '.cache', 'dxp-ui');
const libraryFolder = process.env.DXP_UI_DIR ? path.resolve(process.env.DXP_UI_DIR) : path.resolve(root, '..', 'vfq-dxp-ui-library-app');

// npm pack in a library folder: the folder must hold a built dist/ (npm run build there first).
function pack(dir) {
  if (!existsSync(path.join(dir, 'dist'))) throw new Error(`${dir} has no dist/: build the library first (npm run build in that folder)`);
  rmSync(packDir, { recursive: true, force: true });
  mkdirSync(packDir, { recursive: true });
  execFileSync(npm, ['pack', '--pack-destination', packDir], { cwd: dir, stdio: ['ignore', 'ignore', 'inherit'], shell: win });
  const [tgz] = readdirSync(packDir).filter((f) => f.endsWith('.tgz'));
  if (!tgz) throw new Error(`npm pack produced no tarball for ${dir}`);
  return path.join(packDir, tgz);
}

// The npm argument that installs the given source under the alias.
function fromGiven(given) {
  const abs = path.resolve(given);
  if (existsSync(abs) && statSync(abs).isDirectory()) return fromTarball(pack(abs));
  if (existsSync(abs)) return fromTarball(abs);
  if (/^(https?:|file:|git)/.test(given)) return `${alias}@${given}`;
  const spec = given.startsWith('npm:') ? given.slice(4) : given; // e.g. @vfq-it-stack/dxp-ui@^0.1.3
  return alias === cfg.package ? spec : `${alias}@npm:${spec}`;
}
const fromTarball = (tgz) => `${alias}@file:${tgz}`;

let target;
let from;
if (process.argv[2]) { from = process.argv[2]; target = fromGiven(from); }
else if (process.env.DXP_UI_SOURCE) { from = process.env.DXP_UI_SOURCE; target = fromGiven(from); }
else if (existsSync(libraryFolder) && existsSync(path.join(libraryFolder, 'package.json'))) { from = libraryFolder; target = fromTarball(pack(libraryFolder)); }
else { from = `${cfg.package}@${cfg.version} (registry)`; target = alias === cfg.package ? `${cfg.package}@${cfg.version}` : `${alias}@npm:${cfg.package}@${cfg.version}`; }

console.log(`Installing the design-system library as "${alias}" from ${from}`);
execFileSync(npm, ['install', '--no-save', '--no-audit', '--no-fund', target], { cwd: root, stdio: 'inherit', shell: win });

const installed = JSON.parse(readFileSync(path.join(root, 'node_modules', alias, 'package.json'), 'utf8'));
if (installed.name !== cfg.package) throw new Error(`installed ${installed.name}, expected ${cfg.package} (see package.json "dxpUi")`);
console.log(`${alias} -> ${installed.name}@${installed.version}`);
