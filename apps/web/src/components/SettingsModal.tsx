'use client';

import React from 'react';
import {
  CalculationAuthority,
  AsrJuristic,
  SupportedLanguage,
  getTranslation,
} from '@salatimus/core';
import { Settings2, X, Scale, BookOpen } from 'lucide-react';

interface SettingsModalProps {
  authority: CalculationAuthority;
  setAuthority: (auth: CalculationAuthority) => void;
  asrJuristic: AsrJuristic;
  setAsrJuristic: (jur: AsrJuristic) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  onClose: () => void;
}

export function SettingsModal({
  authority,
  setAuthority,
  asrJuristic,
  setAsrJuristic,
  language,
  setLanguage,
  onClose,
}: SettingsModalProps) {
  const t = getTranslation(language);

  const authorities: { id: CalculationAuthority; name: string; region: string }[] = [
    { id: 'diyanet', name: 'Diyanet İşleri Başkanlığı', region: 'Türkiye & Avrupa Diasporası (DİTİB/IGMG)' },
    { id: 'jakim', name: 'JAKIM (E-Solat)', region: 'Malaysia & Singapore (MUIS)' },
    { id: 'kemenag', name: 'Kementerian Agama RI (SIHAT)', region: 'Indonesia' },
    { id: 'makkah', name: 'Umm al-Qura University', region: 'Suudi Arabistan & Körfez (GCC)' },
    { id: 'egypt', name: 'Egyptian General Authority', region: 'Mısır & Kuzey Afrika' },
    { id: 'karachi', name: 'Univ. of Islamic Sciences (Karachi)', region: 'Pakistan, Hindistan, Bangladeş' },
    { id: 'isna', name: 'ISNA (North America)', region: 'ABD & Kanada' },
    { id: 'mwl', name: 'Muslim World League (MWL)', region: 'Avrupa, İngiltere & Küresel GPS' },
  ];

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
        className="flex max-h-[90vh] w-full max-w-lg flex-col rounded-3xl border border-slate-800 bg-slate-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Settings2 className="h-5 w-5 text-gold-400" />
            Ayarlar & Hesaplama Yöntemi
          </h3>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Authority Selection */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Scale className="h-3.5 w-3.5 text-gold-400" />
              {t.dashboard.authority}
            </label>
            <div className="space-y-2">
              {authorities.map((auth) => {
                const isSelected = authority === auth.id;
                return (
                  <button
                    key={auth.id}
                    onClick={() => setAuthority(auth.id)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-gold-500 bg-slate-950 text-white shadow-sm'
                        : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:bg-slate-800/60'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{auth.name}</p>
                      <p className="text-[11px] text-slate-400">{auth.region}</p>
                    </div>
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-gold-400" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Asr Juristic (Madhab) */}
          <div className="space-y-3 border-t border-slate-800 pt-4">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 text-gold-400" />
              İkindi Vakti Hesabı (Fıkıh Mezhebi)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setAsrJuristic('standard')}
                className={`p-3 rounded-xl border text-center text-xs font-semibold transition ${
                  asrJuristic === 'standard'
                    ? 'border-gold-500 bg-slate-950 text-white'
                    : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:bg-slate-800/60'
                }`}
              >
                {t.dashboard.standardAsr} (Gölge = 1x)
              </button>
              <button
                onClick={() => setAsrJuristic('hanafi')}
                className={`p-3 rounded-xl border text-center text-xs font-semibold transition ${
                  asrJuristic === 'hanafi'
                    ? 'border-gold-500 bg-slate-950 text-white'
                    : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:bg-slate-800/60'
                }`}
              >
                {t.dashboard.hanafiAsr} (Gölge = 2x)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
