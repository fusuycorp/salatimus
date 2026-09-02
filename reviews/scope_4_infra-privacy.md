# Scope 4: Infra, Build & Privacy/Docs Audit — Salatimus

**Auditor role**: Infra, Build & Privacy/Docs Auditor
**Scope**: Build/tooling boundary (root + workspace package.json, tsconfig chain, pnpm workspace, PWA manifest) and public privacy/documentation claims (PRIVACY.md, README.md) cross-checked against actual code behavior.
**Method**: Full reads of all target files, `grep -rn` sweeps of `apps/web/src` and `packages/core/src` for network/analytics primitives, and live execution of the declared `lint`/`test` scripts to verify they actually run (not just that they're declared).

---

## Health Score: 7.6 / 10 — Moderate

Rationale: No privacy claim was found to be *factually false* (no hidden analytics, no telemetry SDK, no secret exfiltration, no GPS transmitted to a server — all verified against source). No secrets are committed. This rules out the Critical (<7.0) band. However, the repo has **zero CI**, a **declared `lint` script that is completely non-functional** (fails immediately, uncaught because nothing runs it), and **two undisclosed-but-benign third-party network dependencies** (Quran audio CDN, Google Maps link) that PRIVACY.md does not mention despite the document's "Absolute Privacy Pledge" framing implying an exhaustive disclosure. This matches the rubric's Moderate band exactly ("no CI/test automation despite claims of quality, inconsistent lint/build scripts, undisclosed-but-benign external dependency … not mentioned in PRIVACY.md").

---

## 1. Correctness — declared scripts vs. reality

| Root script (`package.json:6-10`) | Resolves to | Actual result |
| --- | --- | --- |
| `"build": "pnpm -r build"` | `apps/web/package.json:7` `next build` only (packages/core has **no** `build` script) | Works by design: `@salatimus/core` ships raw TS (`main`/`types` → `./src/index.ts`, `package.json:6-7`) and is picked up via `transpilePackages: ['@salatimus/core']` in `apps/web/next.config.js:4` — no separate compile step needed. Not a bug. |
| `"test": "pnpm -r test"` | Only `packages/core/package.json:16` (`tsx --test test/core.test.ts`) declares `test`; `apps/web/package.json` has none | **Passes** — verified live: `Scope: 3 of 4 workspace projects`, `# tests 11 / # pass 11 / # fail 0`. But the **web app (UI layer) has zero automated test coverage** — the recursive `test` silently no-ops for it rather than failing, which masks the gap. |
| `"lint": "pnpm -r lint"` | `apps/web/package.json:9` `next lint` (packages/core has no `lint` script) | **BROKEN.** Verified live: exits 1 with `ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL`. `next lint` is running for the first time ever in this repo (no `.eslintrc*` / `eslint.config.*` found anywhere under `apps/web`) and drops into an interactive "How would you like to configure ESLint?" wizard, which fails non-interactively. **The declared lint script has never successfully run once**, and nothing in the repo would catch this (no CI). |

Citations: `package.json:6-10`, `apps/web/package.json:6-9`, `packages/core/package.json:15-17`.

**tsconfig chain**: `packages/tsconfig/base.json` (target ES2022, strict: true, moduleResolution: bundler) is extended consistently by both `apps/web/tsconfig.json:2` and `packages/core/tsconfig.json:2`, with only app-appropriate overrides (jsx/paths for web; rootDir/outDir/declaration for core). No conflicts found — this part of the tooling boundary is correct.

**PWA manifest wiring**: `apps/web/src/app/manifest.ts` is the Next.js App Router convention file, and Next.js auto-links it (no manual `<link rel="manifest">` needed in `layout.tsx` — confirmed this is not a defect). However, `manifest.ts:14` and `:19` reference `/icon-192.png` and `/icon-512.png`, and **neither file exists**: `apps/web/public/` contains only a `data/` subdirectory. These icons will 404 in production, breaking home-screen installability — a real, verifiable defect in the PWA story the README markets (`README.md:9` badges "Turborepo", offline-first framing).

**README/tooling drift**: `README.md:9,62` markets a "Turborepo" monorepo, but no `turbo.json` exists anywhere and no package.json (root or workspace) declares a `turbo` dependency. Actual orchestration is plain `pnpm -r <script>` (`package.json:7-9`). This is a documentation claim not backed by the actual toolchain.

---

## 2. Robustness — automation

- **No CI**: `.github/workflows` does not exist. All three quality gates (build/test/lint) are entirely manual and ad hoc — which is precisely how the broken `lint` script (§1) went unnoticed.
- **Lockfile**: `pnpm-lock.yaml` is committed, `lockfileVersion: '9.0'` (`pnpm-lock.yaml:1`), consistent with the declared `packageManager: "pnpm@11.23.0"` (`package.json:15`). Dependency ranges in the three package.json files are unpinned caret ranges (`^15.1.7`, `^19.0.0`, etc.) but the lockfile pins exact resolutions — standard and fine.
- **Test coverage asymmetry**: `packages/core` has real, passing unit tests (11/11, `packages/core/package.json:16`); `apps/web` (the entire UI, state management, and privacy-sensitive GPS/localStorage flows) has none.

---

## 3. Performance / PWA — N/A per scope, one flag

- `next.config.js` is minimal and clean: `reactStrictMode: true`, `transpilePackages: ['@salatimus/core']` — no analytics injection, no custom headers, no rewrites to third-party origins.
- Flag: missing manifest icons (§1) undermines the PWA installability that "Offline-First Architecture" (PRIVACY.md §4) implicitly promises for a mobile-first prayer-times app.

---

## 4. Security & Privacy Contract Verification (primary dimension)

### Claims verified TRUE against code

| PRIVACY.md claim | Verification |
| --- | --- |
| "Zero Telemetry" / "no analytics beacons" (PRIVACY.md:22, README.md:19) | `grep -rn "fetch(\|XMLHttpRequest\|navigator.sendBeacon\|new WebSocket\|analytics\|gtag\|posthog\|sentry\|mixpanel" apps/web/src packages/core/src` returns **only** `apps/web/src/components/QuranReader.tsx:63` — a same-origin `fetch('/data/quran/surahs/${surahNum}.json')` for a bundled static asset. No analytics/telemetry SDK of any kind exists in the source tree. |
| "Local-Only GPS … never transmitted to any external server" (PRIVACY.md:23) | `apps/web/src/lib/useSalatimusState.ts:94` calls `navigator.geolocation.getCurrentPosition`; the callback (lines 96-113) resolves the coordinates via `findNearestLocation` from `@salatimus/core` — an in-memory/local lookup, not a network call. Coordinates never leave the function scope except into local React state and `localStorage` (line 74). **Confirmed true**, with one caveat below (MosqueFinder). |
| "No Third-Party Trackers" (PRIVACY.md:24) | No Google Analytics/Meta Pixel/cookie code found anywhere in `apps/web/src` or `packages/core/src`. |
| "Local Storage" for preferences/Tasbih (PRIVACY.md:25) | `apps/web/src/lib/useSalatimusState.ts:41,74` and `apps/web/src/components/KazaTracker.tsx` use `localStorage` exclusively; no server sync path exists. |
| No committed secrets / `.env` | `git ls-files \| grep -i env` returns only `apps/web/next-env.d.ts` (an auto-generated TS ambient-types file, not a secret). `.gitignore:16-17` excludes `.env` and `.env*.local`. |

### Claims NOT fully substantiated / undisclosed data flows (Moderate-severity)

1. **Quran audio streams to a third-party CDN, undisclosed in PRIVACY.md.**
   `packages/core/src/quran/audio.ts:8,14,20,26` hardcodes `audioBaseUrl: 'https://everyayah.com/data/...'` for all four reciters. `apps/web/src/components/QuranReader.tsx:130` sets `audioRef.current.src = audioUrl`, so every ayah playback makes a direct, unproxied HTTP(S) request to `everyayah.com`, which by nature of HTTP will see the requester's IP address, User-Agent, and exactly which Surah/Ayah/reciter was requested — a form of usage signal by the CDN operator, outside Salatimus's control. This is disclosed in **README.md:41,131** ("Continuous verse-by-verse audio playback via EveryAyah 128kbps streaming CDN") but **never mentioned in PRIVACY.md**, whose Covenant claims "Zero Data Collection & Zero Tracking" and an Offline-First pillar stating "you can disconnect from the internet entirely and the app will continue to provide accurate prayer schedules **and functionality**" (PRIVACY.md:29) — audio recitation is a real, advertised feature that silently requires the internet and a named third party. This is the textbook "undisclosed-but-benign external dependency (e.g. font/audio CDN) not mentioned in PRIVACY.md" the rubric calls out for the Moderate band.

2. **"Nearby Mosques" opens a Google Maps URL containing a location-derived string, undisclosed in PRIVACY.md.**
   `apps/web/src/components/MosqueFinder.tsx:16`: `` `https://www.google.com/maps/search/?api=1&query=mosque+in+${encodeURIComponent(location.name + ', ' + location.countryName)}` `` and `:75` (mosque name variant), both opened via user-initiated `<a target="_blank">` clicks (lines 41-51, 74-82). The in-code comment at line 15 ("Privacy-First: Query by city name instead of sending exact private coordinates") shows this was a deliberate mitigation, and it is a reasonable one — no raw GPS coordinates are sent, and the request only fires on an explicit user tap, not automatically. Still, it **is** a location-derived data flow to Google that PRIVACY.md's summary table (line 37: "GPS / Location Data … Shared with Anyone? ❌ Never") does not carve out, and PRIVACY.md never names Google Maps anywhere. A user relying on the literal wording of the pledge would not expect their resolved city name to ever reach a third party.

No evidence was found of exact GPS coordinates, personal identifiers, or Quran/Tasbih usage habits being transmitted anywhere — the "hidden analytics" / "GPS actually sent somewhere" Critical-band scenario is **not present**.

---

## Top Findings (ranked)

1. **[Moderate — Correctness/Robustness] `lint` script is completely non-functional.** `package.json:9` → `apps/web/package.json:9` `next lint` fails every time (verified: exit 1, `ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL`) because no ESLint config was ever created and there is no CI to catch it. Effectively the repo has never been linted.
2. **[Moderate — Privacy disclosure] Quran audio playback silently contacts `everyayah.com`** (`packages/core/src/quran/audio.ts:8,14,20,26`, wired at `apps/web/src/components/QuranReader.tsx:130`) — a real external network dependency not disclosed anywhere in PRIVACY.md, and in tension with the document's Offline-First and Zero-Data-Collection framing.
3. **[Moderate — Privacy disclosure] "Nearby Mosques" opens Google Maps with a location-derived query string** (`apps/web/src/components/MosqueFinder.tsx:16,75`) — benign and user-initiated, city-level only, but an undisclosed third party relative to PRIVACY.md's "Shared with Anyone? Never" table row for location data.
4. **[Minor/Moderate — Correctness] Broken PWA manifest icons.** `apps/web/src/app/manifest.ts:14,19` reference `/icon-192.png` and `/icon-512.png`; `apps/web/public/` has no such files (only `public/data/`) — installability is broken in production.
5. **[Minor — Docs drift] README markets "Turborepo"** (`README.md:9,62`) with no `turbo.json` or `turbo` dependency anywhere in the repo; actual orchestration is plain `pnpm -r`.
6. **[Minor — Robustness] No CI at all** (`.github/workflows` absent) and no test coverage for the entire `apps/web` layer (only `packages/core` has tests, 11/11 passing, verified live).

---

## Actionable Remediations

1. Run `npx next lint` interactively once to generate `apps/web/.eslintrc.json` (or migrate to ESLint 9 flat config per the deprecation notice: `next-lint-to-eslint-cli`), then re-verify `pnpm -r lint` exits 0. Add a CI workflow (`.github/workflows/ci.yml`) running `pnpm install --frozen-lockfile`, `pnpm -r lint`, `pnpm -r test`, `pnpm -r build` on every PR, so a regression like #1 above cannot land silently again.
2. Add a "Third-Party Services" / "Network Exceptions" section to PRIVACY.md explicitly naming: (a) `everyayah.com` for on-demand audio streaming (state clearly this requires internet, unlike the rest of the app, and what it can see — IP/UA per request), and (b) Google Maps for the optional "Nearby Mosques" link-out (state it sends only the resolved city/country name, never raw GPS, and only on explicit tap). This closes the disclosure gap without requiring any code change.
3. Add the two missing PWA icon files (`apps/web/public/icon-192.png`, `icon-512.png`) referenced by `manifest.ts:14,19`, or update the manifest to point at whatever icon assets actually exist.
4. Either add `turbo.json` + the `turbo` dependency to genuinely adopt Turborepo, or remove the "Turborepo" claims from `README.md:9,62` to match the actual `pnpm -r` based tooling.
5. Add at least a minimal test for `apps/web`'s privacy-critical paths (`useSalatimusState.ts` localStorage round-trip, GPS-to-local-lookup flow) so the recursive `test` script isn't silently a no-op for the app that actually touches user location data.

---

## Files Read / Grepped (for traceability)

- `/home/devhax/projects/fusuycorp/salatimus/package.json`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/package.json`
- `/home/devhax/projects/fusuycorp/salatimus/packages/core/package.json`
- `/home/devhax/projects/fusuycorp/salatimus/packages/tsconfig/package.json`
- `/home/devhax/projects/fusuycorp/salatimus/packages/tsconfig/base.json`
- `/home/devhax/projects/fusuycorp/salatimus/pnpm-workspace.yaml`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/tsconfig.json`
- `/home/devhax/projects/fusuycorp/salatimus/packages/core/tsconfig.json`
- `/home/devhax/projects/fusuycorp/salatimus/PRIVACY.md`
- `/home/devhax/projects/fusuycorp/salatimus/README.md`
- `/home/devhax/projects/fusuycorp/salatimus/LICENSE`
- `/home/devhax/projects/fusuycorp/salatimus/.gitignore`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/next.config.js`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/src/app/manifest.ts`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/src/app/layout.tsx`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/src/app/globals.css`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/src/components/QuranReader.tsx`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/src/components/MosqueFinder.tsx`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/src/lib/useSalatimusState.ts`
- `/home/devhax/projects/fusuycorp/salatimus/packages/core/src/quran/audio.ts`
- `/home/devhax/projects/fusuycorp/salatimus/apps/web/tailwind.config.ts`
- Live execution: `pnpm -r lint` (exit 1), `pnpm -r test` (exit 0, 11/11 pass)
- Verified absent: `.github/workflows`, `turbo.json`, `.eslintrc*`/`eslint.config.*`, `apps/web/public/icon-*.png`, any tracked `.env` file
