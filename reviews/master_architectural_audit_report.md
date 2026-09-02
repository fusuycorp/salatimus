# Salatimus — Master Architectural Boundaries & Scopes Audit

Date: 2026-09-02
Method: `boundary-review` protocol — 4 horizontal scope auditors + 1 cross-boundary seam auditor, run in parallel, standardized severity rubric (Critical <7.0 / Moderate 7.0–8.4 / Minor 8.5–9.4 / Exemplary 9.5–10.0).
Full per-scope reports: `reviews/scope_1_prayer-core.md`, `reviews/scope_2_content-data.md`, `reviews/scope_3_web-ui.md`, `reviews/scope_4_infra-privacy.md`, `reviews/scope_seams.md`.

## Executive Scorecard

| Scope | Health Score | Band |
|---|---|---|
| 1. Prayer & Astronomical Core Engine | 6.4 / 10 | **Critical** |
| 2. Content, i18n & Data Core | 6.2 / 10 | **Critical** |
| 3. Web App UI, State & Sensors | 7.6 / 10 | Moderate |
| 4. Infra, Build & Privacy/Docs | 7.6 / 10 | Moderate |
| Seams (cross-boundary contracts) | 6.5 / 10 | **Critical** (capped by one false privacy claim) |
| **Composite (simple average)** | **6.9 / 10** | **Critical** |

Three of five scopes land in the Critical band. None involve RCE/XSS/injection — this codebase has no server and no `dangerouslySetInnerHTML` anywhere (verified). The Critical designations are all **silent-wrong-output** and **false-documented-invariant** failures: wrong religious dates/times shown with no error, sacred text rendered blank, and a specific line-item privacy claim that the code does not implement.

---

## P1 — Fix First (Critical: silent wrong output, false privacy claim, data loss)

| # | Finding | Location | Source |
|---|---|---|---|
| 1 | **100% of English Quran translations are empty strings** (6,236/6,236 verses) — wrong `resource_id: 131` in the generator; API has no such id. Renders as a blank line under every verse for English readers. | `packages/core/scripts/generate-quran.ts:57` → `apps/web/src/components/QuranReader.tsx:80,437` | scope_2 |
| 2 | **PRIVACY.md explicitly claims Tasbih counts are saved locally; `TasbihCounter.tsx` has zero persistence code.** Every reload/tab-switch silently zeroes the counter. Documented invariant contradicted by shipped code. | `PRIVACY.md:25,40` vs `apps/web/src/components/TasbihCounter.tsx` (whole file) | scope_3, scope_seams |
| 3 | **Hijri calendar drifts a full day at real month boundaries** (verified: reports 2025-02-28 as "1 Ramadan 1446"; actual start was 2025-03-01) — averaged-division heuristic instead of the tabular Islamic calendar algorithm. Silently mis-drives Ramadan/Eid displays and `getUpcomingEvents`. | `packages/core/src/calendar/index.ts:66-132` | scope_1 |
| 4 | **Countdown's displayed "next prayer" label desyncs from its own countdown target every night during the Isha window** — label shows today's Fajr time (off by minutes normally, off by exactly 1 hour on DST nights) while the ring counts to a different `+24h`-patched timestamp. The correct fix pattern already exists elsewhere in the same file (`astronomical.ts:116-120`) but wasn't reused. | `packages/core/src/prayer-engine/countdown.ts:42-53` → `apps/web/src/components/PrayerDashboard.tsx:110` | scope_1 |
| 5 | **Single-day prayer time calculation uses the device's local timezone to determine "which day," not the selected location's timezone** — plausible full-day-wrong prayer times for the app's own first-class diaspora use case (Turkey/Indonesia/Malaysia users checking times in other regions), especially near midnight. `getMonthlyPrayerTimes` already defends against this; the single-day path doesn't. | `packages/core/src/prayer-engine/astronomical.ts:80,95`; `packages/core/src/prayer-engine/index.ts:12-26` | scope_1 |

