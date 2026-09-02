'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  SupportedLanguage,
  SURAHS,
  SurahMeta,
  searchSurahs,
  getVersesForSurah,
  RECITERS,
  getAyahAudioUrl,
  getTranslation,
  Ayah,
} from '@salatimus/core';
import {
  BookOpen,
  Search,
  Play,
  Pause,
  Volume2,
  Sparkles,
  Copy,
  Check,
  Loader2,
} from 'lucide-react';

interface QuranReaderProps {
  language: SupportedLanguage;
}

const FONT_SIZE_CLASSES = {
  normal: 'text-2xl sm:text-3xl leading-loose',
  large: 'text-3xl sm:text-4xl leading-[2.5rem]',
  xlarge: 'text-4xl sm:text-5xl leading-[3.5rem]',
} as const;

// Shape of a verse entry in the generated JSON files under public/data/quran/surahs/*.json
// (see packages/core/scripts/generate-quran.ts).
interface RawQuranVerse {
  number: number;
  surahNumber: number;
  numberInSurah: number;
  juz: number;
  page: number;
  textArabic: string;
  textTransliteration?: string;
  translations?: { tr?: string; id?: string; ms?: string; en?: string };
}

interface VerseCardProps {
  ayah: Ayah;
  isAyahPlaying: boolean;
  isCopied: boolean;
  arabicFontSize: keyof typeof FONT_SIZE_CLASSES;
  translation: string;
  playLabel: string;
  pauseLabel: string;
  onCopy: (ayah: Ayah) => void;
  onPlay: (ayah: Ayah) => void;
}

