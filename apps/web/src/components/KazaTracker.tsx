'use client';

import React, { useState, useEffect } from 'react';
import {
  KazaDebt,
  DEFAULT_KAZA_DEBT,
  calculateInitialKazaDebt,
  estimateKazaCompletion,
  SupportedLanguage,
} from '@salatimus/core';
import {
  Calculator,
  RotateCcw,
  Sparkles,
  TrendingDown,
  Calendar,
} from 'lucide-react';

interface KazaTrackerProps {
  language: SupportedLanguage;
}

export function KazaTracker({ language }: KazaTrackerProps) {
  const [debt, setDebt] = useState<KazaDebt>(DEFAULT_KAZA_DEBT);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showCalcModal, setShowCalcModal] = useState(false);
  const [missedYears, setMissedYears] = useState(1);
  const [missedMonths, setMissedMonths] = useState(0);

  // Load from local storage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('salatimus_kaza_debt');
      if (saved) {
        const parsed = JSON.parse(saved);
        const merged: KazaDebt = { ...DEFAULT_KAZA_DEBT };
        for (const key of Object.keys(DEFAULT_KAZA_DEBT) as (keyof KazaDebt)[]) {
          const value = parsed?.[key];
          if (key === 'lastUpdated') {
            if (typeof value === 'string') merged.lastUpdated = value;
          } else if (typeof value === 'number' && Number.isFinite(value)) {
            merged[key as Exclude<keyof KazaDebt, 'lastUpdated'>] = value;
          }
        }
        setDebt(merged);
      }
    } catch {
      // LocalStorage access error fallback
    }
    setIsLoaded(true);
  }, []);

  // Save to local storage
  const updateDebt = (updater: (prev: KazaDebt) => KazaDebt) => {
    setDebt((prev) => {
      const updated = updater(prev);
      try {
        localStorage.setItem('salatimus_kaza_debt', JSON.stringify(updated));
      } catch {
        // Quota error fallback
      }
      return updated;
    });
  };

  const handleAdjust = (field: keyof Omit<KazaDebt, 'dailyGoal' | 'lastUpdated'>, delta: number) => {
    updateDebt((prev) => ({
      ...prev,
      [field]: Math.max(0, prev[field] + delta),
      lastUpdated: new Date().toISOString().split('T')[0],
    }));
  };

  const handleApplyCalculation = () => {
    const calculated = calculateInitialKazaDebt(missedYears, missedMonths);
    updateDebt(() => calculated);
    setShowCalcModal(false);
  };

  const handleReset = () => {
    if (confirm('Tüm kaza namazı çetelesini sıfırlamak istediğinize emin misiniz?')) {
      updateDebt(() => DEFAULT_KAZA_DEBT);
    }
  };

  const estimate = estimateKazaCompletion(debt);

  const prayerItems: {
    key: keyof Omit<KazaDebt, 'dailyGoal' | 'lastUpdated' | 'fasting'>;
    nameTr: string;
    nameEn: string;
    nameId: string;
    fardhRakats: string;
  }[] = [
    { key: 'fajr', nameTr: 'Sabah', nameEn: 'Fajr', nameId: 'Subuh', fardhRakats: '2 Rekat Farz' },
    { key: 'dhuhr', nameTr: 'Öğle', nameEn: 'Dhuhr', nameId: 'Dzuhur', fardhRakats: '4 Rekat Farz' },
    { key: 'asr', nameTr: 'İkindi', nameEn: 'Asr', nameId: 'Ashar', fardhRakats: '4 Rekat Farz' },
    { key: 'maghrib', nameTr: 'Akşam', nameEn: 'Maghrib', nameId: 'Maghrib', fardhRakats: '3 Rekat Farz' },
    { key: 'isha', nameTr: 'Yatsı', nameEn: 'Isha', nameId: 'Isya', fardhRakats: '4 Rekat Farz' },
    { key: 'witr', nameTr: 'Vitir Vacip', nameEn: 'Witr', nameId: 'Witir', fardhRakats: '3 Rekat Vacip' },
  ];

  if (!isLoaded) {
    return null;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Hero Overview Card - Solid Luxury Style */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-rose-400">
              <TrendingDown className="h-5 w-5 text-gold-400" />
              <h2 className="text-xl font-bold text-white">Kaza Namazı Çetelesi & Takip</h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Geçmişte kılınamamış farz ve vitir namazı borçlarınızı hesaplayın ve düzenli olarak sıfırlayın.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCalcModal(true)}
              className="flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-semibold text-gold-300 hover:border-gold-400 transition"
            >
              <Calculator className="h-4 w-4 text-gold-400" />
              <span>Yıldan Hesapla</span>
            </button>
            <button
              onClick={handleReset}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-white transition"
              title="Çeteleyi Sıfırla"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Milestone & Projection Banner */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-center">
            <span className="text-xs text-slate-400 font-medium">Toplam Kalan Kaza Vakti</span>
            <p className="text-2xl font-bold font-mono text-white mt-1">
              {estimate.totalPrayersRemaining.toLocaleString()} <span className="text-xs font-sans text-slate-500">vakit</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-center">
            <span className="text-xs text-slate-400 font-medium">Günlük Hedef Hız</span>
            <div className="flex items-center justify-center gap-2 mt-1">
              <button
                onClick={() => updateDebt((p) => ({ ...p, dailyGoal: Math.max(1, p.dailyGoal - 1) }))}
                className="h-6 w-6 flex items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                -
              </button>
              <span className="text-xl font-bold font-mono text-gold-400">+{debt.dailyGoal}</span>
              <button
                onClick={() => updateDebt((p) => ({ ...p, dailyGoal: p.dailyGoal + 1 }))}
                className="h-6 w-6 flex items-center justify-center rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              >
                +
              </button>
              <span className="text-xs text-slate-400 font-sans">günlük set</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-center">
            <span className="text-xs text-rose-400 font-medium flex items-center justify-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-gold-400" />
              Tahmini Borç Bitiş
            </span>
            <p className="text-sm font-bold text-gold-300 font-sans mt-1">
              {estimate.totalPrayersRemaining > 0 ? estimate.estimatedCompletionDate : 'Borcunuz Yok! 🎉'}
            </p>
          </div>
        </div>
      </div>

      {/* 6 Prayer Debt Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {prayerItems.map((item) => {
          const count = debt[item.key];
          return (
            <div
              key={item.key}
              className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 space-y-3 shadow-sm hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white">
                    {language === 'tr' ? item.nameTr : language === 'id' ? item.nameId : item.nameEn}
                  </h4>
                  <span className="text-[11px] text-slate-400">{item.fardhRakats}</span>
                </div>

                <div className="flex items-center gap-1">
                  <span className="text-2xl font-extrabold font-mono text-gold-300">
                    {count}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                <button
                  onClick={() => handleAdjust(item.key, -5)}
                  className="rounded-xl border border-slate-800 bg-slate-950 py-1.5 text-xs font-bold text-rose-400 hover:bg-slate-800 transition"
                >
                  -5
                </button>
                <button
                  onClick={() => handleAdjust(item.key, -1)}
                  className="rounded-xl border border-rose-500/50 bg-rose-950/40 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-900/60 transition"
                >
                  -1
                </button>
                <button
                  onClick={() => handleAdjust(item.key, 1)}
                  className="rounded-xl border border-slate-800 bg-slate-950 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-800 transition"
                >
                  +1
                </button>
                <button
                  onClick={() => handleAdjust(item.key, 5)}
                  className="rounded-xl border border-slate-800 bg-slate-950 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-800 transition"
                >
                  +5
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Missed Ramadan Fasting Card */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gold-400" />
            Kaza Orucu Borcu (Ramazan)
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Geçmiş Ramazan aylarında tutulamayan oruç günleri.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-2xl font-extrabold font-mono text-gold-300">
            {debt.fasting} <span className="text-xs font-sans text-slate-400">gün</span>
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleAdjust('fasting', -1)}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-rose-500/50 bg-rose-950/40 text-xs font-bold text-rose-300 hover:bg-rose-900/60"
            >
              -1
            </button>
            <button
              onClick={() => handleAdjust('fasting', 1)}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-xs font-bold text-slate-300 hover:bg-slate-800"
            >
              +1
            </button>
          </div>
        </div>
      </div>

      {/* Initial Calculation Modal */}
      {showCalcModal && (
        <div
          onClick={() => setShowCalcModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            className="flex max-h-[90vh] w-full max-w-md flex-col rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Calculator className="h-5 w-5 text-gold-400" />
              Kaza Namazı Borcu Hesaplayıcı
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Buluğ çağından itibaren kılınmamış tahmini yıl ve ay miktarını girin:
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="text-xs text-slate-300 font-semibold">Kaç Yıl Kaza Borcunuz Var?</label>
                <input
                  type="number"
                  min="0"
                  max="70"
                  value={missedYears}
                  onChange={(e) => setMissedYears(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full mt-1 rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-semibold">Ekstra Kaç Ay?</label>
                <input
                  type="number"
                  min="0"
                  max="11"
                  value={missedMonths}
                  onChange={(e) => setMissedMonths(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full mt-1 rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-gold-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
              <span className="text-xs text-slate-400">Hesaplanacak Vakit Sayısı</span>
              <p className="text-xl font-bold font-mono text-gold-400 mt-0.5">
                {(missedYears * 365 + missedMonths * 30) * 6} vakit namaz
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowCalcModal(false)}
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                İptal
              </button>
              <button
                onClick={handleApplyCalculation}
                className="flex-1 rounded-xl bg-gold-500 hover:bg-gold-400 py-2 text-xs font-bold text-slate-950 transition"
              >
                Çeteleye Aktar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
