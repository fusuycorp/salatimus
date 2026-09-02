# Scope 3 Audit — Web App UI, State & Sensors

**Scope**: `apps/web/src/app/{layout,page,manifest}.tsx`, `apps/web/src/lib/useSalatimusState.ts`, all 13 components in `apps/web/src/components/`.

**Health Score: 7.6 / 10 (Moderate)**

The app shell, global state hook, and modals are generally solid — SSR-safe, hydration-safe (`isMounted` gate), listeners cleaned up correctly, and no `dangerouslySetInnerHTML` anywhere in scope (confirmed via repo-wide grep, zero hits). The score is pulled out of "Exemplary" by one architectural gap (Tasbih progress is never persisted at all — an unconditional silent-data-loss pattern on every tab switch) and a cluster of Moderate-tier issues: a genuine stale-memo bug in the countdown dashboard, an unvalidated/unmigrated localStorage schema in KazaTracker, and a state/media desync in the Quran audio player.

---

## Invariant Breaches

1. **Inconsistent SavedState handling across storage sites.** `useSalatimusState.ts` (the canonical `SavedState` schema, key `salatimus_settings_v1`) validates and merges each field individually (`if (saved.language) setLanguage(...)`, etc. — apps/web/src/lib/useSalatimusState.ts:44-56). `KazaTracker.tsx:38` does `setDebt(JSON.parse(saved))` — a raw, unvalidated whole-object replace against a **different** key (`salatimus_kaza_debt`) with no defaulting/merge against `DEFAULT_KAZA_DEBT`. This is the exact "consistency across components" defect the review dimension asks about, and it has a concrete failure mode (see Finding 2).
2. **No persistence contract for Tasbih at all.** `TasbihCounter.tsx` has zero `localStorage` calls. Combined with `page.tsx`'s conditional-mount tab architecture (only the active tab's component is mounted, apps/web/src/app/page.tsx:76-102), switching away from the Tasbih tab unmounts the component and its `count`/`laps` state is gone permanently. This is the "silent data loss ... wiping user's kaza/tasbih progress" failure mode the rubric calls out explicitly for the Tasbih case — except here it isn't corruption, it's a missing feature: there was never anything to corrupt because it never saves.

---

## Top Findings (line-cited)

### 1. [Moderate] Tasbih counter has no persistence — reset on every tab switch
**File**: `apps/web/src/components/TasbihCounter.tsx:22-23` (state), whole file (no `localStorage` read/write), combined with `apps/web/src/app/page.tsx:96` (conditional mount).
`count`, `laps`, `soundEnabled`, `vibrateEnabled`, and `selectedDhikr` are plain `useState` with no load/save effect. Because `page.tsx` only renders the active tab's component, navigating to any other tab and back fully remounts `TasbihCounter` from its initial state. A user mid-dhikr who taps another tab (e.g., to check prayer time) loses their count. `KazaTracker` (same app, same conceptual "spiritual progress tracker" category) does persist via `localStorage`, making this an inconsistent and arguably more severe omission for Tasbih.
**Remediation**: Add a `useEffect` load-on-mount / save-on-change pair for `count`, `laps`, `selectedDhikr.id`, `soundEnabled`, `vibrateEnabled` under a dedicated key (e.g. `salatimus_tasbih_v1`), mirroring the try/catch-guarded pattern already used in `useSalatimusState.ts:38-61` and `KazaTracker.tsx:34-44`.

