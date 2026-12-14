# Building the Android app (static export)

The app is a browser-only front-end, so it can be wrapped as an Android app (Capacitor) that runs from files on the device with no server.
The first step is a **static export**: plain HTML, JavaScript and data in `out/`.

```bash
npm run build:apk      # type-checks, then APK_EXPORT=1 next build  ->  out/
```

What the export setting (`APK_EXPORT=1`, in `next.config.mjs`) changes - nothing else, and no other build is affected:

- `output: 'export'` and `trailingSlash: true`: every page is a file (`/customer/CUST-1001/index.html`).
- The three old-address redirects are left out (a static export has no server to redirect).
- `app/exportParams.ts` lists the pages whose address carries an id or a name - customers, billing profiles, tasks, journey categories, catalogued screens - so each is written
  out ahead of time from the demo data and the route / journey catalogues. Outside the export those lists are empty.

## Then wrap `out/` with Capacitor (the `dxp-apk` skill does this on a copy of the project)

- `capacitor.config.ts` (project root; `npx cap init` writes it, and it now also holds `server.androidScheme: "https"`): app id `com.wipro.vfqdxpapp`, name "Vodafone DXP", `webDir: "out"`.
  `npm install --no-save @capacitor/core @capacitor/cli @capacitor/android`, then **`npm run lib:install`** (a plain npm install removes the design-system library), then `npx cap add android` and `npx cap sync android`.
- It sets no orientation: the screen rotates unless the generated manifest adds a lock (see below).
- **Orientation:** do not set `android:screenOrientation` on the main activity (or use `fullSensor`), so the app rotates. The skill's default is `landscape` / `sensorLandscape`, which locks it.
- Build: `cd android && ./gradlew assembleDebug` -> `android/app/build/outputs/apk/debug/app-debug.apk`. Needs JDK 21 and the Android SDK (`JAVA_HOME`, `ANDROID_HOME`).

## Known limits of the export

- **Ids created while using the app** (a new customer, a new task) have no pre-built page. Opening one by address from outside the app (not by clicking inside it) will not find a file. Clicking inside the app is the supported way.
- **Fonts:** the Figtree font is loaded from Google Fonts, so with no internet the app falls back to the system font. Self-host the font files in `public/` for an identical look offline.
- **Cannot be built in the Claude sandbox:** Next's CSS step opens a local port, which the sandbox refuses. Run `npm run build:apk` in your own terminal.
- The export has not been run end to end yet; check `out/` and open it (for example `npx serve out`) before wrapping it.