// Memoized so unrelated list-level state changes (e.g. another ayah's playing/copied
// flag flipping) don't force every card in a long surah to re-render.
const VerseCard = React.memo(function VerseCard({
  ayah,
  isAyahPlaying,
  isCopied,
  arabicFontSize,
  translation,
  playLabel,
  pauseLabel,
  onCopy,
  onPlay,
}: VerseCardProps) {
  return (
    <div
      className={`rounded-2xl border p-5 transition-all space-y-4 ${
        isAyahPlaying
          ? 'border-gold-400 bg-slate-950 ring-1 ring-gold-400'
          : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
      }`}
    >
      {/* Top Bar with Ayah Number & Play/Copy button */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-rose-300">
          {ayah.numberInSurah}
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onCopy(ayah)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white transition"
            title="Ayet ve Meali Kopyala"
          >
            {isCopied ? <Check className="h-3.5 w-3.5 text-gold-400" /> : <Copy className="h-3.5 w-3.5" />}
          </button>

          <button
            onClick={() => onPlay(ayah)}
            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              isAyahPlaying
                ? 'bg-gold-500 text-slate-950 font-bold'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
          >
            {isAyahPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5" />
                <span>{pauseLabel}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>{playLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Arabic Text (Adjustable Size) */}
      <div className="text-right py-2">
        <p className={`font-serif text-white tracking-wide ${FONT_SIZE_CLASSES[arabicFontSize]}`}>
          {ayah.textArabic}
        </p>
      </div>

      {/* Transliteration */}
      {ayah.textTransliteration && (
        <p className="text-xs text-gold-300/80 italic font-sans">
          {ayah.textTransliteration}
        </p>
      )}

      {/* Translation */}
      <p className="text-sm text-slate-300 font-sans border-t border-slate-800 pt-2 leading-relaxed">
        {translation}
      </p>
    </div>
  );
});

export function QuranReader({ language }: QuranReaderProps) {
  const t = getTranslation(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurah, setSelectedSurah] = useState<SurahMeta | null>(SURAHS[0]);
  const [selectedReciter, setSelectedReciter] = useState(RECITERS[0].id);
  const [filterType, setFilterType] = useState<'all' | 'Meccan' | 'Medinan'>('all');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPlayingAyah, setCurrentPlayingAyah] = useState<number | null>(null);
  const [arabicFontSize, setArabicFontSize] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [copiedAyahId, setCopiedAyahId] = useState<number | null>(null);
  const [loadedVerses, setLoadedVerses] = useState<Record<number, Ayah[]>>({});
  const [isLoadingVerses, setIsLoadingVerses] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const allFilteredSurahs = searchSurahs(searchQuery);
  const filteredSurahs = filterType === 'all'
    ? allFilteredSurahs
    : allFilteredSurahs.filter((s) => s.revelationType === filterType);

  // Load chunked JSON data for selected Surah
  useEffect(() => {
    if (!selectedSurah) return;
    const surahNum = selectedSurah.number;

    if (loadedVerses[surahNum]) return; // Already cached in memory

    let isCancelled = false;
    setIsLoadingVerses(true);

    fetch(`/data/quran/surahs/${surahNum}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('File not found');
        return res.json();
      })
      .then((data: { verses: RawQuranVerse[] }) => {
        if (isCancelled) return;
        const formatted: Ayah[] = data.verses.map((v) => ({
          number: v.number,
          surahNumber: v.surahNumber,
          numberInSurah: v.numberInSurah,
          juz: v.juz,
          page: v.page,
          textArabic: v.textArabic,
          textTransliteration: v.textTransliteration,
          translationTr: v.translations?.tr || '',
          translationId: v.translations?.id || '',
          translationMs: v.translations?.ms || '',
          translationEn: v.translations?.en || '',
        }));

        setLoadedVerses((prev) => ({ ...prev, [surahNum]: formatted }));
        setIsLoadingVerses(false);
      })
      .catch((err) => {
        console.warn(`Falling back to in-memory verses for surah ${surahNum}:`, err);
        if (!isCancelled) {
          const fallback = getVersesForSurah(surahNum);
          setLoadedVerses((prev) => ({ ...prev, [surahNum]: fallback }));
          setIsLoadingVerses(false);
        }
      });

    return () => {
      isCancelled = true;
    };
    // `loadedVerses` is intentionally excluded: it's read only to skip a redundant fetch for
    // the already-cached surah this effect is about, not to react to other surahs loading.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSurah]);

  const currentVerses = React.useMemo(
    () => (selectedSurah ? loadedVerses[selectedSurah.number] || getVersesForSurah(selectedSurah.number) : []),
    [selectedSurah, loadedVerses]
  );

  const handlePlayAyah = useCallback((ayah: Ayah) => {
    const audioUrl = getAyahAudioUrl(ayah.surahNumber, ayah.numberInSurah, selectedReciter);

    if (audioRef.current) {
      if (currentPlayingAyah === ayah.numberInSurah && isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.src = audioUrl;
        audioRef.current.play().then(() => {
          setIsPlaying(true);
          setCurrentPlayingAyah(ayah.numberInSurah);
        }).catch((err) => {
          console.error('Audio playback error:', err);
          setIsPlaying(false);
        });
      }
    }
  }, [selectedReciter, currentPlayingAyah, isPlaying]);

  // Continuous playback engine: auto-advance to next Ayah on track end
  const handleAudioEnded = useCallback(() => {
    if (!currentPlayingAyah || currentVerses.length === 0) {
      setIsPlaying(false);
      setCurrentPlayingAyah(null);
      return;
    }

    const currentIndex = currentVerses.findIndex((v) => v.numberInSurah === currentPlayingAyah);
    if (currentIndex >= 0 && currentIndex < currentVerses.length - 1) {
      handlePlayAyah(currentVerses[currentIndex + 1]);
    } else {
      setIsPlaying(false);
      setCurrentPlayingAyah(null);
    }
  }, [currentPlayingAyah, currentVerses, handlePlayAyah]);

  const getDisplayTranslation = useCallback((ayah: Ayah): string => {
    switch (language) {
      case 'tr':
        return ayah.translationTr;
      case 'ms':
        // Malay falls back to Indonesian (closely related, mutually intelligible) when
        // a dedicated Malay translation isn't available for this verse's data source.
        return ayah.translationMs || ayah.translationId;
      case 'id':
        return ayah.translationId;
      case 'ar':
      case 'en':
      default:
        return ayah.translationEn;
    }
  }, [language]);

  const handleCopyAyah = useCallback((ayah: Ayah) => {
    const translation = getDisplayTranslation(ayah);
    const textToCopy = `${ayah.textArabic}\n\n"${translation}"\n(Kuran-ı Kerim: ${selectedSurah?.nameTransliterated} ${ayah.surahNumber}:${ayah.numberInSurah})`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedAyahId(ayah.number);
    setTimeout(() => setCopiedAyahId(null), 2000);
  }, [selectedSurah, getDisplayTranslation]);

  // Explicit unmount cleanup for audio element
  useEffect(() => {
    const audioEl = audioRef.current;
    return () => {
      if (audioEl) {
        audioEl.pause();
        audioEl.src = '';
      }
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <audio ref={audioRef} onEnded={handleAudioEnded} className="hidden" />

      {/* Top Banner & Search - Clean Flat Style */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-800 border border-slate-700 text-gold-400">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{t.quran.title}</h2>
              <p className="text-xs text-slate-400">114 {t.quran.surahs} • 6236 {t.quran.ayahs} • 30 Cüz</p>
            </div>
          </div>

          {/* Controls: Reciter & Font Size */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            {/* Reciter Selector */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-1">
              <Volume2 className="h-3.5 w-3.5 text-gold-400" />
              <select
                value={selectedReciter}
                onChange={(e) => setSelectedReciter(e.target.value)}
                className="bg-transparent text-xs text-slate-200 focus:outline-none cursor-pointer"
              >
                {RECITERS.map((r) => (
                  <option key={r.id} value={r.id} className="bg-slate-900">
                    {r.name} ({r.style})
                  </option>
                ))}
              </select>
            </div>

            {/* Font Size Toggles */}
            <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950 p-0.5">
              <button
                onClick={() => setArabicFontSize('normal')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                  arabicFontSize === 'normal' ? 'bg-slate-800 text-gold-300' : 'text-slate-400 hover:text-white'
                }`}
                title="Normal Font Size"
              >
                A
              </button>
              <button
                onClick={() => setArabicFontSize('large')}
                className={`px-2 py-0.5 rounded text-[12px] font-bold ${
                  arabicFontSize === 'large' ? 'bg-slate-800 text-gold-300' : 'text-slate-400 hover:text-white'
                }`}
                title="Large Font Size"
              >
                A+
              </button>
              <button
                onClick={() => setArabicFontSize('xlarge')}
                className={`px-2 py-0.5 rounded text-[13px] font-bold ${
                  arabicFontSize === 'xlarge' ? 'bg-slate-800 text-gold-300' : 'text-slate-400 hover:text-white'
                }`}
                title="Extra Large Font Size"
              >
                A++
              </button>
            </div>
          </div>
        </div>

        {/* Search & Filter Tabs */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder={t.quran.searchSurah}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:border-gold-400 focus:outline-none"
            />
          </div>

          <div className="flex gap-1 overflow-x-auto">
            <button
              onClick={() => setFilterType('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                filterType === 'all'
                  ? 'bg-slate-800 text-gold-300 border border-slate-700'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              Tümü (114)
            </button>
            <button
              onClick={() => setFilterType('Meccan')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                filterType === 'Meccan'
                  ? 'bg-slate-800 text-gold-300 border border-slate-700'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              Mekkî (86)
            </button>
            <button
              onClick={() => setFilterType('Medinan')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                filterType === 'Medinan'
                  ? 'bg-slate-800 text-gold-300 border border-slate-700'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              Medenî (28)
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Surah List */}
        <div className="lg:col-span-4 max-h-[650px] overflow-y-auto space-y-2 pr-1 rounded-2xl border border-slate-800 bg-slate-950/60 p-2">
          {filteredSurahs.map((surah) => {
            const isSelected = selectedSurah?.number === surah.number;
            return (
              <button
                key={surah.number}
                onClick={() => {
                  audioRef.current?.pause();
                  setSelectedSurah(surah);
                  setIsPlaying(false);
                  setCurrentPlayingAyah(null);
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-gold-500 bg-slate-900 shadow-sm text-white'
                    : 'border-slate-800/80 bg-slate-900/40 hover:bg-slate-900/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold font-mono ${
                      isSelected
                        ? 'bg-slate-800 text-gold-400 border border-slate-700'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {surah.number}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {language === 'tr' ? surah.nameTr : language === 'id' ? surah.nameId : surah.nameTransliterated}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      {surah.revelationType === 'Meccan' ? t.quran.meccan : t.quran.medinan} • {surah.totalAyahs} {t.quran.ayahs} • Sayfa {surah.pageNumber}
                    </p>
                  </div>
                </div>

                <span className="text-base font-bold text-gold-300 font-serif">
                  {surah.nameArabic}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Column: Verses & Translation Viewer */}
        <div className="lg:col-span-8 space-y-4">
          {selectedSurah && (
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-sm space-y-6">
              {/* Surah Banner - Solid Dark Luxury */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center">
                <span className="text-3xl sm:text-4xl font-bold text-gold-300 font-serif">
                  {selectedSurah.nameArabic}
                </span>
                <h3 className="text-lg font-bold text-white mt-1">
                  {selectedSurah.number}. {selectedSurah.nameTransliterated} ({selectedSurah.nameEn})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedSurah.totalAyahs} {t.quran.ayahs} • {selectedSurah.revelationType} • {t.quran.page} {selectedSurah.pageNumber}
                </p>
              </div>

              {/* Bismillah */}
              {selectedSurah.number !== 9 && (
                <div className="text-center py-4 border-b border-slate-800">
                  <span className="text-2xl sm:text-3xl font-serif text-gold-200">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </span>
                </div>
              )}

              {/* Loading State */}
              {isLoadingVerses && (
                <div className="flex items-center justify-center gap-2 py-8 text-gold-400">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="text-xs font-semibold">Sure ayetleri yükleniyor...</span>
                </div>
              )}

              {/* Verses List */}
              <div className="space-y-6">
                {currentVerses.length > 0 ? (
                  currentVerses.map((ayah) => (
                    <VerseCard
                      key={ayah.number}
                      ayah={ayah}
                      isAyahPlaying={currentPlayingAyah === ayah.numberInSurah && isPlaying}
                      isCopied={copiedAyahId === ayah.number}
                      arabicFontSize={arabicFontSize}
                      translation={getDisplayTranslation(ayah)}
                      playLabel={t.quran.play}
                      pauseLabel={t.quran.pause}
                      onCopy={handleCopyAyah}
                      onPlay={handlePlayAyah}
                    />
                  ))
                ) : !isLoadingVerses ? (
                  <div className="text-center py-12 rounded-2xl border border-dashed border-slate-800 p-8 space-y-2">
                    <Sparkles className="mx-auto h-8 w-8 text-gold-400/60" />
                    <p className="text-sm text-slate-300 font-medium">
                      {selectedSurah.nameTransliterated} ({selectedSurah.totalAyahs} {t.quran.ayahs})
                    </p>
                    <p className="text-xs text-slate-500">
                      Bu sure için çevrimdışı veri bulunamadı. Lütfen internete bağlanıp tekrar deneyin.
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
