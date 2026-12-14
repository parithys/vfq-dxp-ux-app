# Mobile Postpaid Activation - standalone file

One HTML file (`out/mobile-postpaid-activation-standalone.html`) that runs the application's New Connection (Mobile Postpaid Activation) journey offline: double-click, no server, no network.

It is the application itself, not a copy. `entry.tsx` mounts the application's own frame (`src/next/AppFrame.tsx`) and routes (`app/**/page.tsx` -> `src/next/routes.tsx`) with a hash router in place of Next.js. Nothing under `src/`, `app/`, `public/` or any config file is changed; the build rewrites two things on the way in:

| Application | Standalone |
|---|---|
| `next/navigation` | `shims/next-navigation.ts` (hash route: `#/start-connection`) |
| `window.location.pathname / search` | the hash route (`shims/location.ts`) |
| `src/lib/basePath.ts` `appPath()` | `shims/basePath.ts` (in-app links become `file#/path`; brand and news images are inlined) |
| `fetch('/config/*.json', '/mock-data/*.json', '/news/news.json')` | answered from the bundle (`shims/data.ts`) |
| sign-in | first run opens signed in as Retail Sales (VFQ12341); `seed.ts` |

Sign-in page after signing out: Staff IDs VFQ12341 .. VFQ12366, password `Vodafone@123`. To start over, clear the file's site data (localStorage / sessionStorage).

## Rebuild

```bash
node standalone/mobile-postpaid-activation/build.mjs
```

Output: `standalone/mobile-postpaid-activation/out/mobile-postpaid-activation-standalone.html`. The build needs the application's installed packages (`npm ci && npm run lib:install`) and no network.

## Font

Figtree (latin and latin-ext, variable weight 300-900) is embedded from `fonts/*.woff2` with its `unicode-range` in `fonts/*.range.txt`. Italic is not embedded (the application loads it from Google Fonts; nothing in the journey uses italic Figtree).

## Check

`validate.mjs` opens the built file over `file://` in Chrome with every network request blocked (needs a Chrome that can launch; `PW_CHANNEL=chrome`).
