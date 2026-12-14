import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Throwaway build for the standalone file: the application's own sources, bundled as one script with a hash-route host in place of Next.js. Nothing in the application's config is changed.
const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const src = path.join(root, 'src');

/** The Next.js app/ directory as a route table: each page.tsx names the route component it renders (src/next/routes.tsx). Static segments win over dynamic ones at match time. */
function routesPlugin(): Plugin {
  const ID = 'virtual:routes';
  return {
    name: 'standalone-routes',
    resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
    async load(id) {
      if (id !== `\0${ID}`) return;
      const entries: { route: string; name: string }[] = [];
      const walk = (dir: string, rel: string) => {
        for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
          if (e.isDirectory()) walk(path.join(dir, e.name), `${rel}/${e.name}`);
          else if (e.name === 'page.tsx') {
            const text = fs.readFileSync(path.join(dir, e.name), 'utf8');
            const name = /return\s*<(\w+)\s*\/>/.exec(text)?.[1];
            if (name) entries.push({ route: rel || '/', name });
          }
        }
      };
      walk(path.join(root, 'app'), '');
      const notFound = /return\s*<(\w+)\s*\/>|=>\s*<(\w+)\s*\/>/.exec(fs.readFileSync(path.join(root, 'app/not-found.tsx'), 'utf8'));
      const nextConfig = (await import(pathToFileURL(path.join(root, 'next.config.mjs')).href)).default as { redirects?: () => Promise<{ source: string; destination: string }[]> };
      const redirects = (await nextConfig.redirects?.()) ?? [];
      const names = [...new Set([...entries.map((e) => e.name), notFound?.[1] ?? notFound?.[2] ?? 'NotFoundRoute'])];
      return [
        `import { ${names.join(', ')} } from ${JSON.stringify(path.join(src, 'next/routes.tsx'))};`,
        `export const ROUTES = [${entries.map((e) => `{ path: ${JSON.stringify(e.route)}, Component: ${e.name} }`).join(', ')}];`,
        `export const REDIRECTS = ${JSON.stringify(redirects.map((r) => ({ source: r.source, destination: r.destination })))};`,
        `export const NOT_FOUND = ${notFound?.[1] ?? notFound?.[2] ?? 'NotFoundRoute'};`,
      ].join('\n');
    },
  };
}

/** Swaps the Next.js modules and the base-path helper for the hash-route ones, and points the application's reads of `window.location` at the hash route (see shims/location.ts). The sources are not edited. */
function hostPlugin(): Plugin {
  const shim = (f: string) => path.join(here, 'shims', f);
  const inApp = (f: string) => f.startsWith(src) || f.includes('@vfq-it-stack/dxp-ui');
  return {
    name: 'standalone-host',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === 'next/navigation') return shim('next-navigation.ts');
      if (importer && importer.startsWith(src) && /(^|\/)lib\/basePath$/.test(source)) return shim('basePath.ts');
      return undefined;
    },
    transform(code, id) {
      const file = id.split('?')[0];
      if (!inApp(file) || !/\b(window|globalThis)\.location\b/.test(code)) return undefined;
      return { code: code.replace(/\bwindow\.location\b/g, 'window.__vfqLocation').replace(/\bglobalThis\.location\b/g, 'window.__vfqLocation'), map: null };
    },
  };
}

export default defineConfig({
  root: here,
  base: './',
  plugins: [hostPlugin(), routesPlugin(), react(), tailwindcss()],
  css: { postcss: { plugins: [] } },
  resolve: { alias: { '@': src }, dedupe: ['react', 'react-dom'] },
  define: { 'process.env.NODE_ENV': '"production"', 'process.env.NEXT_PUBLIC_BASE_PATH': '"/"', 'process.env.NEXT_PUBLIC_SHOW_DEMO': 'undefined' },
  cacheDir: path.join(here, '.cache'),
  server: { fs: { allow: [root] } },
  build: {
    outDir: path.join(here, 'out/assets'),
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 100_000,
    modulePreload: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
