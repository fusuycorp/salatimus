'use client';

import React, { useState } from 'react';
import { SupportedLanguage, getTranslation } from '@salatimus/core';
import {
  Clock,
  Compass,
  BookOpen,
  CircleDot,
  Calendar,
  MapPin,
  Shield,
  TrendingDown,
  Sparkles,
  Layers,
} from 'lucide-react';

export type AppTab = 'times' | 'calendar' | 'quran' | 'qibla' | 'adhkar' | 'kaza' | 'tasbih' | 'mosques';

interface NavigationProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  language: SupportedLanguage;
}

export function NavigationTabs({ activeTab, onTabChange, language }: NavigationProps) {
  const t = getTranslation(language);

  // Group 1: Core Pillars (The Essence of Salatimus)
  const coreTabs = [
    { id: 'times', label: t.nav.times, icon: Clock },
    { id: 'calendar', label: t.nav.calendar, icon: Calendar },
  ] as const;

  // Group 2: Spiritual Companion Suite (Extra Features)
  const ibadahTabs = [
    { id: 'quran', label: t.nav.quran, icon: BookOpen },
    { id: 'qibla', label: t.nav.qibla, icon: Compass },
    { id: 'adhkar', label: t.nav.adhkar, icon: Shield },
    { id: 'kaza', label: t.nav.kaza, icon: TrendingDown },
    { id: 'tasbih', label: t.nav.tasbih, icon: CircleDot },
    { id: 'mosques', label: t.nav.mosques, icon: MapPin },
  ] as const;

  const isCoreActive = activeTab === 'times' || activeTab === 'calendar';
  const [activeGroup, setActiveGroup] = useState<'core' | 'ibadah'>(
    isCoreActive ? 'core' : 'ibadah'
  );

  const handleGroupSwitch = (group: 'core' | 'ibadah') => {
    setActiveGroup(group);
    if (group === 'core' && !isCoreActive) {
      onTabChange('times');
    } else if (group === 'ibadah' && isCoreActive) {
      onTabChange('quran');
    }
  };

  return (
    <div className="w-full border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md sticky top-[60px] z-30">
      <div className="mx-auto max-w-6xl px-4 py-2 space-y-2">
        {/* Top 2 Main Modes Switcher */}
        <div className="flex justify-center">
          <div className="flex rounded-2xl bg-slate-900 border border-slate-800 p-1">
            <button
              onClick={() => handleGroupSwitch('core')}
              className={`flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-bold transition-all ${
                isCoreActive || activeGroup === 'core'
                  ? 'bg-slate-800 text-gold-300 border border-slate-700 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="h-3.5 w-3.5 text-gold-400" />
              <span>Ana Odak (Vakit & Takvim)</span>
            </button>

            <button
              onClick={() => handleGroupSwitch('ibadah')}
              className={`flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-bold transition-all ${
                !isCoreActive || activeGroup === 'ibadah'
                  ? 'bg-slate-800 text-gold-300 border border-slate-700 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-rose-400" />
              <span>İbadet & Maneviyat Rehberi</span>
            </button>
          </div>
        </div>

        {/* Sub-Tabs Pill Selector for Active Mode */}
        <div className="flex justify-center overflow-x-auto pb-0.5">
          <div className="flex gap-1.5 flex-wrap justify-center">
            {activeGroup === 'core' ? (
              coreTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id as AppTab)}
                    className={`flex items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-gold-500/10 text-gold-300 border border-gold-500/40 shadow-sm'
                        : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-gold-400' : 'text-slate-500'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })
            ) : (
              ibadahTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id as AppTab)}
                    className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                      isActive
                        ? 'bg-rose-500/10 text-rose-300 border border-rose-500/40 shadow-sm'
                        : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-rose-400' : 'text-slate-500'}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Quick Navigation */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-950 px-2 py-1.5">
        <div className="flex items-center justify-around">
          <button
            onClick={() => {
              setActiveGroup('core');
              onTabChange('times');
            }}
            className={`flex flex-col items-center justify-center flex-1 py-1 ${
              activeTab === 'times' ? 'text-gold-400 font-bold' : 'text-slate-500'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span className="text-[10px] mt-0.5">Vakitler</span>
          </button>

          <button
            onClick={() => {
              setActiveGroup('core');
              onTabChange('calendar');
            }}
            className={`flex flex-col items-center justify-center flex-1 py-1 ${
              activeTab === 'calendar' ? 'text-gold-400 font-bold' : 'text-slate-500'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span className="text-[10px] mt-0.5">Takvim</span>
          </button>

          <button
            onClick={() => {
              setActiveGroup('ibadah');
              onTabChange('quran');
            }}
            className={`flex flex-col items-center justify-center flex-1 py-1 ${
              activeTab === 'quran' ? 'text-rose-400 font-bold' : 'text-slate-500'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span className="text-[10px] mt-0.5">Kur'an</span>
          </button>

          <button
            onClick={() => {
              setActiveGroup('ibadah');
              onTabChange('adhkar');
            }}
            className={`flex flex-col items-center justify-center flex-1 py-1 ${
              activeTab === 'adhkar' || activeTab === 'kaza' || activeTab === 'tasbih' || activeTab === 'qibla' || activeTab === 'mosques'
                ? 'text-rose-400 font-bold'
                : 'text-slate-500'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span className="text-[10px] mt-0.5">İbadetler</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
