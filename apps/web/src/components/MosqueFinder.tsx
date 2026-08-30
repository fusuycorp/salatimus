'use client';

import React from 'react';
import { LocationInfo, SupportedLanguage, getTranslation } from '@salatimus/core';
import { MapPin, Navigation, ExternalLink, Compass } from 'lucide-react';

interface MosqueFinderProps {
  location: LocationInfo;
  language: SupportedLanguage;
}

export function MosqueFinder({ location, language }: MosqueFinderProps) {
  const t = getTranslation(language);

  // Privacy-First: Query by city name instead of sending exact private coordinates
  const mapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=mosque+in+${encodeURIComponent(location.name + ', ' + location.countryName)}`;

  const famousMosques = [
    { name: 'Mescid-i Haram (Kaaba)', city: 'Makkah', country: 'Suudi Arabistan' },
    { name: 'Mescid-i Nebevi', city: 'Madinah', country: 'Suudi Arabistan' },
    { name: 'Ayasofya-i Kebir Cami-i Şerifi', city: 'İstanbul', country: 'Türkiye' },
    { name: 'Sultanahmet Camii (Mavi Cami)', city: 'İstanbul', country: 'Türkiye' },
    { name: 'Masjid Istiqlal', city: 'Jakarta', country: 'Endonezya' },
    { name: 'Masjid Putra', city: 'Putrajaya', country: 'Malezya' },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Top CTA - Solid Luxury Style */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 sm:p-8 shadow-sm text-center space-y-4">
        <div className="flex items-center justify-center gap-2 text-rose-400">
          <MapPin className="h-6 w-6 text-gold-400" />
          <h2 className="text-xl font-bold text-white">{t.nav.mosques}</h2>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
          Mevcut konumunuz etrafındaki en yakın camileri, mescitleri ve cuma namazı mekanlarını harita üzerinde görüntüleyin.
        </p>

        <div className="pt-2">
          <a
            href={mapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-2xl bg-slate-800 border border-slate-700 px-6 py-3 text-sm font-bold text-white hover:border-gold-500 hover:text-gold-300 transition"
          >
            <Navigation className="h-4 w-4 text-gold-400" />
            <span>Yakındaki Camileri Haritada Aç</span>
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
        </div>
      </div>

      {/* Prominent World Mosques List */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Compass className="h-4 w-4 text-gold-400" />
          Tarihi ve Merkezi Ulu Camiler
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {famousMosques.map((mosque) => (
            <div
              key={mosque.name}
              className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950 p-4 hover:border-slate-700 transition"
            >
              <div>
                <h4 className="text-sm font-bold text-white">{mosque.name}</h4>
                <p className="text-xs text-slate-400">
                  {mosque.city}, {mosque.country}
                </p>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mosque.name)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-gold-400 hover:border-gold-400 transition"
                title="Haritada Gör"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
