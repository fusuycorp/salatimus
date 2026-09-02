'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { LocationInfo, SupportedLanguage, getQiblaInfo, getTranslation } from '@salatimus/core';
import { Compass, Navigation, CheckCircle2 } from 'lucide-react';

interface QiblaCompassProps {
  location: LocationInfo;
  language: SupportedLanguage;
}

// iOS Safari requires an explicit user-gesture permission grant before firing orientation
// events, via a non-standard static method not present in TypeScript's DOM lib types.
type IosDeviceOrientationEventConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

// iOS Safari (pre-absolute-event support) exposes true compass heading via this
// non-standard field instead of deriving it from `alpha`.
interface WebkitOrientationEvent extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

export function QiblaCompass({ location, language }: QiblaCompassProps) {
  const t = getTranslation(language);
  const qiblaInfo = useMemo(() => getQiblaInfo(location.coordinates), [location]);

  const [deviceHeading, setDeviceHeading] = useState<number>(0);
  const [hasOrientationSensor, setHasOrientationSensor] = useState<boolean>(false);
  const [needsIosPermission, setNeedsIosPermission] = useState<boolean>(false);
  const [manualHeading, setManualHeading] = useState<number>(0);

  const prevHeadingRef = React.useRef<number>(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof (DeviceOrientationEvent as IosDeviceOrientationEventConstructor).requestPermission === 'function'
    ) {
      setNeedsIosPermission(true);
    }

    let rafId: number | null = null;
    let receivedAbsoluteEvent = false;

    // Some browsers fire both 'deviceorientationabsolute' and 'deviceorientation' for the
    // same physical motion; once we've seen a real absolute reading, ignore the relative
    // one so the EMA smoothing below doesn't run twice per motion (mild over-smoothing).
    const handleOrientation = (e: DeviceOrientationEvent, isAbsolute: boolean) => {
      if (isAbsolute) {
        receivedAbsoluteEvent = true;
      } else if (receivedAbsoluteEvent) {
        return;
      }

      let heading: number | null = null;

      const webkitHeading = (e as WebkitOrientationEvent).webkitCompassHeading;
      if (typeof webkitHeading === 'number') {
        heading = webkitHeading;
      } else if (e.alpha !== null) {
        heading = 360 - e.alpha;
      }

      if (heading !== null) {
        // Exponential Moving Average (EMA) smoothing for liquid-smooth needle motion
        const raw = Math.round(heading);
        const smoothed = Math.round(prevHeadingRef.current + (raw - prevHeadingRef.current) * 0.3);
        prevHeadingRef.current = smoothed;

        if (rafId === null) {
          rafId = requestAnimationFrame(() => {
            setDeviceHeading(smoothed);
            setHasOrientationSensor(true);
            setNeedsIosPermission(false);
            rafId = null;
          });
        }
      }
    };

    const handleAbsolute = (e: Event) => handleOrientation(e as DeviceOrientationEvent, true);
    const handleRelative = (e: Event) => handleOrientation(e as DeviceOrientationEvent, false);

    if (typeof window !== 'undefined' && window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientationabsolute', handleAbsolute, true);
      window.addEventListener('deviceorientation', handleRelative, true);
    }

    return () => {
      if (typeof window !== 'undefined') {
        if (rafId !== null) cancelAnimationFrame(rafId);
        window.removeEventListener('deviceorientationabsolute', handleAbsolute);
        window.removeEventListener('deviceorientation', handleRelative);
      }
    };
  }, []);

  const requestIosPermission = async () => {
    const iosDeviceOrientationEvent = DeviceOrientationEvent as IosDeviceOrientationEventConstructor;
    if (
      typeof iosDeviceOrientationEvent !== 'undefined' &&
      typeof iosDeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        const res = await iosDeviceOrientationEvent.requestPermission();
        if (res === 'granted') {
          setNeedsIosPermission(false);
        }
      } catch (err) {
        console.error('iOS Sensor permission error:', err);
      }
    }
  };

  const effectiveHeading = hasOrientationSensor ? deviceHeading : manualHeading;
  const relativeKaabaAngle = (qiblaInfo.bearing - effectiveHeading + 360) % 360;
  const isFacingKaaba = relativeKaabaAngle <= 3 || relativeKaabaAngle >= 357;

  return (
    <div className="mx-auto max-w-xl space-y-6 pb-12">
      {/* Header Info */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 text-center shadow-sm">
        <div className="flex items-center justify-center gap-2 text-rose-400 mb-2">
          <Compass className="h-6 w-6 text-gold-400" />
          <h2 className="text-xl font-bold text-white">{t.qibla.title}</h2>
        </div>
        <p className="text-xs text-slate-400">
          {location.name}, {location.countryName} ({location.coordinates.latitude.toFixed(2)}°, {location.coordinates.longitude.toFixed(2)}°)
        </p>

        {/* Bearing and Distance Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
            <span className="text-xs text-slate-400 font-medium">{t.qibla.bearing}</span>
            <p className="text-3xl font-bold text-white font-mono mt-1">
              {qiblaInfo.bearing}° <span className="text-sm font-sans text-gold-400 font-semibold">{qiblaInfo.directionLabel}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
            <span className="text-xs text-slate-400 font-medium">{t.qibla.distance}</span>
            <p className="text-3xl font-bold text-gold-400 font-mono mt-1">
              {qiblaInfo.distanceKm.toLocaleString()} <span className="text-sm font-sans text-slate-500">km</span>
            </p>
          </div>
        </div>
      </div>

      {/* Solid Luxury Minimalist Compass Dial */}
      <div className="relative flex flex-col items-center justify-center rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-sm overflow-hidden">
        {/* Facing Kaaba Banner */}
        {isFacingKaaba && (
          <div className="absolute top-4 z-20 flex items-center gap-1.5 rounded-full bg-slate-950 border border-gold-400 px-4 py-1 text-xs font-bold text-gold-300">
            <CheckCircle2 className="h-4 w-4 text-gold-400" />
            {t.qibla.facingKaaba}
          </div>
        )}

        {/* Outer Ring */}
        <div
          className={`h-72 w-72 sm:h-80 sm:w-80 rounded-full transition-all duration-300 relative flex items-center justify-center ${
            isFacingKaaba
              ? 'ring-2 ring-gold-400'
              : 'ring-1 ring-slate-800'
          }`}
        >
          {/* Compass Dial Rotating - Pure Solid Dark */}
          <div
            className="absolute inset-0 rounded-full border-2 border-slate-800 bg-slate-950 transition-transform duration-200 ease-out"
            style={{ transform: `rotate(${-effectiveHeading}deg)` }}
          >
            {/* Cardinal Points */}
            <span className="absolute top-2.5 left-1/2 -translate-x-1/2 text-sm font-bold text-rose-500">N</span>
            <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">E</span>
            <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 text-sm font-bold text-slate-400">S</span>
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">W</span>

            {/* Subtle Inner Ring */}
            <div className="absolute inset-4 rounded-full border border-slate-900 pointer-events-none" />

            {/* Kaaba Direction Marker */}
            <div
              className="absolute left-1/2 top-1/2 h-full w-full -translate-x-1/2 -translate-y-1/2 pointer-events-none"
              style={{ transform: `rotate(${qiblaInfo.bearing}deg)` }}
            >
              <div className="absolute top-1 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gold-500 text-slate-950 font-bold text-xs">
                  🕋
                </div>
                <div className="h-3 w-0.5 bg-gold-500" />
              </div>
            </div>
          </div>

          {/* Center User Needle & Heading Display */}
          <div className="relative z-10 flex flex-col items-center justify-center rounded-full bg-slate-900 border border-slate-700 h-24 w-24 text-center">
            <Navigation
              className={`h-7 w-7 transition-all ${
                isFacingKaaba ? 'text-gold-400 scale-110' : 'text-rose-400'
              }`}
              style={{ transform: `rotate(${relativeKaabaAngle}deg)` }}
            />
            <span className="text-xs font-mono font-bold text-white mt-1">
              {effectiveHeading}°
            </span>
          </div>
        </div>

        {/* Instructions / Manual Simulation Bar */}
        <div className="mt-8 w-full max-w-sm text-center space-y-3">
          {needsIosPermission && (
            <button
              onClick={requestIosPermission}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gold-500 hover:bg-gold-400 text-slate-950 font-bold p-3 text-xs shadow-md transition"
            >
              <Compass className="h-4 w-4" />
              <span>Pusulayı Etkinleştir (iOS İzni Ver)</span>
            </button>
          )}

          <p className="text-xs text-slate-400">
            {hasOrientationSensor
              ? t.qibla.rotatePhone
              : t.qibla.sensorUnavailable}
          </p>

          {!hasOrientationSensor && !needsIosPermission && (
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Döndür / Rotate Dial</span>
                <span className="font-mono text-gold-400">{manualHeading}°</span>
              </div>
              <input
                type="range"
                min="0"
                max="360"
                value={manualHeading}
                onChange={(e) => setManualHeading(Number(e.target.value))}
                className="w-full accent-gold-500 bg-slate-800"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
