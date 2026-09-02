# Scope 2 Audit: Content, i18n & Data Core (Salatimus)

**Scope:** Quran text/audio, Adhkar, Tasbih presets, i18n, Quran data-generation script.
**Health Score: 6.2 / 10 — Critical**
(Rubric: <7.0 Critical — a corrupted/incorrect-content defect reaches the render path for every user of one entire supported language.)

---

## Invariant Breaches

1. **Sacred-text content is silently blank for English readers.** Every single English translation persisted to disk (`packages/core/data/quran/surahs/*.json` and `apps/web/public/data/quran/surahs/*.json`, all 114 files / 6,236 verses) is an empty string. Root cause confirmed live against `api.quran.com`: `generate-quran.ts:57` requests translation `resource_id === 131`, which does not exist in the API's current translation catalog — the API omits it from the response entirely, so `.find(...)?.text || ''` silently falls back to `''` for every verse, with no validation or error raised. Verified against the live API that resource_id `131` is absent from `translations` array; `20` is the correct id for "Saheeh International" (the translation style the hand-written `sample-verses.ts` fallback already uses). This is a **data-integrity defect reaching the render path**: `apps/web/src/components/QuranReader.tsx:80,437` renders `ayah.translationEn` directly for any English-language user — they see a blank line under every verse of the Quran except the ~48 verses hardcoded in `sample-verses.ts`.
2. **Malay-speaking users are silently served Indonesian translation text, and Arabic-UI adhkar/tasbih fall back to English**, not a corruption of the Arabic Quranic text itself but a genuine mislabeling of translated meaning as belonging to the user's selected language (see Finding 3).

---

## Findings

### Finding 1 — Critical: English Quran translation is empty across the entire dataset (build-script + data)
- `packages/core/scripts/generate-quran.ts:57` — `const enTrans = v.translations.find((t) => t.resource_id === 131)?.text || '';`
- Verified live: `GET https://api.quran.com/api/v4/verses/by_chapter/1?...&translations=131,77,33,39` returns translations for ids `39`, `33`, `77` only — **no `131` entry at all**. `GET https://api.quran.com/api/v4/resources/translations?language=en` confirms `131` is not a valid English resource id; `20` is "Saheeh International" (the translation the project clearly intended, matching the wording already hand-copied into `packages/core/src/quran/sample-verses.ts`, e.g. line 17 `'In the name of Allah, the Entirely Merciful, the Especially Merciful.'`).
- Impact, verified programmatically against all 114 on-disk files:
  ```
  total verses 6236, empty en 6236   (100%)
  ```
- The empty string flows unmodified through `apps/web/src/components/QuranReader.tsx:80` (`translationEn: v.translations?.en || ''`) and is rendered at `QuranReader.tsx:437` for `language === 'en'`. No error, no fallback, no visible failure — just a blank paragraph where the Quran translation should be, for the entire English-reading userbase.
- There is no assertion/validation step in the script (e.g. "warn/throw if any translation resolves to `''`") that would have caught this at generation time — a `fail-fast` gap for a build script whose output is committed and directly consumed by end users.
- **Remediation:** change `resource_id === 131` to `resource_id === 20` (or whichever id is confirmed current for the desired English translation) in `generate-quran.ts:57`, add a hard assertion (`if (!enTrans) throw ...` or a post-run summary of empty-translation counts) so a future API/id drift fails the build instead of silently shipping blank content, then regenerate and re-commit all 114 files in **both** `packages/core/data/quran/surahs/` and `apps/web/public/data/quran/surahs/`.

### Finding 2 — Moderate: Duplicated Quran data source (5.9 MB × 2, committed to git) with a fragile, one-sided sync mechanism
- `packages/core/data/quran/surahs/` and `apps/web/public/data/quran/surahs/` are two independently git-tracked copies (114 files each, confirmed byte-identical today via `diff -rq`, ~5.9 MB each = ~11.8 MB total for the same content).
- `generate-quran.ts:97-102` only checks `webOutputDir` for existence before skipping a surah:
  ```ts
  const targetFile = path.join(webOutputDir, `${s}.json`);
  if (fs.existsSync(targetFile)) { console.log(...); continue; }
  ```
  If a file is ever deleted/edited from `coreOutputDir` alone (or the two dirs diverge for any reason — e.g. this English-translation fix is applied by hand to only one copy), a subsequent script run will **not** regenerate or reconcile `coreOutputDir`, because the loop `continue`s before either `fs.writeFileSync` call (lines 109-110) is reached. The two copies are in sync today purely because they were produced by the same successful run — the mechanism has no self-healing property.
