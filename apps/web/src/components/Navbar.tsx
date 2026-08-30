'use client';

import React from 'react';
import {
  LocationInfo,
  SupportedLanguage,
  getTranslation,
} from '@salatimus/core';
import { MapPin, Navigation, Settings2, Sparkles, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  location: LocationInfo;
  language: SupportedLanguage;
  onOpenLocationModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenAboutModal: () => void;
  onLocateGps: () => void;
  isLocating: boolean;
  onSelectLanguage: (lang: SupportedLanguage) => void;
}

export function Navbar({
  location,
  language,
  onOpenLocationModal,
  onOpenSettingsModal,
  onOpenAboutModal,
  onLocateGps,
  isLocating,
  onSelectLanguage,
}: NavbarProps) {
  const t = getTranslation(language);

  const languages: { code: SupportedLanguage; label: string; flag: string }[] = [
    { code: 'tr', label: 'TR', flag: '🇹🇷' },
    { code: 'id', label: 'ID', flag: '🇮🇩' },
    { code: 'ms', label: 'MY', flag: '🇲🇾' },
    { code: 'en', label: 'EN', flag: '🇬🇧' },
    { code: 'ar', label: 'AR', flag: '🇸🇦' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand - Clean & Flat */}
        <button
          onClick={onOpenAboutModal}
          className="flex items-center gap-3 text-left group"
          title="About & Privacy Manifesto"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 border border-slate-700/80 text-gold-400 group-hover:border-gold-500 transition">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
              Salat<span className="text-rose-400">imus</span>
            </h1>
            <p className="hidden text-[10px] text-slate-400 sm:block font-medium">
              {t.tagline}
            </p>
          </div>
        </button>

        {/* Location & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Location Selector Pill */}
          <button
            onClick={onOpenLocationModal}
            className="flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-all hover:border-gold-500 hover:text-white sm:text-sm"
            title={t.dashboard.changeLocation}
          >
            <MapPin className="h-3.5 w-3.5 text-gold-400" />
            <span className="max-w-[120px] truncate sm:max-w-[180px]">
              {location.name}
            </span>
          </button>

          {/* GPS Locate Button */}
          <button
            onClick={onLocateGps}
            disabled={isLocating}
            className={`flex h-8 w-8 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:text-white ${
              isLocating ? 'animate-spin text-gold-400 border-gold-400' : ''
            }`}
            title={t.dashboard.locateGps}
          >
            <Navigation className="h-3.5 w-3.5" />
          </button>

          {/* Language Selector */}
          <div className="flex items-center rounded-lg border border-slate-800 bg-slate-900 p-0.5">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => onSelectLanguage(lang.code)}
                className={`rounded px-1.5 py-0.5 text-[11px] font-semibold transition ${
                  language === lang.code
                    ? 'bg-slate-800 text-gold-300 border border-slate-700'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={lang.label}
              >
                {lang.label}
              </button>
            ))}
          </div>

          {/* Privacy & About Manifesto Button */}
          <button
            onClick={onOpenAboutModal}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-gold-500 hover:text-gold-400"
            title="Privacy & Manifesto"
          >
            <ShieldCheck className="h-4 w-4" />
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettingsModal}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-slate-600 hover:text-white"
            title="Settings"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
