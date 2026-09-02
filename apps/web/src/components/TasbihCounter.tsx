'use client';

import React, { useState, useEffect } from 'react';
import {
  SupportedLanguage,
  DHIKR_PRESETS,
  DhikrItem,
  getTranslation,
} from '@salatimus/core';
import { CircleDot, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface TasbihCounterProps {
  language: SupportedLanguage;
}

// Global module-level AudioContext singleton to strictly prevent hardware context exhaustion across mounts
let globalAudioCtx: AudioContext | null = null;

const TASBIH_STORAGE_KEY = 'salatimus_tasbih_v1';

interface SavedTasbihState {
  count: number;
  laps: number;
  selectedDhikrId: string;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
}

export function TasbihCounter({ language }: TasbihCounterProps) {
  const t = getTranslation(language);
  const [selectedDhikr, setSelectedDhikr] = useState<DhikrItem>(DHIKR_PRESETS[0]);
  const [count, setCount] = useState<number>(0);
  const [laps, setLaps] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [vibrateEnabled, setVibrateEnabled] = useState<boolean>(true);
  const [ripple, setRipple] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load persisted state on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(TASBIH_STORAGE_KEY);
      if (saved) {
        const parsed: Partial<SavedTasbihState> = JSON.parse(saved);
        if (typeof parsed.count === 'number') setCount(parsed.count);
        if (typeof parsed.laps === 'number') setLaps(parsed.laps);
        if (typeof parsed.soundEnabled === 'boolean') setSoundEnabled(parsed.soundEnabled);
        if (typeof parsed.vibrateEnabled === 'boolean') setVibrateEnabled(parsed.vibrateEnabled);
        if (typeof parsed.selectedDhikrId === 'string') {
          const preset = DHIKR_PRESETS.find((d) => d.id === parsed.selectedDhikrId);
          if (preset) setSelectedDhikr(preset);
        }
      }
    } catch {
      // LocalStorage access error fallback
    }
    setIsLoaded(true);
  }, []);

  // Persist state on change (skip the initial pre-load render to avoid clobbering saved state with defaults)
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const toSave: SavedTasbihState = {
        count,
        laps,
        selectedDhikrId: selectedDhikr.id,
        soundEnabled,
        vibrateEnabled,
      };
      localStorage.setItem(TASBIH_STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Quota error fallback
    }
  }, [isLoaded, count, laps, selectedDhikr.id, soundEnabled, vibrateEnabled]);

  const playClickSound = () => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      if (!globalAudioCtx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        globalAudioCtx = new AudioCtx();
      }
      const ctx = globalAudioCtx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {
      // Audio context error fallback
    }
  };

  const handleIncrement = () => {
    setRipple(true);
    setTimeout(() => setRipple(false), 200);

    playClickSound();

    if (count >= selectedDhikr.target) {
      // Rollover to 1 for next lap
      setCount(1);
      setLaps((l) => l + 1);
      if (vibrateEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(20);
      }
      return;
    }

    const next = count + 1;
    setCount(next);

    if (vibrateEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      if (next === selectedDhikr.target) {
        navigator.vibrate([100, 50, 100]); // Celebration pattern on reaching target
      } else {
        navigator.vibrate(20);
      }
    }
  };

  const handleReset = () => {
    setCount(0);
    setLaps(0);
  };

  const handleSelectPreset = (dhikr: DhikrItem) => {
    setSelectedDhikr(dhikr);
    setCount(0);
  };

  const progress = Math.min(100, Math.round((count / selectedDhikr.target) * 100));

  // DhikrItem has no Arabic/Malay title/meaning fields yet — 'ar' and 'ms' intentionally
  // fall back to English rather than Turkish/Indonesian.
  const getDhikrText = (tr: string, id: string, en: string): string =>
    language === 'tr' ? tr : language === 'id' ? id : en;

  return (
    <div className="mx-auto max-w-lg space-y-6 pb-12">
      {/* Top Header - Solid Flat Style */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 text-center shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-rose-400">
            <CircleDot className="h-5 w-5 text-gold-400" />
            <h2 className="text-lg font-bold text-white">{t.tasbih.title}</h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                soundEnabled
                  ? 'border-slate-700 bg-slate-800 text-gold-400'
                  : 'border-slate-800 bg-slate-950 text-slate-500'
              }`}
              title="Sound Toggle"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <button
              onClick={handleReset}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
              title={t.tasbih.reset}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Selected Dhikr Display */}
        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950 p-5">
          <p className="text-3xl font-bold font-serif text-gold-300">
            {selectedDhikr.arabic}
          </p>
          <h3 className="text-base font-bold text-white mt-2">
            {getDhikrText(selectedDhikr.titleTr, selectedDhikr.titleId, selectedDhikr.titleEn)}
          </h3>
          <p className="text-xs text-rose-400 italic mt-0.5">
            {selectedDhikr.transliteration}
          </p>
          <p className="text-xs text-slate-400 mt-2">
            {getDhikrText(selectedDhikr.meaningTr, selectedDhikr.meaningId, selectedDhikr.meaningEn)}
          </p>
        </div>
      </div>

      {/* Main Tactile Button Disc - Solid Luxury Minimal */}
      <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-sm">
        <div className="relative flex items-center justify-center">
          {/* Circular SVG Progress (Solid Gold Stroke) */}
          <svg className="h-64 w-64 -rotate-90 transform" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r="85"
              className="stroke-slate-800"
              strokeWidth="10"
              fill="transparent"
            />
            <circle
              cx="100"
              cy="100"
              r="85"
              stroke="#f59e0b"
              strokeWidth="10"
              strokeDasharray={2 * Math.PI * 85}
              strokeDashoffset={2 * Math.PI * 85 - (progress / 100) * (2 * Math.PI * 85)}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-150"
            />
          </svg>

          {/* Interactive Tap Button */}
          <button
            onClick={handleIncrement}
            className={`absolute h-48 w-48 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-100 active:scale-95 select-none ${
              ripple
                ? 'border-rose-500 bg-slate-800 scale-95'
                : 'border-slate-700 bg-slate-950 hover:border-slate-500'
            }`}
          >
            <span className="text-5xl font-extrabold font-mono text-white tracking-tight">
              {count}
            </span>
            <span className="text-xs font-semibold text-gold-400 mt-1 uppercase tracking-wider">
              {t.tasbih.target}: {selectedDhikr.target}
            </span>
            {laps > 0 && (
              <span className="text-[10px] text-rose-400 font-mono mt-0.5">
                Tur / Lap: {laps}
              </span>
            )}
          </button>
        </div>

        <p className="text-xs text-slate-500 mt-6 font-medium">
          {t.tasbih.tapToCount}
        </p>
      </div>

      {/* Preset Adhkar Selector */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-4">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2">
          Zikir Seçimi / Presets
        </span>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {DHIKR_PRESETS.map((preset) => {
            const isCurrent = selectedDhikr.id === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className={`flex items-center justify-between p-3 rounded-xl border text-left transition ${
                  isCurrent
                    ? 'border-gold-500 bg-slate-800 text-white shadow-sm'
                    : 'border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                }`}
              >
                <div className="truncate">
                  <p className="text-xs font-bold text-white truncate">
                    {language === 'tr' ? preset.titleTr : preset.titleEn}
                  </p>
                  <span className="text-[10px] text-gold-400 font-mono">
                    {preset.target}x
                  </span>
                </div>
                <span className="text-sm font-serif text-rose-400">
                  {preset.arabic.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