- The script is not wired into any `package.json` script or CI step (`grep` for `generate-quran` across `package.json` files returns nothing) — it is a manual, easily-forgotten step, increasing the odds that a future partial re-run reintroduces drift silently.
- **Remediation:** pick one source of truth (e.g. keep the data only in `packages/core/data/quran/surahs/` and have the web app read it at build time / via an API route, or symlink), or at minimum change the skip-check to require both files to exist and add a CI check that fails if the two directories differ (`diff -rq`).

### Finding 3 — Moderate: Content-data i18n coverage is incomplete for 3 of 5 supported languages
- `SupportedLanguage` (`packages/core/src/types.ts`) covers `tr | id | ms | ar | en`, and `packages/core/src/i18n/index.ts` fully localizes all UI chrome into all 5 (verified programmatically — zero missing/extra keys across locales).
- However, the **content types** `AdhkarItem` and `DhikrItem` (`packages/core/src/types.ts`) only define `titleTr/titleEn/titleId`, `meaningTr/meaningEn/meaningId` — there is no `Ar` or `Ms` field at all.
- Consumers hard-fallback to English for the two missing languages, and in `AdhkarView.tsx`/`TasbihCounter.tsx` the fallback is narrower than in `QuranReader.tsx`:
  - `apps/web/src/components/AdhkarView.tsx:156,200` and `apps/web/src/components/TasbihCounter.tsx:139,145,225`: `language === 'tr' ? x.Tr : language === 'id' ? x.Id : x.En` — for `ms` **and** `ar` UI languages, adhkar/tasbih titles and meanings silently render in **English**, not Malay or Arabic.
  - `apps/web/src/components/QuranReader.tsx:79`: `translationId: v.translations?.id || v.translations?.ms || ''` — since Indonesian (`id`) text is present for virtually every verse, the `ms` fallback is dead code; and `QuranReader.tsx:435-437` routes `language === 'ms'` to `ayah.translationId`. **Malay-selecting users are always shown the Indonesian translation**, despite a distinct Malay translation (`resource_id 39`) being fetched and stored on disk (`translations.ms` in every surah JSON) and never used anywhere in the codebase.
- **Remediation:** either add `titleAr/meaningAr/titleMs/meaningMs` (and equivalents on `Ayah`/`AdhkarItem`/`DhikrItem`) with real content, or make the fallback chain explicit and intentional (e.g. `ar`→`en`, documented) rather than an accidental byproduct of a 3-branch ternary; fix `QuranReader.tsx` to actually render `translations.ms` for `language === 'ms'` instead of shadowing it with Indonesian.