## P2 — Fix Next (Moderate: robustness, invariant drift, undisclosed data flows)

| # | Finding | Location | Source |
|---|---|---|---|
| 6 | `KazaTracker` does a raw unvalidated `JSON.parse` against localStorage with no merge against `DEFAULT_KAZA_DEBT` — a partial/legacy payload silently produces `NaN` in kaza-debt arithmetic. | `apps/web/src/components/KazaTracker.tsx:34-44` | scope_3, scope_seams |
| 7 | `PrayerDashboard`'s memoization key for prayer times/Hijri date is derived via `toISOString()` (UTC day), not the location's local day — stale data shown for hours after local midnight in all of the app's core markets (UTC+3 to +9). | `apps/web/src/components/PrayerDashboard.tsx:58-66` | scope_3 |
| 8 | Malay-language users are always shown the Indonesian Quran translation; the distinct Malay translation is fetched, stored, and never read. | `apps/web/src/components/QuranReader.tsx:79,435-437` | scope_2 |
| 9 | Quran JSON data is duplicated across two git-tracked directories (~11.8 MB total); only one is ever read at runtime, the other is dead weight, and the generator's skip-check only guards one side — future edits can silently desync them. | `packages/core/data/quran/surahs/*` vs `apps/web/public/data/quran/surahs/*`; skip-check at `packages/core/scripts/generate-quran.ts:98-99` | scope_2, scope_seams |
| 10 | High-latitude prayer calculation rule is hardcoded (`TwilightAngle`) for every location regardless of latitude, contradicting the `adhan` library's own recommendation; the `HighLatitudeRule` type exists but is fully dead code. Affects shipped cities above 48°N (Berlin, Amsterdam, Vienna, Paris, Brussels, London) under the Diyanet authority. | `packages/core/src/prayer-engine/astronomical.ts:92`; `packages/core/src/types.ts:7` | scope_1 |
| 11 | Switching Surah in the Quran reader doesn't pause the currently-playing `<audio>` element — the previous ayah keeps playing silently in the background while the UI shows nothing as playing. | `apps/web/src/components/QuranReader.tsx:289-295` | scope_3 |
| 12 | The repo's `lint` script has never successfully run once (`next lint`, no ESLint config ever generated, fails non-interactively) and there is no CI of any kind to catch it or run tests/build on PRs. `apps/web` also has zero automated test coverage (only `packages/core` has tests, 11/11 passing). | `package.json:9` → `apps/web/package.json:9`; `.github/workflows` absent | scope_4 |
| 13 | Two real-but-benign third-party network dependencies are undisclosed in PRIVACY.md despite its "Absolute Privacy Pledge" framing: Quran ayah audio streams from `everyayah.com` on every play, and "Nearby Mosques" opens a Google Maps URL containing the resolved city/country name. | `packages/core/src/quran/audio.ts:8,14,20,26`; `apps/web/src/components/MosqueFinder.tsx:16,75` | scope_4, scope_seams |
| 14 | `packages/core`'s `package.json` points `main`/`types`/`exports` at raw `.ts` source; this only resolves via a cooperating pnpm workspace symlink + Next's `transpilePackages` — it is not actually publishable/consumable outside this exact monorepo setup (currently harmless since the package is `private: true`). | `packages/core/package.json:6-13` | scope_seams |
| 15 | `AdhkarItem`/`DhikrItem` content types have no Arabic or Malay fields at all; Arabic- and Malay-selecting users silently see English adhkar/tasbih text with no indication of a fallback. | `packages/core/src/types.ts`; `apps/web/src/components/AdhkarView.tsx:156,200`, `TasbihCounter.tsx:139,145,225` | scope_2 |

## P3 — Polish (Minor: docs drift, dead code, missing niceties)

