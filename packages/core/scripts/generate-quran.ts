import fs from 'fs';
import path from 'path';

interface ApiTranslation {
  resource_id: number;
  text: string;
}

interface ApiVerse {
  id: number;
  verse_number: number;
  verse_key: string;
  text_uthmani: string;
  juz_number: number;
  page_number: number;
  sajdah_number: number | null;
  translations: ApiTranslation[];
}

interface ChapterResponse {
  verses: ApiVerse[];
  pagination: {
    per_page: number;
    current_page: number;
    next_page: number | null;
    total_pages: number;
    total_records: number;
  };
}

function cleanHtml(raw: string): string {
  return raw.replace(/<sup[^>]*>.*?<\/sup>/gi, '').replace(/<[^>]+>/g, '').trim();
}

async function fetchSurah(surahNumber: number): Promise<any> {
  let allVerses: ApiVerse[] = [];
  let page = 1;
  let hasMore = true;

  while (hasMore) {
    // resource_id 20 = Saheeh International (en), 77 = Diyanet (tr), 33 = Kemenag (id), 39 = Basmeih (ms)
    const url = `https://api.quran.com/api/v4/verses/by_chapter/${surahNumber}?language=en&translations=20,77,33,39&fields=text_uthmani,chapter_id,verse_key,verse_number,juz_number,page_number,sajdah_number&per_page=50&page=${page}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Failed to fetch surah ${surahNumber} page ${page}: ${res.statusText}`);
    }
    const data: ChapterResponse = await res.json();
    allVerses = allVerses.concat(data.verses);

    if (data.pagination.next_page) {
      page = data.pagination.next_page;
    } else {
      hasMore = false;
    }
  }

  const formattedVerses = allVerses.map((v) => {
    const enTrans = v.translations.find((t) => t.resource_id === 20)?.text || '';
    const trTrans = v.translations.find((t) => t.resource_id === 77)?.text || '';
    const idTrans = v.translations.find((t) => t.resource_id === 33)?.text || '';
    const msTrans = v.translations.find((t) => t.resource_id === 39)?.text || '';

    for (const [lang, text] of Object.entries({ en: enTrans, tr: trTrans, id: idTrans, ms: msTrans })) {
      if (!text) {
        throw new Error(`Empty "${lang}" translation for verse ${v.verse_key} — translation resource_id may be wrong or missing from the API response`);
      }
    }

    return {
      number: v.id,
      surahNumber,
      numberInSurah: v.verse_number,
      verseKey: v.verse_key,
      juz: v.juz_number,
      page: v.page_number,
      sajdah: v.sajdah_number !== null,
      textArabic: v.text_uthmani,
      translations: {
        en: cleanHtml(enTrans),
        tr: cleanHtml(trTrans),
        id: cleanHtml(idTrans),
        ms: cleanHtml(msTrans),
      },
    };
  });

  return {
    surahNumber,
    totalAyahs: formattedVerses.length,
    verses: formattedVerses,
  };
}

async function main() {
  const rootDir = process.cwd();
  // apps/web/public/data/quran/surahs is the single source of truth — QuranReader.tsx
  // fetches directly from it. Do not reintroduce a second copy under packages/core/data;
  // see reviews/scope_seams.md ("Quran Data Duplication Contract") for why that was removed.
  const webOutputDir = path.resolve(rootDir, 'apps/web/public/data/quran/surahs');
  const force = process.argv.includes('--force');

  fs.mkdirSync(webOutputDir, { recursive: true });

  console.log('Fetching and generating Quran JSON data (Surahs 1 to 114)...');

  const failures: number[] = [];

  for (let s = 1; s <= 114; s++) {
    const targetFile = path.join(webOutputDir, `${s}.json`);
    if (!force && fs.existsSync(targetFile)) {
      console.log(`Surah ${s} already exists, skipping (pass --force to regenerate)...`);
      continue;
    }

    try {
      console.log(`Fetching Surah ${s}/114...`);
      const surahData = await fetchSurah(s);
      const jsonStr = JSON.stringify(surahData);

      fs.writeFileSync(targetFile, jsonStr, 'utf-8');

      // 100ms delay between requests to be polite to API rate limits
      await new Promise((r) => setTimeout(r, 100));
    } catch (err) {
      console.error(`Error fetching surah ${s}:`, err);
      failures.push(s);
    }
  }

  if (failures.length > 0) {
    console.error(`❌ Quran catalog generation failed for surahs: ${failures.join(', ')}`);
    process.exit(1);
  }

  console.log('✅ Quran catalog generation complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
