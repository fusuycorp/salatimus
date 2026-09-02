'use client';

import React, { useState } from 'react';
import {
  SupportedLanguage,
  AUTHENTIC_ADHKAR,
  AdhkarItem,
} from '@salatimus/core';
import {
  Shield,
  Sun,
  Moon,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  Copy,
  Check,
} from 'lucide-react';

interface AdhkarViewProps {
  language: SupportedLanguage;
}

export function AdhkarView({ language }: AdhkarViewProps) {
  const currentHour = new Date().getHours();
  // Auto-select morning before 15:00 (Asr), evening after 15:00
  const [activeTab, setActiveTab] = useState<'morning' | 'evening'>(
    currentHour >= 5 && currentHour < 16 ? 'morning' : 'evening'
  );
  const [completedCounts, setCompletedCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredAdhkar = AUTHENTIC_ADHKAR.filter(
    (a) => a.category === 'both' || a.category === activeTab
  );

  const handleTap = (item: AdhkarItem) => {
    setCompletedCounts((prev) => {
      const current = prev[item.id] || 0;
      if (current >= item.repeatCount) {
        return { ...prev, [item.id]: 0 }; // Reset
      }
      return { ...prev, [item.id]: current + 1 };
    });
  };

  // AdhkarItem has no Arabic/Malay meaning fields yet — 'ar' and 'ms' intentionally fall
  // back to English rather than Turkish/Indonesian, matching getAdhkarText below.
  const getAdhkarText = (tr: string, id: string, en: string): string =>
    language === 'tr' ? tr : language === 'id' ? id : en;

  const handleCopy = (item: AdhkarItem) => {
    const meaning = getAdhkarText(item.meaningTr, item.meaningId, item.meaningEn);
    const textToCopy = `${item.arabic}\n\n"${meaning}"\n[Kaynak: ${item.source}]`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleResetAll = () => {
    setCompletedCounts({});
  };

  const totalPossible = filteredAdhkar.length;
  const totalCompleted = filteredAdhkar.filter(
    (a) => (completedCounts[a.id] || 0) >= a.repeatCount
  ).length;
  const progressPercent = Math.round((totalCompleted / totalPossible) * 100);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Top Banner - Solid Luxury Style */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-800 border border-slate-700 text-gold-400">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Hisnü&apos;l-Müslim • Sabah &amp; Akşam Duaları</h2>
              <p className="text-xs text-slate-400">
                Sahih hadislerle sabit, müminin manevi kalkanı olan günlük vird ve zikirler.
              </p>
            </div>
          </div>

          {/* Reset button */}
          <button
            onClick={handleResetAll}
            className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-400 hover:text-white transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Sıfırla</span>
          </button>
        </div>

        {/* Tab Switcher & Progress */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex rounded-2xl border border-slate-800 bg-slate-950 p-1">
            <button
              onClick={() => setActiveTab('morning')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === 'morning'
                  ? 'bg-slate-800 text-gold-300 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="h-4 w-4 text-amber-400" />
              <span>Sabah Virdi</span>
            </button>
            <button
              onClick={() => setActiveTab('evening')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                activeTab === 'evening'
                  ? 'bg-slate-800 text-gold-300 shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Moon className="h-4 w-4 text-blue-400" />
              <span>Akşam Virdi</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-slate-400">
              Tamamlanan: <strong className="text-gold-300">{totalCompleted}</strong> / {totalPossible}
            </span>
            <div className="h-2 w-28 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
              <div
                className="h-full bg-gold-400 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Adhkar Cards List */}
      <div className="space-y-4">
        {filteredAdhkar.map((item) => {
          const count = completedCounts[item.id] || 0;
          const isFinished = count >= item.repeatCount;

          return (
            <div
              key={item.id}
              onClick={() => handleTap(item)}
              className={`cursor-pointer rounded-3xl border p-6 transition-all space-y-4 select-none ${
                isFinished
                  ? 'border-emerald-500/60 bg-emerald-950/20 shadow-sm'
                  : 'border-slate-800 bg-slate-900/90 hover:border-slate-700'
              }`}
            >
              {/* Header with Title, Source & Tap Badge */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    {getAdhkarText(item.titleTr, item.titleId, item.titleEn)}
                    {isFinished && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  </h3>
                  <span className="text-[11px] font-mono text-gold-400/90">{item.source}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopy(item);
                    }}
                    className="flex h-7 w-7 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    title="Kopyala"
                  >
                    {copiedId === item.id ? <Check className="h-3.5 w-3.5 text-gold-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>

                  <span
                    className={`flex h-8 px-3 items-center justify-center rounded-xl font-mono text-xs font-bold border transition ${
                      isFinished
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-950 text-gold-300 border-slate-700'
                    }`}
                  >
                    {count} / {item.repeatCount}
                  </span>
                </div>
              </div>

              {/* Arabic Text */}
              <div className="text-right py-2">
                <p className="font-serif text-2xl sm:text-3xl leading-relaxed text-white tracking-wide">
                  {item.arabic}
                </p>
              </div>

              {/* Transliteration */}
              <p className="text-xs text-gold-300/80 italic font-sans">
                {item.transliteration}
              </p>

              {/* Translation */}
              <p className="text-sm text-slate-300 leading-relaxed border-t border-slate-800 pt-3">
                {getAdhkarText(item.meaningTr, item.meaningId, item.meaningEn)}
              </p>

              {/* Virtue & Reward Note */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3 flex items-start gap-2 text-xs text-slate-400">
                <Sparkles className="h-4 w-4 text-gold-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-300">Fazileti: </strong>
                  {language === 'tr' ? item.virtueTr : item.virtueEn}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
