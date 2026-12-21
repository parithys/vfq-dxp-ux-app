// Starts `next dev` or `next start` on PORT (default per command), the same on macOS, Linux and Windows. The npm scripts used to say `next dev -p ${PORT:-5181}`,
// which only a POSIX shell understands: cmd.exe and PowerShell passed the text through and Next.js refused it as a port.
//   node scripts/run-next.mjs dev      # PORT or 5181
//   node scripts/run-next.mjs start    # PORT or 5173
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const command = process.argv[2];
const defaults = { dev: '5181', start: '5173' };
if (!(command in defaults)) {
  console.error('Usage: node scripts/run-next.mjs dev|start');
  process.exit(1);
}
const nextBin = createRequire(import.meta.url).resolve('next/dist/bin/next');
const child = spawn(process.execPath, [nextBin, command, '-p', process.env.PORT || defaults[command], ...process.argv.slice(3)], { stdio: 'inherit' });
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig));