### 2. [Moderate] KazaTracker: unvalidated localStorage parse — no schema migration, corrupts on shape drift
**File**: `apps/web/src/components/KazaTracker.tsx:34-44`
```
const saved = localStorage.getItem('salatimus_kaza_debt');
if (saved) {
  setDebt(JSON.parse(saved));   // <-- no merge with DEFAULT_KAZA_DEBT, no field validation
}
```
`KazaDebt` (packages/core/src/kaza/index.ts:1-11) has 7 fields (`fajr, dhuhr, asr, maghrib, isha, witr, fasting, dailyGoal, lastUpdated`). If a stored payload predates a field being added (e.g. `witr` was added after `fasting`/other fields existed), or is otherwise partial/malshaped, `debt.witr` becomes `undefined`. `handleAdjust` (KazaTracker.tsx:59-65) then computes `prev[field] + delta` → `NaN`, which `Math.max(0, NaN)` also yields `NaN`, permanently corrupting that counter until the user notices and hits "Reset all" (KazaTracker.tsx:73-77, which also requires a `confirm()` dialog — not guarded for SSR/non-browser but fine since it's a click handler). Contrast with `useSalatimusState.ts` which never blindly trusts the parsed shape.
**Remediation**: `setDebt({ ...DEFAULT_KAZA_DEBT, ...JSON.parse(saved) })` at minimum; ideally validate each field is a `number` before accepting it.

### 3. [Moderate] PrayerDashboard: `useMemo` for prayer times depends on a UTC-derived key, not `now` or the local date
**File**: `apps/web/src/components/PrayerDashboard.tsx:58-66`
```
const todayKey = now.toISOString().split('T')[0];     // UTC calendar day
const prayerTimes = React.useMemo(() => {
  return getPrayerTimes({ location, date: now, authority, asrJuristic });
}, [location, authority, asrJuristic, todayKey]);       // `now` itself is NOT a dependency
```
`getPrayerTimes` (packages/core/src/prayer-engine/index.ts:12-26) forwards `date: now` straight into the astronomical calculation. The memo is deliberately *not* keyed on `now` (to avoid recomputing every 1s tick — that intent is correct), but `todayKey` uses `toISOString()`, which is **UTC**, not the location's local calendar day. For all of the app's core markets (Turkey UTC+3, Indonesia UTC+7/+8/+9, Malaysia UTC+8), local midnight arrives hours before the UTC rollover. Between local midnight and the next UTC midnight, `prayerTimes` (and the displayed Hijri date, `prayerTimes.hijri.formatted` at PrayerDashboard.tsx:98) keeps showing the previous calendar day's data even though `now` has already advanced locally, because the memo won't re-execute until `todayKey` changes. It happens to be low-visibility for Fajr specifically (Fajr is usually well after the UTC rollover for +3..+9 zones) but is a real staleness bug that would bite any market with a negative UTC offset or during DST edge cases, and it's the kind of "correctness of useMemo/useEffect deps" issue this review was asked to check.
**Remediation**: Derive `todayKey` from the location's local date (e.g. `now.toLocaleDateString('en-CA', { timeZone: location.timezone })` or equivalent local Y-M-D), not `toISOString()`.

### 4. [Moderate] QuranReader: switching Surah doesn't stop the currently playing `<audio>` element
**File**: `apps/web/src/components/QuranReader.tsx:289-295`
```
onClick={() => {
  setSelectedSurah(surah);
  setIsPlaying(false);
  setCurrentPlayingAyah(null);
}}
```
This only resets React state; it never calls `audioRef.current.pause()`. The actual `HTMLAudioElement` (rendered at QuranReader.tsx:168) keeps playing the previous ayah's audio in the background while the UI shows nothing as "playing" (`isAyahPlaying` is now false for every ayah). The audio only actually stops once the user presses Play on a new ayah (which reassigns `.src`, implicitly aborting the old stream) or it naturally ends. This is a state/media desync — UI and the real playback state disagree.
**Remediation**: call `audioRef.current?.pause()` in that same `onClick`, alongside the existing state resets. (The unmount cleanup at QuranReader.tsx:151-158 and the fetch-cancellation flag at QuranReader.tsx:60,69,88,95-97 are both correctly implemented, for contrast — this one handler is the gap.)

### 5. [Minor] QiblaCompass: `getQiblaInfo` recomputed every sensor-driven render; unmemoized
**File**: `apps/web/src/components/QiblaCompass.tsx:14`
`const qiblaInfo = getQiblaInfo(location.coordinates);` runs on every render. Because `deviceHeading` is updated up to once per animation frame while the compass is active (QiblaCompass.tsx:49-56), this line re-executes at that same frequency even though `location` rarely changes. Cheap trig today, but it's exactly the kind of per-frame recompute the review was asked to flag; should be `useMemo(() => getQiblaInfo(location.coordinates), [location])`.
Also note (informational, not scored): both `deviceorientationabsolute` and `deviceorientation` are registered on the same handler (QiblaCompass.tsx:61-62) with capture=`true`; on browsers that fire both for a single physical event, the EMA smoothing (`prevHeadingRef`, lines 44-48) runs twice before the throttled `requestAnimationFrame` flush, causing mild over-smoothing. Not a leak — the rAF-throttle fix itself (lines 32,49-56,65-71) is present and correctly cancels/nulls `rafId` on unmount, which is what the prior fix was meant to guarantee.

### 6. [Minor] QuranReader: long-surah verse lists are neither memoized nor virtualized
**File**: `apps/web/src/components/QuranReader.tsx:366-441`
For a 286-ayah surah (Al-Baqarah), every verse card (Arabic text, transliteration, translation, two buttons) mounts simultaneously with no `React.memo`/windowing. Not crash-inducing, but a real jank risk on low-end mobile — worth a `react-window`-style virtualization or at least `React.memo` on a per-ayah subcomponent so unrelated state changes (e.g. `arabicFontSize` toggle, which currently re-renders the *entire* list, lines 419) don't re-render every card's JSX tree unnecessarily.

### 7. [Minor] TasbihCounter: unhandled `AudioContext.resume()` promise rejection
**File**: `apps/web/src/components/TasbihCounter.tsx:37-39`
```
if (ctx.state === 'suspended') {
  ctx.resume();   // returns a Promise, not awaited, no .catch
}
```
The whole block is inside a try/catch (line 30-58), but that only guards **synchronous** throws — a rejected `resume()` promise surfaces as an unhandled promise rejection in the console, not a caught exception. Low impact (`resume()` rejecting is rare) but trivial to fix with `ctx.resume().catch(() => {})`.
For contrast, the module-level `globalAudioCtx` singleton pattern itself (TasbihCounter.tsx:17, 31-36) is **correctly implemented** — created once, reused across mounts/unmounts, never recreated — which is exactly what the "prior fix" for AudioContext exhaustion was meant to achieve. Verified: no leak across remounts.

---

## Dimension-by-Dimension Notes

**Correctness**
- `useSalatimusState.ts` load/save round-trip (lines 38-78) is internally consistent and each field is defensively checked before use.
- `locateUserGps` (useSalatimusState.ts:85-125) correctly branches SSR/no-geolocation (line 86), sets/clears `isLocating`, and has both success and error callbacks including a `gpsError` state — but note `gpsError` is returned from the hook (line 141) and yet **never consumed anywhere in `page.tsx` or any component** (grepped — no usage of `.gpsError`). A geolocation permission-denial produces `gpsError` text that's computed and then silently dropped; the only user-visible feedback is `isLocating` flipping back to false with no indication *why* it failed. Minor UX/correctness gap.
- PrayerDashboard's `useMemo` deps bug — see Finding 3.
- QiblaCompass's rAF-throttled orientation handling is correct with respect to hooks/cleanup (Finding 5's double-registration note aside).

