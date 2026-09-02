# Salatimus — Cross-Boundary Seam & Interface Audit

Scope: seams and contract interfaces between `packages/core` and `apps/web` only.
Internal logic of any one module is explicitly out of scope (covered by parallel auditors).

**Health Score: 6.5 / 10 (Moderate-to-Critical)**

One documented privacy/data invariant is directly contradicted by code (Critical, caps score below 7.0).
Everything else on the seam is either clean (public API contract, tsconfig chain) or Moderate/Minor drift risk
with no active corruption today.

---

## 1. Core Package API Contract vs Web Consumption — **Exemplary (no drift found)**

- `packages/core/src/index.ts:1-10` re-exports the entire public surface via `export * from` across
  `types`, `qibla/index`, `calendar/index`, `tasbih/index`, `quran/index`, `geo/index`,
  `prayer-engine/index`, `i18n/index`, `kaza/index`, `adhkar/index`.
- Verified all 14 files in `apps/web/src` that import from `@salatimus/core` do so **only** via the
  package root — a full-tree grep for `@salatimus/core/<path>` deep imports returned zero matches.
- Cross-referenced every named import used in `apps/web/src` (37 distinct symbols: `ALL_LOCATIONS`,
  `AUTHENTIC_ADHKAR`, `AdhkarItem`, `AsrJuristic`, `Ayah`, `CalculationAuthority`, `DEFAULT_KAZA_DEBT`,
  `DEFAULT_LOCATION`, `DHIKR_PRESETS`, `DhikrItem`, `INDONESIA_CITIES`, `INTERNATIONAL_CITIES`,
  `ISLAMIC_EVENTS`, `KazaDebt`, `LocationInfo`, `MALAYSIA_ZONES`, `PrayerName`, `PrayerTimesResult`,
  `RECITERS`, `SURAHS`, `SupportedLanguage`, `SurahMeta`, `TURKEY_PROVINCES`,
  `calculateInitialKazaDebt`, `calculatePrayerCountdown`, `estimateKazaCompletion`,
  `findNearestLocation`, `getAyahAudioUrl`, `getHijriDate`, `getLocationById`,
  `getMonthlyPrayerTimes`, `getPrayerTimes`, `getQiblaInfo`, `getTranslation`, `getUpcomingEvents`,
  `getVersesForSurah`, `searchLocations`, `searchSurahs`) against the actual exported surface — every
  one resolves to a real `export` inside the chain (e.g. `getQiblaInfo` at
  `packages/core/src/qibla/index.ts:58`, imported at
  `apps/web/src/components/QiblaCompass.tsx:4`). No broken/orphaned import.
- `apps/web/src/lib/useSalatimusState.ts:17-23`'s local `SavedState` interface does **not** duplicate
  any core type — it's a local persistence envelope whose fields (`locationId`, `customLocation`,
  `authority`, `asrJuristic`, `language`) are all typed by importing the real core types
  (`LocationInfo`, `CalculationAuthority`, `AsrJuristic`, `SupportedLanguage` at
  `useSalatimusState.ts:5-8`). No silent divergence.

### Sub-finding — Minor: duplicate `AppTab` union type (no core source of truth)
- `apps/web/src/lib/useSalatimusState.ts:25`:
  `export type AppTab = 'times' | 'qibla' | 'quran' | 'adhkar' | 'kaza' | 'tasbih' | 'calendar' | 'mosques';`
- `apps/web/src/components/BottomNav.tsx:18`:
  `export type AppTab = 'times' | 'calendar' | 'quran' | 'qibla' | 'adhkar' | 'kaza' | 'tasbih' | 'mosques';`
