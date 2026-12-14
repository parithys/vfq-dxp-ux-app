import { defineConfig } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import base from '../mobile-postpaid-activation/vite.config.ts';

// The same host (hash router, inlined data, location rewrite) as the Mobile Postpaid Activation file, with this folder's entry and output.
const here = path.dirname(fileURLToPath(import.meta.url));
export default defineConfig({
  ...(base as object),
  root: here,
  cacheDir: path.join(here, '.cache'),
  build: { ...(base as { build: object }).build, outDir: path.join(here, 'out/assets') },
});
