# Setting up the DXP application (macOS and Windows)

The application runs entirely in the browser against synthetic data. Nothing else (database, backend, Docker) is needed.

## 1. What to install

| Tool | Version | Needed for | Notes |
|---|---|---|---|
| **Node.js** | **22.15 or later (22.x LTS)** | Everything | Includes npm 10+. 22.15 is the floor because the news sync uses `node --use-system-ca`; the build tools (Vite 8) need 22.12+. Newer 22.x is fine. Check with `node -v`. |
| **npm** | 10 or later | Installing packages | Comes with Node. No yarn / pnpm. |
| **A modern browser** | Current Chrome or Edge (Safari / Firefox work for viewing) | Using the app | The `open:*` helper scripts need Chrome (set `CHROME_PATH` if it is not in the usual place). |
| **Git Bash** (Windows only) | Any recent | Only for the commands marked "bash" below | Ships with Git for Windows. WSL 2 also works. |

Not needed to run the app: Python, Playwright browsers, Android Studio, Java, Docker.

Optional, only for the people who regenerate data or run the full test set:

| Tool | Version | Needed for |
|---|---|---|
| Python | 3.10 or later (3.12 tested) | `npm run sync:customers`, `verify:customers`, `sync:caf-content` and the other `reference/scripts/*.py` (data and workbook generators). Install with `pip install openpyxl lxml pyyaml`. Windows: use the `py` launcher or set `python3` to point at it. |
| Playwright browsers | 1.65 | `npm run test:e2e` only: run `npx playwright install` once. |

## 2. Folder layout (important)

The design system is a separate package, `@vfq-it-stack/dxp-ui`. It is **not** installed by `npm install`. The app packs it from a **sibling folder**, so share both folders side by side:

```
some-folder/
  vfq-dxp-ux-app/            <- this application
  vfq-dxp-ui-library-app/    <- the design-system library (must contain its built dist/ folder)
```

If the library folder is absent, the install falls back to GitHub Packages, which is private and needs `NODE_AUTH_TOKEN` (a GitHub token with `read:packages`). Avoid that route for BAs: send the sibling folder instead.

## 3. First-time setup

Open a terminal in `vfq-dxp-ux-app` (macOS: Terminal; Windows: PowerShell or Git Bash).

```bash
npm install
npm run dev
```

`npm run dev` first checks for the design-system library and installs it from the sibling folder if it is missing, then starts the app at **http://localhost:5181/**. Sign in with a Staff ID from `VFQ12341` to `VFQ12366` and the password `Vodafone@123`.

After every later `npm install` or `npm ci`, the library is removed again (it is installed with `--no-save`); `npm run dev`, `build` and `test` put it back by themselves. To do it by hand: `npm run lib:install`.

## 4. Everyday commands

| Command | Works on | What it does |
|---|---|---|
| `npm run dev` | macOS, Windows | Dev server with hot reload, port 5181 (`PORT` moves it; see below) |
| `npm run view:tablet` / `npm run view:mobile` | macOS, Windows | Tablet and mobile frames at http://localhost:5174/ and :5175/ (run beside `dev`, in another terminal) |
| `npm run build`, `npm run start` | macOS, Windows | Production build, then serve it on port 5173 |
| `npm test`, `npm run lint` | macOS, Windows | Automated tests (about 1,750, about 15 s) and lint |
| `npm run dev:all` | macOS, Git Bash, WSL only | Starts web, tablet and mobile together; uses `&`, which PowerShell and cmd do not understand |

Changing the port: macOS / Git Bash `PORT=6000 npm run dev`; PowerShell `$env:PORT=6000; npm run dev`; cmd `set PORT=6000 && npm run dev`.

## 5. Platform notes

**Windows**
- Use Node 22.15+ from nodejs.org (the installer adds it to PATH); reopen the terminal after installing.
- If PowerShell says "running scripts is disabled", run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- Keep the folder path short (for example `C:\dxp\vfq-dxp-ux-app`): the folder is deep and Windows' 260-character path limit can break `npm install`. Do not unzip into OneDrive / Desktop sync folders (slow, and file-lock errors). Unzip with Windows' "Extract All" or 7-Zip, not a preview tool.
- Both x64 and ARM64 Windows are supported by the locked native packages.

**macOS**
- Intel and Apple Silicon are both supported. No Xcode or Homebrew is required; install Node from nodejs.org or `brew install node@22`.
- The first `npm install` may ask to allow Terminal to access the folder (Documents / Desktop): allow it.

**Both**
- A first `npm install` downloads about 500 MB into `node_modules`; allow roughly 1 GB of free disk and a few minutes.
- The first `npm run dev` compiles on demand: the first page takes 10-30 seconds. Later pages are fast.
- Behind a corporate proxy or TLS-inspecting firewall: set `npm config set proxy` / `https-proxy`, and keep Node 22.15+ (it trusts the machine's certificate store via `--use-system-ca`).
- The sign-in screen's "Latest Updates" are fetched from vodafone.qa when `npm run dev` starts. If that site is unreachable the last saved snapshot is used and nothing fails.
- Sign-in state and drafts are kept in the browser's local storage. The in-app **Clear Cache** button resets them but keeps the sign-in.

## 6. Troubleshooting

| Message | Cause and fix |
|---|---|
| `Can't resolve '.../preset.css'` or the library is not found | The design-system library is not installed: run `npm run lib:install`, and make sure `vfq-dxp-ui-library-app/` (with its `dist/`) sits next to this folder. |
| `... has no dist/: build the library first` | The library folder was shared without `dist/`. In that folder run `npm install` then `npm run build`. |
| `EADDRINUSE` / "another next dev server is already running" | Stop the other terminal's `npm run dev`; only one dev server can run per folder. |
| `Cannot apply unknown utility class` after pulling changes | Delete the `.next` folder and start again. |
| `node: bad option: --use-system-ca` | Node is older than 22.15: upgrade it. |
| Blank page after an upgrade | Click **Clear Cache** in the header, or clear the site's local storage. |