- Same 8-member literal set today (only reordered), so no active runtime mismatch, and
  `apps/web/src/app/page.tsx` never imports either `AppTab` explicitly — it just passes the hook's
  inferred value into `NavigationTabs`'s prop, so TypeScript's structural typing silently accepts it.
  But there is no single source of truth (not declared in `packages/core/src/types.ts`, and neither
  file imports the other's `AppTab`). Adding a new tab literal to one file and forgetting the other
  would only be caught by TS at the exact call sites where the mismatched member is used — not at
  either type's declaration.
- **Verdict: Minor (9.5 zone in isolation)** — cosmetic duplication, not yet a real drift.

---

## 2. Quran Data Duplication Contract — **Moderate (data duplication, no drift-detection mechanism)**

- `packages/core/scripts/generate-quran.ts:88-90` computes two output directories:
  `webOutputDir = apps/web/public/data/quran/surahs` and
  `coreOutputDir = packages/core/data/quran/surahs`.
- `generate-quran.ts:109-110` writes the *same* `jsonStr` to both paths in one loop pass — so at
  generation time the two trees are guaranteed identical.
- **But the skip-check only inspects one side**: `generate-quran.ts:98-99`
  (`if (fs.existsSync(targetFile)) { ...skip... }`) only checks `targetFile = webOutputDir/<n>.json`.
  If the `packages/core/data` copy is ever manually edited, deleted, or regenerated out of band, the
  script will silently skip re-syncing it as long as the web copy still exists — there is no
  checksum/diff step and no CI check enforcing parity.
- Runtime consumption confirms only **one** of the two copies is ever read:
  - `apps/web/src/components/QuranReader.tsx:63`: `fetch(`/data/quran/surahs/${surahNum}.json`)` —
    resolves via Next.js's `public/` convention to `apps/web/public/data/quran/surahs/*.json`.
  - `packages/core/src/quran/index.ts:1-2,140-142` never reads `packages/core/data` at all — its only
    in-memory data source is `SAMPLE_VERSES` from `packages/core/src/quran/sample-verses.ts` (496
    lines, a small fallback subset used by `getVersesForSurah`, invoked as `QuranReader.tsx:89`'s
    `.catch()` fallback when the fetch fails).
  - `packages/core/data/quran/surahs/*.json` (114 files) is therefore never imported/read by any
    runtime code path in either package — it exists purely as a duplicate build artifact.
- Verified current parity by content hash across the full 114-file sets:
  `md5sum` of every file in `packages/core/data/quran/surahs/` vs
  `apps/web/public/data/quran/surahs/` — **all 114 checksums match** (spot-checked 1.json, 2.json,
  36.json with structural JSON diff too — byte-identical). So there is no drift *today*.
- **Verdict: Moderate** — single source of truth is violated (two trees, one dead), and the generation
  script's asymmetric skip-check means a future edit could silently desync `packages/core/data`
  without any build/test failure to catch it.
- **Remediation**: delete `packages/core/data/quran/surahs` entirely (it is git-tracked dead weight,
  114 unused JSON files) and have `generate-quran.ts` write only to `apps/web/public/data/quran/surahs`
  — or, if `packages/core/data` is meant as a package-portable Quran dataset for future non-web
  consumers, make it the *only* write target and have `apps/web` build-copy from it instead of vice
  versa, with a `diff -q` CI check to make drift a hard failure rather than a silent possibility.

---

## 3. Configuration Seam

### tsconfig — **Exemplary**
- `packages/tsconfig/base.json:1-16` sets the shared compiler baseline
  (`moduleResolution: "bundler"`, `strict: true`, `target: "ES2022"`, etc.).
- `apps/web/tsconfig.json:2`: `"extends": "@salatimus/tsconfig/base.json"` — adds only Next-specific
  overrides (`jsx: "preserve"`, `plugins: [{name:"next"}]`, `paths: {"@/*": ["./src/*"]}`,
  `incremental: true`).
- `packages/core/tsconfig.json:2`: `"extends": "@salatimus/tsconfig/base.json"` — adds only
  package-build overrides (`rootDir: "src"`, `outDir: "dist"`, `declaration: true`).
- Both extend the same base consistently; no compiler-option divergence that would cause the two
  packages to type-check under different rules.

### Package resolution — **Moderate (works only via monorepo/bundler accident)**
- `packages/core/package.json:6-13`:
  ```json
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "exports": { ".": { "types": "./src/index.ts", "import": "./src/index.ts", "default": "./src/index.ts" } }
  ```
  This points `main`/`types`/`exports` directly at **raw, untranspiled TypeScript source** — not at
  `packages/core/dist` (which does exist locally at `packages/core/dist/index.js` /
  `packages/core/dist/index.d.ts` but is gitignored — `.gitignore:8` — untracked, unreferenced by
  `package.json`, and there is no `build` script in `packages/core/package.json:15-17` to produce it
  as part of any workflow — it is stale local cruft from a manual `tsc` run, not part of the contract).
- This only resolves today because of three cooperating monorepo-specific mechanisms:
  1. `pnpm-workspace.yaml:1-3` links `packages/*` as workspace packages, and
     `apps/web/node_modules/@salatimus/core` is a **symlink** to `../../../../packages/core`
     (verified via `ls -la`).
  2. `packages/tsconfig/base.json:7`: `"moduleResolution": "bundler"` — a resolution mode that
     assumes a bundler will handle `.ts` extensions directly (not valid for plain Node `require`/`import`
     resolution or most off-the-shelf bundler configs targeting `node_modules`).
  3. `apps/web/next.config.mjs:4`: `transpilePackages: ['@salatimus/core']` — explicitly tells Next.js
     to run this one workspace package's raw TS source through its own build pipeline, which Next
     does **not** do for ordinary `node_modules` dependencies by default.
- **If `@salatimus/core` were published to npm and installed as a normal dependency** in a project that
  is not Next.js (or a Next.js app that didn't add it to `transpilePackages`), resolution would fail:
  plain Node.js cannot execute a `.ts` entry point, and most bundlers skip transpiling `node_modules`
  by default. The package as configured is not actually publishable/consumable outside this exact
  monorepo + Next.js pairing.
- **Verdict: Moderate** — matches rubric's "package resolution that only works by monorepo accident."
  This is fine as an internal workspace-only package (`"private": true` is set at
  `packages/core/package.json:4`, so there's no current intent to publish), but the `main`/`types`/
  `exports` fields as written would mislead anyone who later tries to `pnpm publish` it or extract it
  into its own repo.

---

## 4. Invariant Contracts — Privacy Pledge vs Runtime Reality

### CRITICAL — Tasbih counter is documented as persisted but is never saved
- `PRIVACY.md:40` (Privacy Policy Summary table):
  `| **Tasbih & Dhikr Counts**| ❌ No | Saved locally in your device's browser storage | ❌ Never |`
- `PRIVACY.md:25` also states generally: *"Your preferences, selected city, prayer method, and Tasbih
  counts are stored strictly inside your own device's browser `localStorage` / `IndexedDB`."*
- Actual code — `apps/web/src/components/TasbihCounter.tsx:19-26`:
  ```ts
  export function TasbihCounter({ language }: TasbihCounterProps) {
    const t = getTranslation(language);
    const [selectedDhikr, setSelectedDhikr] = useState<DhikrItem>(DHIKR_PRESETS[0]);
    const [count, setCount] = useState<number>(0);
    const [laps, setLaps] = useState<number>(0);
    const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
    const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(true);
  ```
  A full-file read of `TasbihCounter.tsx` (242 lines) and a repo-wide grep for
  `localStorage|indexedDB|IndexedDB` in `apps/web/src` (matches only in
  `useSalatimusState.ts:41,74` and `KazaTracker.tsx:36,51`) confirms there is **no persistence code
  anywhere in `TasbihCounter.tsx`**. `count`, `laps`, `selectedDhikr`, `soundEnabled`, and
  `vibrateEnabled` are plain `useState` with no `useEffect` reading/writing `localStorage`. A page
  reload silently resets the Tasbih tally to zero.
- This is exactly the rubric's Critical case: *"a documented privacy invariant that is contradicted by
  code."* The PRIVACY.md table is not vague marketing — it is a specific, itemized claim
  ("Tasbih & Dhikr Counts ... Saved locally") that the shipped code does not implement.
- **Remediation**: either (a) add a `localStorage` read/write pair to `TasbihCounter.tsx` mirroring
  the pattern already used in `KazaTracker.tsx:34-44,47-57` (own namespaced key, e.g.
  `salatimus_tasbih_state`, guarded by `try/catch`), or (b) correct `PRIVACY.md:25,40` to state that
  Tasbih counts are session-only and reset on reload, if that is the intended behavior. Silently
  shipping code that contradicts a written privacy claim is the highest-severity finding in this audit.

### MINOR — IndexedDB is claimed but never used
- `PRIVACY.md:25` names both `localStorage` **and** `IndexedDB` as storage mechanisms.
- Grep across all of `apps/web/src` for `indexedDB`/`IndexedDB` returns zero matches. Only
  `localStorage` is used, in `useSalatimusState.ts:41,74` and `KazaTracker.tsx:36,51`.
- Not a data-loss or false-negative privacy claim (both are equally local/on-device), but it is a
  factually inaccurate seam between documentation and implementation — the app is simpler than
  documented, not more invasive. **Verdict: Minor.**

### MINOR — undisclosed third-party audio host for the Quran recitation feature
- `PRIVACY.md:24`: *"No Third-Party Trackers: Salatimus contains zero Google Analytics, zero Meta
  Pixel, zero marketing cookies, and zero advertising SDKs."* `PRIVACY.md:27-29` further pledges an
  "Offline-First Architecture" where the app "will continue to provide accurate prayer schedules and
  functionality" once loaded offline.
- `packages/core/src/quran/audio.ts:3-28` (`RECITERS` array) hardcodes four reciter audio base URLs,
  all pointing at the third-party CDN `everyayah.com` (e.g. line 8:
  `audioBaseUrl: 'https://everyayah.com/data/Alafasy_128kbps'`), and
  `packages/core/src/quran/audio.ts:30-35` (`getAyahAudioUrl`) builds the final per-ayah MP3 URL from
  it. `apps/web/src/components/QuranReader.tsx:123,130` calls this to set `audioRef.current.src`
  directly to the external URL and play it — a real outbound network request to a third party every
  time a user taps Play on an ayah.
- `everyayah.com` is not a tracker/analytics vendor (it just serves static audio files, a normal
  pattern for this feature), and the offline claim is scoped to "prayer schedules," not audio
  recitation, so this does not technically contradict either sentence. But given the document's
  "Absolute Privacy Pledge" framing and its own itemized "Shared with Anyone? Never" table
  (`PRIVACY.md:35-41`), a user reading only PRIVACY.md would have no way to know that using the
  flagship Quran feature's audio playback silently makes requests to `everyayah.com`. **Verdict:
  Minor documentation gap** — recommend adding one line to PRIVACY.md disclosing that ayah audio
  streams from `everyayah.com` and that this is the one feature requiring network access.

---

## 5. LocalStorage Schema Versioning Seam

- Confirmed the three stateful components use **three independent, non-colliding keys** — there is
  no shared blob and therefore no risk of one component's write silently clobbering another's field:
  - `apps/web/src/lib/useSalatimusState.ts:15`: `const STORAGE_KEY = 'salatimus_settings_v1';` — holds
    `locationId`, `customLocation`, `authority`, `asrJuristic`, `language`
    (`useSalatimusState.ts:17-23,67-73`).
  - `apps/web/src/components/KazaTracker.tsx:36,51`: hardcoded literal `'salatimus_kaza_debt'` — holds
    the full `KazaDebt` shape (`packages/core/src/kaza/index.ts:1-11`).
  - `apps/web/src/components/TasbihCounter.tsx`: no key at all (see Section 4 Critical finding).
  - `apps/web/src/components/SettingsModal.tsx` does not touch `localStorage` directly — it is a pure
    controlled component receiving `authority`/`asrJuristic`/`language` as props from
    `useSalatimusState` (`SettingsModal.tsx:12-19`), so there is no separate write path to conflict
    with `useSalatimusState`'s own save effect.
- **Versioning**: only `useSalatimusState`'s key carries a version marker, and only in the *key name*
  (`_v1` suffix) — there is no `version` field inside the `SavedState` payload itself
  (`useSalatimusState.ts:17-23`) and no migration function anywhere in the codebase. A future schema
  change would presumably bump the key to `_v2`, which avoids corrupting old data but also means old
  data is simply abandoned (orphaned key, no migration, no cleanup) rather than upgraded.
- `KazaTracker.tsx:36-44`'s hardcoded key has no version suffix or in-payload version field at all,
  and reads it with **zero shape validation**: `setDebt(JSON.parse(saved))` (`KazaTracker.tsx:38`)
  trusts the parsed JSON to already match `KazaDebt` — if a future release adds/renames a `KazaDebt`
  field, old localStorage data would silently produce `undefined` for the new field, and downstream
  arithmetic in `estimateKazaCompletion` (`packages/core/src/kaza/index.ts:53,56`) or
  `handleAdjust` (`KazaTracker.tsx:59-65`, `Math.max(0, prev[field] + delta)`) would silently compute
  `NaN` rather than failing loudly or migrating.
- **Verdict: Minor** — no active field-mismatch/clobbering today because the keys don't overlap, but
  the missing in-payload version field and unchecked `JSON.parse` cast are exactly the rubric's
  "missing but harmless version field" case, one release away from becoming a real bug.

---

## Summary Table

| Seam | Verdict | Severity |
|---|---|---|
| Core public API surface vs web imports | No drift — every import resolves, no deep-path bypass | Exemplary |
| `AppTab` type duplication (useSalatimusState.ts:25 vs BottomNav.tsx:18) | Duplicate definition, same values today | Minor |
| Quran JSON duplication (packages/core/data vs apps/web/public/data) | Byte-identical today, no drift detection, one copy is dead code | Moderate |
| tsconfig extends chain | Consistent | Exemplary |
| `packages/core` package.json main/types/exports → raw `.ts` | Works only via pnpm symlink + Next transpilePackages | Moderate |
| PRIVACY.md Tasbih persistence claim vs TasbihCounter.tsx | Claim is false — no persistence code exists | **Critical** |
| PRIVACY.md IndexedDB claim vs code (localStorage only) | Overclaims a mechanism not used | Minor |
| PRIVACY.md silence on everyayah.com audio CDN | Undisclosed third-party network dependency | Minor |
| localStorage key namespacing across components | No collision, no shared-blob clobbering | Exemplary |
| localStorage schema versioning | No in-payload version field, unchecked JSON.parse cast | Minor |

---

## Actionable Remediations (priority order)

1. **Fix or re-document the Tasbih persistence claim** — add `localStorage` read/write to
   `apps/web/src/components/TasbihCounter.tsx` (mirror `KazaTracker.tsx:34-44,47-57`'s pattern) or
   correct `PRIVACY.md:25,40` to stop claiming Tasbih counts are saved.
2. **Delete the orphaned `packages/core/data/quran/surahs` tree** (114 unused JSON files, confirmed
   byte-identical to `apps/web/public/data/quran/surahs` but never read at runtime) and fix
   `generate-quran.ts:98-99`'s skip-check to guard against future desync, or add a CI `diff -qr` check
   between the two trees if both must be kept.
3. **Consolidate `AppTab`** into a single declaration — either promote it into
   `packages/core/src/types.ts` (if it's considered a cross-cutting domain concept) or have
   `BottomNav.tsx` import the type from `useSalatimusState.ts` instead of redeclaring it.
4. **Add a `version` field inside `SavedState` and `KazaDebt`'s persisted payload**, and validate
   shape on `JSON.parse` in `KazaTracker.tsx:38` before trusting it, so a future field
   add/rename degrades gracefully instead of silently producing `NaN`.
5. **Disclose the `everyayah.com` audio dependency** in PRIVACY.md, and correct the IndexedDB mention
   to reflect that only `localStorage` is currently used.
6. **Decide the intent of `packages/core/package.json`'s `main`/`types`/`exports`** — if the package is
   permanently workspace-internal (it is already `"private": true`), this is acceptable as-is; if
   there's any future intent to publish or extract it, point these fields at a real `dist/` build
   output and wire up the missing `build` script.