- Broken PWA manifest icons (`/icon-192.png`, `/icon-512.png` referenced, neither file exists) — breaks home-screen installability. `apps/web/src/app/manifest.ts:14,19`
- README markets "Turborepo" with no `turbo.json`/dependency anywhere; actual orchestration is plain `pnpm -r`. `README.md:9,62`
- Duplicate `AppTab` type independently declared in two files with no shared source of truth. `apps/web/src/lib/useSalatimusState.ts:25` vs `apps/web/src/components/BottomNav.tsx:18`
- PRIVACY.md claims IndexedDB usage that doesn't exist in code (localStorage only). `PRIVACY.md:25`
- No in-payload `version` field on persisted `SavedState`/`KazaDebt` — a future field add/rename degrades silently rather than migrating.
- Pre-Fajr progress ring uses a magic-number 8-hour "previous night" approximation instead of the real previous Isha — inaccurate at higher-latitude cities. `packages/core/src/prayer-engine/countdown.ts:54-57`
- `estimateKazaCompletion`'s `completionPercentage` is a hardcoded stub, always `0`. `packages/core/src/kaza/index.ts:69-74`
- `timestamps.*` bypass the NaN guard `formatTime()` applies; unreachable via bundled data today but not defended at the function boundary. `packages/core/src/prayer-engine/astronomical.ts:140-150`
- Redundant duplicate `madhab` assignment (harmless). `packages/core/src/prayer-engine/astronomical.ts:86-91`
- `getUpcomingEvents` sorts using a flat 30-day/month approximation. `packages/core/src/calendar/events.ts:99-108`
- `QiblaCompass`'s `getQiblaInfo` recomputes on every sensor-driven render (unmemoized). `apps/web/src/components/QiblaCompass.tsx:14`
- `QuranReader`'s verse list (up to 286 rows) is neither memoized nor virtualized. `apps/web/src/components/QuranReader.tsx:366-441`
- `TasbihCounter`'s `AudioContext.resume()` promise rejection is unhandled. `apps/web/src/components/TasbihCounter.tsx:37-39`
- `gpsError` is computed by `useSalatimusState` but never surfaced anywhere in the UI. `apps/web/src/lib/useSalatimusState.ts:141`
- `sample-verses.ts` comment overstates Al-Mulk as a "Complete Core Selection" (only 2/30 ayahs included). `packages/core/src/quran/sample-verses.ts:133`
- `QuranReader` doesn't distinguish "still loading" from "no offline fallback exists for this surah" (106/114 surahs have no sample-verse fallback). `apps/web/src/components/QuranReader.tsx:100-102,442-452`
- `generate-quran.ts` catches per-surah fetch failures but still exits 0 — a broken generation run wouldn't fail CI (if CI existed). `packages/core/scripts/generate-quran.ts:114-115`

---

## What's Already Solid (verified, no action needed)

- Core solar-position trigonometry (via `adhan`) and calculation-method angle tables (Diyanet/JAKIM/Kemenag/etc.) are correctly configured and tested.
- Qibla bearing/distance math is standard, correctly tested, no division-by-zero risk.
- Zero `dangerouslySetInnerHTML` anywhere in the app; all Quran/Adhkar text renders as auto-escaped JSX — no XSS surface.
- No hidden analytics/telemetry SDKs, no committed secrets, GPS genuinely never leaves the device for a network call (only local lookup + optional Maps link-out).
- SSR guards, hydration safety, and event-listener/interval cleanup are correct across all 13 web components — no memory leaks found.
- The previously-mentioned "prior fixes" (compass rAF-throttle, AudioContext singleton) are both verified correctly implemented.
- `packages/core`'s public API surface has zero broken/deep-path imports from the web app; tsconfig extends chain is consistent.
- i18n UI-chrome dictionary is complete across all 5 locales with zero missing/extra keys.

---

## Recommendation

P1 items are all small-to-medium, mechanically clear fixes (wrong constant, missing localStorage effect, wrong algorithm, reuse an existing in-repo pattern, anchor to the right timezone) — none require architectural rework. Suggest tackling P1 as one batch, then P2 selectively.

**This is a diagnostic report only — no code has been modified.** Awaiting your direction on which batch(es) to remediate.
