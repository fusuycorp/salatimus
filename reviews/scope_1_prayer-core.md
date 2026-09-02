# Scope 1 Audit — Prayer & Astronomical Core Engine

Package: `packages/core` (prayer-engine, geo, qibla, calendar, kaza)
Consumer touchpoints verified in `apps/web/src/components/PrayerDashboard.tsx` and `KazaTracker.tsx`.

## Health Score: 6.4 / 10 (Critical band)

Rationale: the underlying solar-position trigonometry is delegated to the well-tested `adhan`
library and is configured with correct method angles (Diyanet 18°/17°, JAKIM 20°/18°, Kemenag
20°/18°+2min ihtiyat, Karachi/Egypt/ISNA/UmmAlQura via library presets) — the six raw prayer
timestamps themselves are generally trustworthy. Qibla bearing/distance math is standard and
correctly tested. However, two demonstrated, guaranteed-to-trigger defects (Hijri calendar drift,
and the countdown's stale "next prayer" label) plus a plausible wrong-day defect for the app's own
diaspora use case pull the score into the Critical band per the rubric ("silent wrong ... output").

---

## Invariant Breaches

1. **`nextPrayerTime` / `nextPrayerTimestamp` desync during the Isha window** — the label shown to
   the user and the value the countdown actually counts down to are computed from two different,
   inconsistent sources every single night.
2. **Hijri date can be off by a full day at real month boundaries** (verified against the actual
   2025 Ramadan start), silently mis-driving `getUpcomingEvents`/Ramadan-Eid displays.
3. **`HighLatitudeRule` type (`types.ts:7`) is declared but never wired to any option, consumer, or
   the adhan configuration it names** — the implementation hardcodes a different, unconditional
   choice instead, so the contract types.ts advertises is not honored by `astronomical.ts`.
4. **`timestamps.*` fields bypass the `NaN` guard that `formatTime()` applies**, so any caller that
   reaches `calculatePrayerTimes`/`calculatePrayerCountdown` with out-of-range coordinates (nothing
   stops arbitrary GPS `Coordinates` from reaching `calculatePrayerTimes` — only the bundled
   `ALL_LOCATIONS` registry is polar-circle-free) gets `NaN` propagated into countdown math instead
   of a defined error/fallback state.

---

## Top Findings

### 1. [CRITICAL] Countdown shows today's Fajr time as "next prayer" all night, while the timer counts to a different (also approximate) instant
`packages/core/src/prayer-engine/countdown.ts:42-53`, rendered at `apps/web/src/components/PrayerDashboard.tsx:110`

```
42  let nextPrayer = sequence[nextPrayerIndex].name;
43  let nextPrayerTime = sequence[nextPrayerIndex].time;
44  let nextPrayerTimestamp = sequence[nextPrayerIndex].timestamp;
...
49  if (currentTimestamp >= isha) {
50    // Tomorrow's fajr approx (+24 hours)
51    nextPrayerTimestamp = fajr + 24 * 60 * 60 * 1000;
52    currentWindowStart = isha;
53    currentWindowEnd = nextPrayerTimestamp;
```
When `currentTimestamp >= isha`, `nextPrayerIndex` was set to `0` (Fajr) back in the main
if/else chain (line 39: `nextPrayerIndex = 0; // Next prayer is Fajr tomorrow`), so
`nextPrayerTime` at line 43 is `sequence[0].time` — **today's** already-formatted Fajr HH:mm
string. Only `nextPrayerTimestamp` is subsequently patched (line 51) to a naive `+24h` millisecond
offset of today's Fajr timestamp; `nextPrayerTime` is never recomputed. The UI
(`PrayerDashboard.tsx:110`) renders `nextPrayerTime` verbatim as the label next to the countdown,
so **every night during the Isha window** the label shows the wrong clock time (typically off by
1-3 minutes due to normal day-to-day solar drift, and off by exactly **one hour** on any DST
transition night), while the countdown ring beneath it (using `nextPrayerTimestamp`) is ticking
toward a numerically different instant. Note that `astronomical.ts:116-120` already solves this
correctly elsewhere in the same package (`nextDayAdhan.fajr.getTime()`, explicitly commented "no
naive +24h drift") — the fix pattern already exists in-repo but was not reused here (a
"3rd-occurrence" abstraction was never extracted, and the 2nd occurrence regressed).

**Remediation:** compute tomorrow's actual Fajr (`new adhan.PrayerTimes(coords, tomorrow, params).fajr`,
or thread the already-computed next-day result through) and use it for **both** `nextPrayerTime`
and `nextPrayerTimestamp` instead of a `+24h` timestamp arithmetic shortcut.

