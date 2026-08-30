'use client';

import React, { useState } from 'react';
import {
  LocationInfo,
  SupportedLanguage,
  TURKEY_PROVINCES,
  MALAYSIA_ZONES,
  INDONESIA_CITIES,
  INTERNATIONAL_CITIES,
  searchLocations,
  getTranslation,
} from '@salatimus/core';
import { Search, MapPin, Navigation, X, Check } from 'lucide-react';

interface LocationModalProps {
  currentLocation: LocationInfo;
  language: SupportedLanguage;
  onSelectLocation: (loc: LocationInfo) => void;
  onLocateGps: () => void;
  isLocating: boolean;
  onClose: () => void;
}

export function LocationModal({
  currentLocation,
  language,
  onSelectLocation,
  onLocateGps,
  isLocating,
  onClose,
}: LocationModalProps) {
  const t = getTranslation(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'tr' | 'my' | 'id' | 'global'>('tr');

  const searchResults = searchQuery.trim() ? searchLocations(searchQuery) : [];

  const tabLocations = {
    tr: TURKEY_PROVINCES,
    my: MALAYSIA_ZONES,
    id: INDONESIA_CITIES,
    global: INTERNATIONAL_CITIES,
  };

  const displayedLocations = searchQuery.trim() ? searchResults : tabLocations[activeTab];

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <MapPin className="h-5 w-5 text-gold-400" />
            {t.dashboard.changeLocation}
          </h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & GPS Banner */}
        <div className="p-4 sm:p-6 space-y-3 border-b border-slate-800">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Şehir, ilçe veya ülke ara... (Search city or country)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-2xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-gold-400 focus:outline-none"
              autoFocus
            />
          </div>

          <button
            onClick={() => {
              onLocateGps();
              onClose();
            }}
            disabled={isLocating}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-slate-800 border border-slate-700 p-2.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition"
          >
            <Navigation className={`h-4 w-4 text-gold-400 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{t.dashboard.locateGps}</span>
          </button>

          {/* Country Tabs */}
          {!searchQuery.trim() && (
            <div className="flex gap-1.5 pt-1 overflow-x-auto">
              <button
                onClick={() => setActiveTab('tr')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'tr'
                    ? 'bg-slate-800 text-gold-300 border border-slate-700'
                    : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-slate-200'
                }`}
              >
                🇹🇷 Türkiye (81 İl)
              </button>
              <button
                onClick={() => setActiveTab('my')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'my'
                    ? 'bg-slate-800 text-gold-300 border border-slate-700'
                    : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-slate-200'
                }`}
              >
                🇲🇾 Malaysia (JAKIM)
              </button>
              <button
                onClick={() => setActiveTab('id')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'id'
                    ? 'bg-slate-800 text-gold-300 border border-slate-700'
                    : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-slate-200'
                }`}
              >
                🇮🇩 Indonesia (Kemenag)
              </button>
              <button
                onClick={() => setActiveTab('global')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === 'global'
                    ? 'bg-slate-800 text-gold-300 border border-slate-700'
                    : 'bg-slate-950 text-slate-400 border border-slate-850 hover:text-slate-200'
                }`}
              >
                🌍 Diaspora & Dünya
              </button>
            </div>
          )}
        </div>

        {/* Location List Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {displayedLocations.map((loc) => {
            const isSelected = currentLocation.id === loc.id;
            return (
              <button
                key={loc.id}
                onClick={() => {
                  onSelectLocation(loc);
                  onClose();
                }}
                className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                  isSelected
                    ? 'border-gold-500 bg-slate-950 text-white shadow-sm'
                    : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:bg-slate-850'
                }`}
              >
                <div className="truncate">
                  <h4 className="text-sm font-semibold text-white truncate">{loc.name}</h4>
                  <p className="text-[11px] text-slate-400 truncate">
                    {loc.countryName} {loc.state ? `• ${loc.state}` : ''} {loc.zoneCode ? `• ${loc.zoneCode}` : ''}
                  </p>
                </div>
                {isSelected && <Check className="h-4 w-4 text-gold-400 ml-2 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
