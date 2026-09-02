'use client';

import { useState, useEffect } from 'react';
import {
  LocationInfo,
  CalculationAuthority,
  AsrJuristic,
  SupportedLanguage,
  DEFAULT_LOCATION,
  getLocationById,
  findNearestLocation,
} from '@salatimus/core';

const STORAGE_KEY = 'salatimus_settings_v1';

interface SavedState {
  locationId?: string;
  customLocation?: LocationInfo;
  authority?: CalculationAuthority;
  asrJuristic?: AsrJuristic;
  language?: SupportedLanguage;
}

export type AppTab = 'times' | 'qibla' | 'quran' | 'adhkar' | 'kaza' | 'tasbih' | 'calendar' | 'mosques';

export function useSalatimusState() {
  const [isMounted, setIsMounted] = useState(false);
  const [location, setLocation] = useState<LocationInfo>(DEFAULT_LOCATION);
  const [authority, setAuthority] = useState<CalculationAuthority>('diyanet');
  const [asrJuristic, setAsrJuristic] = useState<AsrJuristic>('standard');
  const [language, setLanguage] = useState<SupportedLanguage>('tr');
  const [activeTab, setActiveTab] = useState<AppTab>('times');
  const [isLocating, setIsLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Load from localStorage on mount
  useEffect(() => {
    setIsMounted(true);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved: SavedState = JSON.parse(raw);
        if (saved.language) setLanguage(saved.language);
        if (saved.authority) setAuthority(saved.authority);
        if (saved.asrJuristic) setAsrJuristic(saved.asrJuristic);

        if (saved.customLocation) {
          setLocation(saved.customLocation);
        } else if (saved.locationId) {
          const found = getLocationById(saved.locationId);
          if (found) {
            setLocation(found);
            if (!saved.authority) setAuthority(found.defaultAuthority);
          }
        }
      }
    } catch {
      // Ignore JSON parse errors
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (!isMounted) return;
    try {
      const payload: SavedState = {
        locationId: location.id,
        customLocation: location.id.startsWith('gps-') ? location : undefined,
        authority,
        asrJuristic,
        language,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage unavailable
    }
  }, [location, authority, asrJuristic, language, isMounted]);

  const selectLocation = (newLoc: LocationInfo) => {
    setLocation(newLoc);
    setAuthority(newLoc.defaultAuthority);
  };

  const locateUserGps = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      setGpsError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };

        const nearest = findNearestLocation(coords);
        // If within 30km of known city, use that city; otherwise create accurate GPS location
        if (nearest.distanceKm <= 30) {
          selectLocation(nearest.location);
        } else {
          const gpsLoc: LocationInfo = {
            id: `gps-${coords.latitude.toFixed(3)}-${coords.longitude.toFixed(3)}`,
            name: `GPS (${coords.latitude.toFixed(2)}°, ${coords.longitude.toFixed(2)}°)`,
            countryCode: nearest.location.countryCode,
            countryName: nearest.location.countryName,
            coordinates: coords,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            defaultAuthority: nearest.location.defaultAuthority || 'astronomical',
          };
          selectLocation(gpsLoc);
        }
      },
      (err) => {
        setIsLocating(false);
        setGpsError(err.message || 'Unable to retrieve your location.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return {
    isMounted,
    location,
    setLocation: selectLocation,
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
    clearGpsError: () => setGpsError(null),
  };
}