### 2. [CRITICAL] Custom Hijri calendar arithmetic drifts by a full day at real month boundaries
`packages/core/src/calendar/index.ts:66-132`

The function divides `daysSinceEpoch` by a constant 30-year/10631-day cycle and then estimates the
year via `(remainderDays + 0.5) / 354.36667` (average year length) and the month via
`Math.floor(dInYear / 29.5) + 1` (average month length), rather than the standard leap-year-aware
tabular Islamic calendar rule (11 leap years placed at fixed positions 2,5,7,10,13,16,18,21,24,26,29
within each 30-year cycle). Verified against a real-world reference date:

```
$ node -e '...getHijriDate...' 
2025-02-28 -> { day: 1, month: 9, year: 1446 }   // computed: 1 Ramadan
2025-03-01 -> { day: 2, month: 9, year: 1446 }   // computed: 2 Ramadan
```
1 Ramadan 1446 was globally announced/observed as **March 1, 2025** (Feb 28 was 30 Shaban) — the
function is a full day early at this boundary. This silently mis-drives `getUpcomingEvents()`
(`calendar/events.ts:99-108`) and any Ramadan/Eid/Laylat al-Qadr countdown or badge derived from
`getHijriDate`, which is exactly the class of bug the task flagged as a priority ("Hijri conversion
drift"). The doc comment ("High precision Gregorian to Hijri converter") overstates what the
implementation actually delivers.

**Remediation:** replace the averaged-division heuristic with the standard integer tabular Islamic
calendar formula (deterministic leap-year table, no floating averages), or take a dependency on a
vetted Hijri conversion library. Add a regression test pinning several real month-boundary dates
(not just a loose `year >= 1447 && year <= 1448` range check as in `test/core.test.ts:100-104`,
which cannot catch a 1-day drift).

### 3. [CRITICAL/plausible] Prayer-day boundary is derived from the device's local timezone, not the selected location's timezone
`packages/core/src/prayer-engine/astronomical.ts:80,95` (`targetDate = options.date || new Date()`,
then `new adhan.PrayerTimes(coordinates, targetDate, params)`) and
`packages/core/src/prayer-engine/index.ts:12-26` (`getPrayerTimes` passes `targetDate` straight
through; only `getMonthlyPrayerTimes:45` protects itself by anchoring to local-noon).

`adhan.PrayerTimes` determines "which calendar day" to compute for by reading
`date.getFullYear()/getMonth()/getDate()` off the `Date` object — i.e. in the **JS runtime's local
system timezone**, not `location.timezone`. `getPrayerTimes()` with the default `date: new Date()`
(the normal "show me prayer times now" path) inherits whatever local day the device's clock is
currently in. Because this is an explicitly multi-region app (`ALL_LOCATIONS` spans Turkey,
Indonesia, Malaysia, and diaspora cities on 4+ continents, `packages/core/src/geo/index.ts:7-12`),
a user whose device timezone differs from the `LocationInfo` they are viewing (the diaspora feature
is a first-class use case: an Indonesian in Turkey checking Jakarta family's schedule, or vice
versa) can have the astronomical "day" silently shifted by the offset between the two zones for a
multi-hour window around either midnight — potentially showing an entire day's worth of wrong
prayer times, not just a few minutes' drift.

**Remediation:** anchor the day boundary to `location.timezone` explicitly (e.g. construct the
calculation date using `Intl.DateTimeFormat`/`Temporal`-based local-noon-in-target-zone, the same
defensive pattern `getMonthlyPrayerTimes` already applies) rather than relying on the ambient
device timezone.

### 4. [MODERATE] High-latitude rule is hardcoded, ignores the library's own latitude-based recommendation, and the app's `HighLatitudeRule` type is dead
`packages/core/src/prayer-engine/astronomical.ts:92`, `packages/core/src/types.ts:7`

```
92  params.highLatitudeRule = adhan.HighLatitudeRule.TwilightAngle; // Polar / Scandinavian high-latitude fallback
```
This is applied unconditionally for every authority and every location. `adhan`'s own
`HighLatitudeRule.recommended(coordinates)` (in `node_modules/.../adhan/lib/cjs/HighLatitudeRule.js`)
recommends `SeventhOfTheNight` above 48°N and `MiddleOfTheNight` below it — `TwilightAngle` is
never the library's own recommendation at any latitude. Several shipped locations
(`packages/core/src/geo/international.ts:10-19`: Berlin 52.52°N, Amsterdam 52.37°N, Rotterdam
51.92°N, Vienna 48.21°N, Paris 48.86°N, Brussels 50.85°N, London 51.51°N) sit above the 48°
threshold and are configured with `defaultAuthority: 'diyanet'`, yet the real Diyanet İşleri
Başkanlığı publishes high-latitude tables using a distinct "nearest suitable day" method, which
this code does not attempt at all. Compounding this, `HighLatitudeRule` is exported from
`types.ts:7` but (confirmed via full-repo grep) never referenced by `CalculationOptions`, any UI
component, or any other consumer — there is no way to actually select or override the rule; the
type exists purely as dead surface area suggesting a configurability that isn't there.

**Remediation:** either drop the unused `HighLatitudeRule` type or actually thread it through
`CalculationOptions`; pick the high-latitude rule based on `adhan.HighLatitudeRule.recommended(coordinates)`
(or an authority-specific override) instead of a single hardcoded constant.

### 5. [MODERATE] Pre-Fajr progress window uses a magic-number 8-hour approximation instead of the real previous Isha
`packages/core/src/prayer-engine/countdown.ts:54-57`, ring consumed at
`apps/web/src/components/PrayerDashboard.tsx:86,171`

```
54  } else if (currentPrayer === 'none') {
55    // Before Fajr today
56    currentWindowStart = fajr - 8 * 60 * 60 * 1000; // Previous night isha approx
57    currentWindowEnd = fajr;
```
Actual night length varies substantially by latitude/season (e.g. Berlin/Almaty summer nights can
be well under 8h; winter nights well over 14h), so the circular progress ring shown pre-Fajr will
over- or under-state elapsed-night progress specifically at the higher-latitude locations this app
ships (see Finding 4's city list). The correct previous Isha timestamp is one extra
`adhan.PrayerTimes` call away (same pattern already used in `astronomical.ts:117-120` for the
*next* day) and would make this exact rather than approximate.

### 6. [MINOR] `estimateKazaCompletion` always returns `completionPercentage: 0`
`packages/core/src/kaza/index.ts:46-75`

```
69  return {
70    totalPrayersRemaining,
71    daysToComplete,
72    estimatedCompletionDate: formattedDate,
73    completionPercentage: 0,
74  };
```
The field is part of the function's declared return type and is never actually computed from
`debt`/`totalPrayersRemaining` — it is a hardcoded stub. Not currently rendered by
`apps/web/src/components/KazaTracker.tsx` (verified via grep — only `totalPrayersRemaining` and
`estimatedCompletionDate` are consumed today), so there is no live user-facing impact yet, but the
API silently misrepresents this value to any future/other consumer. The `initialTotal?` field in
the same return type (line 51) is likewise declared but never populated.

### 7. [MINOR] `timestamps.*` bypass the NaN guard `formatTime()` applies, propagating NaN into the countdown at extreme latitudes
`packages/core/src/prayer-engine/astronomical.ts:54-55` (guard exists) vs. `:140-150` (guard absent
for the raw timestamps); `packages/core/src/prayer-engine/countdown.ts:19-40,64-77`

`formatTime()` explicitly checks `isNaN(date.getTime())` and returns `'--:--'`, but the parallel
`timestamps` block (`fajrDate.getTime()`, etc.) stores whatever `adhan.PrayerTimes` produced
without any guard. `adhan`'s `polarCircleResolution` defaults to `Unresolved`
(`node_modules/.../adhan/lib/cjs/CalculationParameters.js`) and is never set by this codebase, so
for any coordinates beyond the polar circle (~66.5°) — reachable because `calculatePrayerTimes`
accepts an arbitrary `Coordinates` object, not just entries from `ALL_LOCATIONS` — `sunrise`/`sunset`
become `Invalid Date` and every downstream timestamp is `NaN`. In `countdown.ts`, `NaN` comparisons
(`currentTimestamp < NaN`, etc., lines 19-38) are all `false`, so the state machine silently falls
through to the final `else` (`currentPrayer = 'isha'`), and `remainingFormatted` renders as
`"NaN:NaN:NaN"` rather than any explicit error/fallback state. None of the 130 bundled locations
trigger this today (`Ardahan`/`Almaty` top out near 43°N), but nothing in the type system or the
function signature prevents a caller (e.g. a future "use my GPS" feature) from passing such
coordinates directly.

**Remediation:** set `params.polarCircleResolution` explicitly (e.g. `AqrabYaum`), and/or guard
`timestamps.*` the same way `formatTime()` guards its output, and/or validate `Coordinates` at the
`calculatePrayerTimes` boundary.

### 8. [MINOR] Redundant `madhab` assignment
`packages/core/src/prayer-engine/astronomical.ts:86-91`

```
86  if (asrJuristic === 'hanafi') {
87    params.madhab = adhan.Madhab.Hanafi;
88  } else {
89    params.madhab = adhan.Madhab.Shafi;
90  }
91  params.madhab = asrJuristic === 'hanafi' ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
```
Harmless (both branches compute the same value), but the if/else at 86-90 is fully redundant with
line 91 and should be deleted — duplication smell, not a functional bug.

### 9. [MINOR] `getUpcomingEvents` sorts by a 30-day/month approximation
`packages/core/src/calendar/events.ts:99-108`

`distA = (a.hijriDate.month - currentHijriMonth) * 30 + (a.hijriDate.day - currentHijriDay)` treats
every Hijri month as exactly 30 days for ordering purposes. Acceptable for a rough "upcoming
events" sort but can occasionally mis-order two events that fall close together across a 29-day
month boundary. Low impact (ordering only, no wrong dates displayed) — noting for completeness
since events also depend on the Finding 2 conversion.

---

## Other Observations (no action required)

- `qibla/index.ts` — standard great-circle bearing (`atan2`-based, no division-by-zero risk even at
  the poles or exactly at the Kaaba) and haversine distance; correctly tested in
  `test/core.test.ts:25-39` against known Istanbul/Jakarta bearings.
- `geo/index.ts` `getDistanceKm`/`findNearestLocation`/`searchLocations` are simple O(n) linear
  scans over a ~130-entry static array — no O(n²) behavior, dataset far too small to warrant
  memoization or a spatial index.
- `getMonthlyPrayerTimes` (`prayer-engine/index.ts:39-56`) correctly anchors each day at local noon
  specifically to avoid date-boundary ambiguity — this is the right pattern; Finding 3 is that the
  single-day `getPrayerTimes` path doesn't apply the same defensive anchoring relative to the
  target location's zone.
- No `eval`/dynamic code execution or unvalidated external input reaching these modules — all
  inputs are either static bundled data or plain numeric `Coordinates`/`Date` objects. No security
  concerns in scope.
- Calculation method angle tables (Diyanet 18/17, JAKIM 20/18, Kemenag 20/18 + 2min ihtiyat) are
  fabrication-free and match the authorities they cite.

---

## Actionable Remediation Summary

| # | Finding | File:Line | Severity | Fix effort |
|---|---|---|---|---|
| 1 | Stale `nextPrayerTime` label during Isha window | `countdown.ts:42-53` | Critical | Small — reuse the existing next-day-Fajr pattern from `astronomical.ts:116-120` |
| 2 | Hijri calendar drifts a day at real boundaries | `calendar/index.ts:66-132` | Critical | Medium — replace averaged division with exact tabular algorithm or vetted library |
| 3 | Day boundary keyed to device tz, not location tz | `astronomical.ts:80,95`; `prayer-engine/index.ts:12-26` | Critical (plausible, data-dependent) | Medium — anchor calc date to `location.timezone` |
| 4 | Hardcoded/dead `HighLatitudeRule` | `astronomical.ts:92`; `types.ts:7` | Moderate | Small — wire the existing type through, or use `recommended()` |
| 5 | Magic-number pre-Fajr window (8h) | `countdown.ts:54-57` | Moderate | Small — compute real previous Isha |
| 6 | `completionPercentage` stub always 0 | `kaza/index.ts:46-75` | Minor | Small |
| 7 | `timestamps.*` NaN not guarded | `astronomical.ts:140-150`; `countdown.ts:19-40` | Minor (not reachable via bundled data today) | Small — set `polarCircleResolution` + guard |
| 8 | Redundant madhab assignment | `astronomical.ts:86-91` | Minor | Trivial |
| 9 | Approximate event sort distance | `calendar/events.ts:99-108` | Minor | Trivial |
