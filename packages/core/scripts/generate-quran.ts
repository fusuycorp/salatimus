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
    const url = `https://api.quran.com/api/v4/verses/by_chapter/${surahNumber}?language=en&translations=131,77,33,39&fields=text_uthmani,chapter_id,verse_key,verse_number,juz_number,page_number,sajdah_number&per_page=50&page=${page}`;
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
    const enTrans = v.translations.find((t) => t.resource_id === 131)?.text || '';
    const trTrans = v.translations.find((t) => t.resource_id === 77)?.text || '';
    const idTrans = v.translations.find((t) => t.resource_id === 33)?.text || '';
    const msTrans = v.translations.find((t) => t.resource_id === 39)?.text || '';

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
  const webOutputDir = path.resolve(rootDir, 'apps/web/public/data/quran/surahs');
  const coreOutputDir = path.resolve(rootDir, 'packages/core/data/quran/surahs');

  fs.mkdirSync(webOutputDir, { recursive: true });
  fs.mkdirSync(coreOutputDir, { recursive: true });

  console.log('Fetching and generating Quran JSON data (Surahs 1 to 114)...');

  for (let s = 1; s <= 114; s++) {
    const targetFile = path.join(webOutputDir, `${s}.json`);
    if (fs.existsSync(targetFile)) {
      console.log(`Surah ${s} already exists, skipping...`);
      continue;
    }

    try {
      console.log(`Fetching Surah ${s}/114...`);
      const surahData = await fetchSurah(s);
      const jsonStr = JSON.stringify(surahData);

      fs.writeFileSync(path.join(webOutputDir, `${s}.json`), jsonStr, 'utf-8');
      fs.writeFileSync(path.join(coreOutputDir, `${s}.json`), jsonStr, 'utf-8');

      // 100ms delay between requests to be polite to API rate limits
      await new Promise((r) => setTimeout(r, 100));
    } catch (err) {
      console.error(`Error fetching surah ${s}:`, err);
    }
  }

  console.log('✅ Quran catalog generation complete!');
}

main().catch(console.error);