### Finding 4 — Minor: `sample-verses.ts` fallback is real (not dead weight) but its own inline documentation overstates coverage
- `packages/core/src/quran/sample-verses.ts` is not dead bundle weight: it is consumed both as the default in-memory dataset (`quran/index.ts:140-142` `getVersesForSurah`) and, importantly, as the **offline/fetch-failure fallback** in `QuranReader.tsx:87-92` (`.catch(() => getVersesForSurah(...))`) — a legitimate, privacy/offline-friendly design for a client-side app. At ~496 lines / 48 verses it is small.
- However, the comment at `sample-verses.ts:133` claims Surah 67 (Al-Mulk) is a "Complete Core Selection" while only ayahs 1-2 of 30 are actually included (lines 135-158) — the label overstates what is available if a user goes offline on that surah (they'd see 2 verses with no indication the rest is simply missing, not that the surah only has 2 ayahs).
- **Remediation:** correct the comment, and/or have `QuranReader.tsx`'s fetch-failure branch surface an explicit "partial offline content" notice rather than rendering a truncated verse list indistinguishable from a complete one.

### Finding 5 — Minor/Robustness: No fallback UI distinction between "still loading" and "no offline data for this surah"
- `QuranReader.tsx:100-102,442-452`: when `loadedVerses[surah]` is empty (fetch failed **and** `sample-verses.ts` has no entries for that surah — true for 106 of 114 surahs), the UI renders a static placeholder claiming content is "Çevrimdışı Mushaf kütüphanesinden yükleniyor..." ("Loading from offline Mushaf library...") indefinitely — this never resolves to content and misrepresents the actual state (no offline data exists for that surah at all).
- **Remediation:** distinguish "loading" vs "fetch failed, no offline fallback available" states explicitly, and surface a retry action.

### Finding 6 — Minor: `generate-quran.ts` build-script robustness
- Per-surah fetch failures are caught and logged (`generate-quran.ts:114-115`) but the script continues and exits 0 (`main().catch(console.error)` only guards setup code) — a CI run could report success while silently missing surah files. No response-shape validation (`ChapterResponse`/`ApiVerse` are asserted via TypeScript cast only, not runtime-checked) before writing to disk — acceptable given this is a build-time-only, developer-run script (lower severity per task scope), but combined with Finding 1 it shows a pattern of trusting the external API without minimal sanity checks (e.g., non-empty translation, expected verse count vs. known 6,236 total).
- `cleanHtml` (`generate-quran.ts:31-33`) safely strips all HTML tags via a straightforward regex; verified no consumer anywhere in `apps/web` uses `dangerouslySetInnerHTML` on Quran/Adhkar/Tasbih content (`grep -rn dangerouslySetInnerHTML apps/web` → no matches) — all rendering goes through plain JSX text interpolation, which React auto-escapes. **No exploitable XSS path currently exists**, even though `cleanHtml`'s regex-based tag-stripping is not a fully hardened HTML sanitizer (e.g., no entity decoding, could theoretically mishandle deeply malformed markup) — flagged only as defense-in-depth, not an active vulnerability.

### Verified clean (no action needed)
- `packages/core/src/i18n/index.ts` — all 5 locales (`tr, id, ms, en, ar`) have identical key sets for the shared UI dictionary (programmatically diffed, 0 missing/extra).
- Per-surah JSON structural integrity: for all 114 surahs, `totalAyahs` matches `SURAHS[].totalAyahs` in `packages/core/src/quran/index.ts`, and `verses[].numberInSurah` is a gapless, dupe-free `1..N` sequence in every file (verified programmatically).
- `packages/core/data/quran/surahs/*` and `apps/web/public/data/quran/surahs/*` are currently byte-identical (checked surahs 1, 2, 114 via `diff`, and `diff -rq` over both full directories) — the drift risk in Finding 2 is structural/latent, not yet realized.
- `packages/core/src/tasbih/index.ts` (`DHIKR_PRESETS`, 8 entries) and `packages/core/src/adhkar/index.ts` (`AUTHENTIC_ADHKAR`, 5 entries): unique `id`s, no duplicate/garbled entries, `source` citations present on all adhkar items (e.g. "Sahih al-Bukhari (6306)").
- `packages/core/src/quran/audio.ts`: reciter base URLs point to the well-known `everyayah.com` per-ayah MP3 convention; `getAyahAudioUrl` correctly zero-pads surah/ayah to 3 digits (safe for max ayah count 286).

---

## Actionable Remediations (priority order)

1. **[Critical]** Fix `generate-quran.ts:57` to use the correct English translation `resource_id` (`20` = Saheeh International, verified live), add a non-empty-translation assertion, regenerate all 114 surah JSON files in both `packages/core/data/quran/surahs/` and `apps/web/public/data/quran/surahs/`, and spot-check a few surahs before committing.
2. **[Moderate]** Fix the `ms`/Malay routing bug in `QuranReader.tsx:79,435-437` so Malay users see `translations.ms`, not Indonesian.
3. **[Moderate]** Decide on one source of truth for Quran JSON data (eliminate the 5.9 MB duplicate, or harden the generator's skip-check and add a CI drift check) — see Finding 2.
4. **[Moderate]** Extend `AdhkarItem`/`DhikrItem` (and consumer ternaries in `AdhkarView.tsx`/`TasbihCounter.tsx`) to cover `ar`/`ms`, or make the English fallback for those languages an explicit, documented decision.
5. **[Minor]** Correct the misleading "Complete Core Selection" comment in `sample-verses.ts:133` and differentiate "loading" vs. "no offline fallback" states in `QuranReader.tsx`.
