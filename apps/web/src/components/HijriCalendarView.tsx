'use client';

import React from 'react';
import {
  SupportedLanguage,
  getHijriDate,
  ISLAMIC_EVENTS,
  getUpcomingEvents,
  getTranslation,
} from '@salatimus/core';
import { Moon, Star, Sparkles } from 'lucide-react';

interface HijriCalendarViewProps {
  language: SupportedLanguage;
}

export function HijriCalendarView({ language }: HijriCalendarViewProps) {
  const t = getTranslation(language);
  const now = new Date();
  const hijri = getHijriDate(now);
  const upcomingEvents = getUpcomingEvents(hijri.month, hijri.day);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Top Hero: Current Hijri Date - Solid Minimal */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-sm text-center">
        <div className="flex items-center justify-center gap-2 text-rose-400 mb-2">
          <Moon className="h-6 w-6 text-gold-400" />
          <h2 className="text-xl font-bold text-white">{t.calendar.title}</h2>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950 p-6 max-w-md mx-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">
            {t.calendar.todayHijri}
          </span>
          <p className="text-3xl sm:text-4xl font-extrabold text-gold-300 font-serif mt-2">
            {hijri.day} {hijri.monthNameTr} {hijri.year} AH
          </p>
          <p className="text-xs text-slate-400 mt-2 font-mono">
            {now.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
      </div>

      {/* Islamic Events & Kandils List */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gold-400" />
            {t.calendar.kandils}
          </h3>
          <span className="text-xs text-slate-400 font-medium">1447 - 1448 Hicri Yılı</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {upcomingEvents.map((event) => {
            return (
              <div
                key={event.id}
                className="flex items-start justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 hover:border-slate-700 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-gold-400 text-xs">
                      <Star className="h-3.5 w-3.5" />
                    </span>
                    <h4 className="text-sm font-bold text-white">
                      {language === 'tr' ? event.titleTr : language === 'id' ? event.titleId : event.titleEn}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {language === 'tr' ? event.descriptionTr : event.descriptionEn}
                  </p>
                </div>

                <span className="ml-3 inline-flex items-center rounded-xl bg-slate-900 border border-slate-800 px-2.5 py-1 text-[11px] font-mono font-bold text-rose-300 whitespace-nowrap">
                  {event.hijriDate.day}/{event.hijriDate.month} Hicri
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
