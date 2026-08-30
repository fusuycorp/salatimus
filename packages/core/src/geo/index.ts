import { Coordinates, LocationInfo } from '../types';
import { TURKEY_PROVINCES } from './turkey';
import { MALAYSIA_ZONES } from './malaysia';
import { INDONESIA_CITIES } from './indonesia';
import { INTERNATIONAL_CITIES } from './international';

export const ALL_LOCATIONS: LocationInfo[] = [
  ...TURKEY_PROVINCES,
  ...MALAYSIA_ZONES,
  ...INDONESIA_CITIES,
  ...INTERNATIONAL_CITIES,
];

export const DEFAULT_LOCATION: LocationInfo = TURKEY_PROVINCES.find((p) => p.name === 'İstanbul') || TURKEY_PROVINCES[0];

function toRadians(deg: number) {
  return (deg * Math.PI) / 180;
}

/**
 * Calculates distance in km between two coordinate points
 */
export function getDistanceKm(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371; // Earth radius in km
  const dLat = toRadians(coord2.latitude - coord1.latitude);
  const dLon = toRadians(coord2.longitude - coord1.longitude);
  const lat1 = toRadians(coord1.latitude);
  const lat2 = toRadians(coord2.latitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Finds the nearest known location in our registry given GPS coordinates
 */
export function findNearestLocation(coords: Coordinates): { location: LocationInfo; distanceKm: number } {
  let nearest = ALL_LOCATIONS[0];
  let minDistance = getDistanceKm(coords, nearest.coordinates);

  for (let i = 1; i < ALL_LOCATIONS.length; i++) {
    const loc = ALL_LOCATIONS[i];
    const dist = getDistanceKm(coords, loc.coordinates);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = loc;
    }
  }

  return {
    location: nearest,
    distanceKm: Math.round(minDistance),
  };
}

function normalizeStr(str: string): string {
  return str
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .replace(/i̇/g, 'i')
    .trim();
}

/**
 * Fuzzy search across all known cities and districts
 */
export function searchLocations(query: string): LocationInfo[] {
  const clean = normalizeStr(query);
  if (!clean) return ALL_LOCATIONS.slice(0, 15);

  return ALL_LOCATIONS.filter((loc) => {
    const nameNorm = normalizeStr(loc.name);
    const countryNorm = normalizeStr(loc.countryName);
    const codeNorm = normalizeStr(loc.countryCode);
    const stateNorm = loc.state ? normalizeStr(loc.state) : '';
    const zoneNorm = loc.zoneCode ? normalizeStr(loc.zoneCode) : '';

    return (
      nameNorm.includes(clean) ||
      countryNorm.includes(clean) ||
      codeNorm.includes(clean) ||
      stateNorm.includes(clean) ||
      zoneNorm.includes(clean)
    );
  }).slice(0, 20);
}

export function getLocationById(id: string): LocationInfo | undefined {
  return ALL_LOCATIONS.find((l) => l.id === id);
}

export * from './turkey';
export * from './malaysia';
export * from './indonesia';
export * from './international';
