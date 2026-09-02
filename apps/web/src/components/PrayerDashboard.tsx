'use client';

import React, { useState, useEffect } from 'react';
import {
  LocationInfo,
  CalculationAuthority,
  AsrJuristic,
  SupportedLanguage,
  getPrayerTimes,
  calculatePrayerCountdown,
  getMonthlyPrayerTimes,
  getTranslation,
  PrayerName,
} from '@salatimus/core';
import {
  Sunrise,
  Sun,
  Sunset,
  Moon,
  Clock,
  CalendarDays,
  Sparkles,
  MapPin,
  ChevronRight,
  X,
  Printer,
  Flame,
} from 'lucide-react';

interface PrayerDashboardProps {
  location: LocationInfo;
  authority: CalculationAuthority;
  asrJuristic: AsrJuristic;
  language: SupportedLanguage;
  onOpenLocationModal: () => void;
}

export function PrayerDashboard({
  location,
  authority,
  asrJuristic,
  language,
  onOpenLocationModal,
}: PrayerDashboardProps) {
  const t = getTranslation(language);
  const [now, setNow] = useState<Date>(new Date());
  const [showImsakiyeModal, setShowImsakiyeModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Memoize daily astronomical calculations so they don't re-run every 1000ms tick.
  // Keyed on the location's own local calendar day, not UTC — otherwise this stays on
  // yesterday's data for hours after local midnight in every timezone ahead of UTC.
  const todayKey = now.toLocaleDateString('en-CA', { timeZone: location.timezone });
  const prayerTimes = React.useMemo(() => {
    return getPrayerTimes({
      location,
      date: now,
      authority,
      asrJuristic,
    });
    // `now` is deliberately excluded: only the calendar day (`todayKey`) should trigger a
    // recalculation, not every 1000ms tick — `calculatePrayerTimes` only reads the day off
    // whatever `date` it's given, not the time-of-day, so this is safe.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, authority, asrJuristic, todayKey]);

  const countdown = calculatePrayerCountdown(prayerTimes, now);

  const prayerCards: {
    key: PrayerName;
    name: string;
    time: string;
    icon: React.ElementType;
  }[] = [
    { key: 'fajr', name: t.prayers.fajr, time: prayerTimes.times.fajr, icon: Moon },
    { key: 'sunrise', name: t.prayers.sunrise, time: prayerTimes.times.sunrise, icon: Sunrise },
    { key: 'dhuhr', name: t.prayers.dhuhr, time: prayerTimes.times.dhuhr, icon: Sun },
    { key: 'asr', name: t.prayers.asr, time: prayerTimes.times.asr, icon: Sun },
    { key: 'maghrib', name: t.prayers.maghrib, time: prayerTimes.times.maghrib, icon: Sunset },
    { key: 'isha', name: t.prayers.isha, time: prayerTimes.times.isha, icon: Moon },
  ];

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (countdown.progressPercentage / 100) * circumference;

  return (
    <div className="space-y-6 pb-12">
      {/* Clean Solid Luxury Hero Card */}
      <div className="relative rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left info */}
          <div className="text-center md:text-left space-y-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3.5 py-1 text-xs font-semibold text-rose-300 border border-slate-700">
                <Sparkles className="h-3 w-3 text-gold-400" />
                {prayerTimes.hijri.formatted}
              </span>
              <span className="rounded-full bg-slate-950 px-3 py-1 text-[11px] font-medium text-slate-400 border border-slate-800">
                {prayerTimes.meta.authorityName}
              </span>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold flex items-center justify-center md:justify-start gap-1">
                <Flame className="h-3.5 w-3.5 text-rose-400" />
                <span>{t.dashboard.nextPrayer}:</span>{' '}
                <span className="text-gold-400 font-bold text-sm">
                  {t.prayers[countdown.nextPrayer]} ({countdown.nextPrayerTime})
                </span>
              </p>
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white font-mono mt-1">
                {countdown.remainingFormatted}
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                {t.dashboard.timeRemaining}
              </p>
            </div>

            <div className="pt-1 flex flex-wrap gap-2 justify-center md:justify-start">
              <button
                onClick={onOpenLocationModal}
                className="flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500 hover:text-white transition"
              >
                <MapPin className="h-3.5 w-3.5 text-gold-400" />
                <span>{location.name}, {location.countryName}</span>
                <ChevronRight className="h-3 w-3 text-slate-500" />
              </button>

              <button
                onClick={() => setShowImsakiyeModal(true)}
                className="flex items-center gap-1.5 rounded-xl bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:border-gold-500 hover:text-gold-300 transition"
              >
                <CalendarDays className="h-3.5 w-3.5 text-gold-400" />
                <span>{t.dashboard.monthlyImsakiye}</span>
              </button>
            </div>
          </div>

          {/* Right: Circular Progress Meter (Solid Crisp Stroke) */}
          <div className="relative flex items-center justify-center">
            <svg className="h-40 w-40 -rotate-90 transform" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r={radius}
                className="stroke-slate-800"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="80"
                cy="80"
                r={radius}
                stroke="#f59e0b"
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <Clock className="h-5 w-5 text-gold-400 mb-0.5" />
              <span className="text-xl font-bold text-white font-mono">
                {String(now.getHours()).padStart(2, '0')}:{String(now.getMinutes()).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                {countdown.progressPercentage}% {t.prayers[countdown.currentPrayer === 'none' ? 'isha' : countdown.currentPrayer]}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Prayer Times Cards Grid - Clean, Flat, Solid Surfaces */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
        {prayerCards.map((card) => {
          const isCurrent = countdown.currentPrayer === card.key;
          const isNext = countdown.nextPrayer === card.key;
          const Icon = card.icon;

          return (
            <div
              key={card.key}
              className={`relative rounded-2xl p-4 transition-all duration-150 ${
                isCurrent
                  ? 'border-2 border-rose-500 bg-slate-900 shadow-md'
                  : isNext
                  ? 'border border-gold-400 bg-slate-900'
                  : 'border border-slate-800 bg-slate-900/60 hover:border-slate-700'
              }`}
            >
              {/* Active / Next Badges */}
              {isCurrent && (
                <div className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              )}
              {isNext && (
                <span className="absolute right-2 top-2 rounded-md bg-slate-800 border border-gold-500/60 px-1.5 py-0.5 text-[9px] font-bold text-gold-300">
                  NEXT
                </span>
              )}

              <div className="flex items-center gap-2 mb-2">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                    isCurrent
                      ? 'bg-rose-500 text-slate-950 font-bold'
                      : isNext
                      ? 'bg-slate-800 text-gold-400 border border-slate-700'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span
                  className={`text-xs font-semibold uppercase tracking-wider ${
                    isCurrent ? 'text-rose-400' : isNext ? 'text-gold-300' : 'text-slate-400'
                  }`}
                >
                  {card.name}
                </span>
              </div>

              <div className="mt-1">
                <span
                  className={`text-2xl font-bold font-mono tracking-tight ${
                    isCurrent ? 'text-white' : isNext ? 'text-gold-200' : 'text-slate-200'
                  }`}
                >
                  {card.time}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Spiritual & Karahah Indicators */}
      {prayerTimes.spiritualTimes && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
            <span className="text-[11px] text-slate-400">İşrak (Dhuha / Kerahet Sonu)</span>
            <p className="text-sm font-bold text-slate-200 font-mono mt-0.5">{prayerTimes.spiritualTimes.israk}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
            <span className="text-[11px] text-slate-400">İstiva (Öğle Keraheti)</span>
            <p className="text-sm font-bold text-slate-200 font-mono mt-0.5">{prayerTimes.spiritualTimes.istiwaKarahah}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
            <span className="text-[11px] text-slate-400">Gurub (Akşam Keraheti)</span>
            <p className="text-sm font-bold text-slate-200 font-mono mt-0.5">{prayerTimes.spiritualTimes.ghurubKarahah}</p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center">
            <span className="text-[11px] text-rose-300">Teheccüd (Gecenin 1/3&apos;ü)</span>
            <p className="text-sm font-bold text-gold-400 font-mono mt-0.5">{prayerTimes.spiritualTimes.tahajjudPeak}</p>
          </div>
        </div>
      )}

      {/* Monthly Imsakiye Modal - Clean Solid Minimal */}
      {showImsakiyeModal && (
        <ImsakiyeModal
          location={location}
          authority={authority}
          asrJuristic={asrJuristic}
          language={language}
          onClose={() => setShowImsakiyeModal(false)}
        />
      )}
    </div>
  );
}

function ImsakiyeModal({
  location,
  authority,
  asrJuristic,
  language,
  onClose,
}: {
  location: LocationInfo;
  authority: CalculationAuthority;
  asrJuristic: AsrJuristic;
  language: SupportedLanguage;
  onClose: () => void;
}) {
  const t = getTranslation(language);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Memoize monthly calculation to avoid heavy recalculation every 1-second tick
  const monthly = React.useMemo(() => {
    return getMonthlyPrayerTimes({
      location,
      year: currentYear,
      month: currentMonth,
      authority,
      asrJuristic,
    });
  }, [location, currentYear, currentMonth, authority, asrJuristic]);

  const monthNames = [
    'Ocak / January', 'Şubat / February', 'Mart / March', 'Nisan / April',
    'Mayıs / May', 'Haziran / June', 'Temmuz / July', 'Ağustos / August',
    'Eylül / September', 'Ekim / October', 'Kasım / November', 'Aralık / December',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-gold-400" />
              {t.dashboard.monthlyImsakiye} — {location.name}
            </h3>
            <p className="text-xs text-slate-400">
              {monthNames[currentMonth - 1]} {currentYear} • {monthly[0]?.meta.authorityName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex h-8 items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 text-xs text-slate-300 hover:bg-slate-700"
              title="Print"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Yazdır</span>
            </button>
            <button
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modal Body / Table */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-800 bg-slate-900 text-xs uppercase text-gold-300">
                <tr>
                  <th className="px-4 py-3">Tarih</th>
                  <th className="px-4 py-3">Hicri</th>
                  <th className="px-4 py-3">{t.prayers.fajr}</th>
                  <th className="px-4 py-3">{t.prayers.sunrise}</th>
                  <th className="px-4 py-3">{t.prayers.dhuhr}</th>
                  <th className="px-4 py-3">{t.prayers.asr}</th>
                  <th className="px-4 py-3">{t.prayers.maghrib}</th>
                  <th className="px-4 py-3">{t.prayers.isha}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {monthly.map((row) => {
                  const isToday = row.date === now.toISOString().split('T')[0];
                  return (
                    <tr
                      key={row.date}
                      className={
                        isToday
                          ? 'bg-slate-800 font-bold text-gold-200'
                          : 'hover:bg-slate-900/60 text-slate-300'
                      }
                    >
                      <td className="px-4 py-2.5 whitespace-nowrap">{row.date}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap text-rose-400 font-sans">
                        {row.hijri.day} {row.hijri.monthNameTr}
                      </td>
                      <td className="px-4 py-2.5">{row.times.fajr}</td>
                      <td className="px-4 py-2.5">{row.times.sunrise}</td>
                      <td className="px-4 py-2.5">{row.times.dhuhr}</td>
                      <td className="px-4 py-2.5">{row.times.asr}</td>
                      <td className="px-4 py-2.5 text-gold-400 font-semibold">{row.times.maghrib}</td>
                      <td className="px-4 py-2.5">{row.times.isha}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
