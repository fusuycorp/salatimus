'use client';

import React, { useState } from 'react';
import { useSalatimusState } from '../lib/useSalatimusState';
import { Navbar } from '../components/Navbar';
import { NavigationTabs } from '../components/BottomNav';
import { PrayerDashboard } from '../components/PrayerDashboard';
import { QiblaCompass } from '../components/QiblaCompass';
import { QuranReader } from '../components/QuranReader';
import { AdhkarView } from '../components/AdhkarView';
import { KazaTracker } from '../components/KazaTracker';
import { TasbihCounter } from '../components/TasbihCounter';
import { HijriCalendarView } from '../components/HijriCalendarView';
import { MosqueFinder } from '../components/MosqueFinder';
import { LocationModal } from '../components/LocationModal';
import { SettingsModal } from '../components/SettingsModal';
import { AboutModal } from '../components/AboutModal';
import { ShieldCheck, AlertTriangle, X } from 'lucide-react';

export default function HomePage() {
  const {
    isMounted,
    location,
    setLocation,
    authority,
    setAuthority,
    asrJuristic,
    setAsrJuristic,
    language,
    setLanguage,
    activeTab,
    setActiveTab,
    locateUserGps,
    isLocating,
    gpsError,
    clearGpsError,
  } = useSalatimusState();

  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  if (!isMounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gold-500 border-t-transparent" />
          <p className="text-sm font-semibold text-gold-400">Salatimus yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-950">
      <div>
        {/* Top Navbar */}
        <Navbar
          location={location}
          language={language}
          onOpenLocationModal={() => setShowLocationModal(true)}
          onOpenSettingsModal={() => setShowSettingsModal(true)}
          onOpenAboutModal={() => setShowAboutModal(true)}
          onLocateGps={locateUserGps}
          isLocating={isLocating}
          onSelectLanguage={setLanguage}
        />

        {/* Tab Navigation */}
        <NavigationTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          language={language}
        />

        {/* Main Content Area */}
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          {activeTab === 'times' && (
            <PrayerDashboard
              location={location}
              authority={authority}
              asrJuristic={asrJuristic}
              language={language}
              onOpenLocationModal={() => setShowLocationModal(true)}
            />
          )}

          {activeTab === 'qibla' && (
            <QiblaCompass location={location} language={language} />
          )}

          {activeTab === 'quran' && <QuranReader language={language} />}

          {activeTab === 'adhkar' && <AdhkarView language={language} />}

          {activeTab === 'kaza' && <KazaTracker language={language} />}

          {activeTab === 'tasbih' && <TasbihCounter language={language} />}

          {activeTab === 'calendar' && <HijriCalendarView language={language} />}

          {activeTab === 'mosques' && (
            <MosqueFinder location={location} language={language} />
          )}
        </main>
      </div>

      {/* Footer (Desktop & Tablet) */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-8 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4 space-y-3">
          <div className="flex items-center justify-center gap-4 text-xs font-semibold">
            <button
              onClick={() => setShowAboutModal(true)}
              className="text-gold-400 hover:text-gold-300 transition underline underline-offset-4"
            >
              Hakkında & Gizlilik Beyanı
            </button>
            <span>•</span>
            <button
              onClick={() => setShowSettingsModal(true)}
              className="text-slate-400 hover:text-white transition"
            >
              Ayarlar
            </button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>%100 Ücretsiz • Reklamsız • Sıfır Veri Toplama • Açık Kaynaklı Vakıf</span>
          </p>

          <p className="text-[11px] text-slate-600">
            © {new Date().getFullYear()} Salatimus. Tüm hakları ümmet-i Muhammed&apos;e vakfedilmiştir (Fī Sabīlillāh).
          </p>
        </div>
      </footer>

      {/* Global Modals */}
      {showLocationModal && (
        <LocationModal
          currentLocation={location}
          language={language}
          onSelectLocation={setLocation}
          onLocateGps={locateUserGps}
          isLocating={isLocating}
          onClose={() => setShowLocationModal(false)}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          authority={authority}
          setAuthority={setAuthority}
          asrJuristic={asrJuristic}
          setAsrJuristic={setAsrJuristic}
          language={language}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showAboutModal && (
        <AboutModal
          language={language}
          onClose={() => setShowAboutModal(false)}
        />
      )}

      {/* GPS error toast — geolocation resolves after the LocationModal has already
          closed, so its failure needs a page-level surface, not just an inline message. */}
      {gpsError && (
        <div className="fixed bottom-4 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-2xl border border-rose-800 bg-slate-900 px-4 py-3 text-xs text-rose-200 shadow-xl">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
          <span className="flex-1">{gpsError}</span>
          <button
            onClick={clearGpsError}
            className="shrink-0 text-rose-400 hover:text-white"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