**Robustness**
- SSR guards: consistently present everywhere `window`/`navigator`/`DeviceOrientationEvent` are touched (`useSalatimusState.ts:86`, `QiblaCompass.tsx:24-26,60,66`, `TasbihCounter.tsx:29,71,80`). No hydration-mismatch risk found — `page.tsx:41-50`'s `isMounted` gate covers the whole tree.
- localStorage-unavailable handling: `useSalatimusState.ts` (try/catch on both load and save, lines 40-60, 66-77) and `KazaTracker.tsx` (lines 35-42, 50-54) both guard against thrown exceptions (private browsing / quota). Good.
- Schema migration: absent in both storage sites; `useSalatimusState` mitigates this by validating per-field (soft-fails gracefully to defaults), `KazaTracker` does not (Finding 2).
- Event listener cleanup: verified correct in `AboutModal.tsx:158-166`, `LocationModal.tsx:48-56`, `SettingsModal.tsx:44-52` (all keydown listeners removed on unmount), `QiblaCompass.tsx:65-71` (orientation listeners + pending rAF both cleaned up), `QuranReader.tsx:151-158` (audio element cleanup), `PrayerDashboard.tsx:50-55` (interval cleared). No leaks found across the 13 components.
- Data loss: Finding 1 (Tasbih) is the standout item here.

**Performance**
- PrayerDashboard's countdown timer correctly avoids recomputing the expensive `getPrayerTimes`/`getMonthlyPrayerTimes` calls every second via `useMemo` (PrayerDashboard.tsx:59-66, 296-304) — the *mechanism* is right even though the *cache key* has the bug in Finding 3.
- QiblaCompass's rAF throttle on `deviceorientation` (the "prior fix") is present and correctly implemented (Finding 5 addendum).
- Missing memoization: QiblaCompass's `getQiblaInfo` (Finding 5) and QuranReader's verse list (Finding 6).
- No virtualization anywhere lists can get large (Quran verses, up to 286 rows for Al-Baqarah; LocationModal's location grid is small enough — max ~90 items for Turkey — to not be a concern).

**Security**
- Zero `dangerouslySetInnerHTML` usages found anywhere in `apps/web/src` (verified via repo-wide grep).
- All Quran/Adhkar Arabic text and translations are rendered as plain JSX children (auto-escaped) — no injection vector, and the data source is static bundled/fetched JSON, not user input.
- `MosqueFinder.tsx:16,42,75`: all dynamic `href` values are built with `encodeURIComponent()` around either static famous-mosque names or `location.name`/`location.countryName`, which themselves only ever originate from the app's own predefined location tables or the GPS-derived label constructed in `useSalatimusState.ts:107-115` (`GPS (lat°, lon°)` — numeric, not attacker-controlled). No open-redirect or injection risk in these `target="_blank"` links; `rel="noopener noreferrer"` is correctly present on both external links (MosqueFinder.tsx:44, 77).
- No localStorage-derived content is ever rendered as markup/HTML anywhere in scope — it's only used for numeric/string state fields feeding plain-text UI.

---

## Remediation Summary (priority order)

1. Persist Tasbih state (count/laps/preset/toggles) to localStorage — closes the most user-visible data-loss gap.
2. Merge KazaTracker's parsed localStorage payload against `DEFAULT_KAZA_DEBT` instead of blind-trusting shape.
3. Fix `PrayerDashboard`'s `todayKey` to use the location's local calendar day, not UTC.
4. Pause `audioRef.current` when switching Surah in `QuranReader`.
5. Memoize `getQiblaInfo` in `QiblaCompass`; consider virtualizing/memoizing the QuranReader verse list.
6. Attach `.catch()` to the unawaited `AudioContext.resume()` call in `TasbihCounter`.
7. Surface `gpsError` from `useSalatimusState` somewhere in the UI (e.g. a toast/inline message near the GPS button) instead of computing and discarding it.
