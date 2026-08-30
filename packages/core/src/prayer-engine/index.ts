import { AsrJuristic, CalculationAuthority, LocationInfo, PrayerTimesResult } from '../types';
import { calculatePrayerTimes } from './astronomical';
import { DEFAULT_LOCATION } from '../geo/index';

export interface GetPrayerTimesParams {
  location?: LocationInfo;
  date?: Date;
  authority?: CalculationAuthority;
  asrJuristic?: AsrJuristic;
}

export function getPrayerTimes(params: GetPrayerTimesParams = {}): PrayerTimesResult {
  const location = params.location || DEFAULT_LOCATION;
  const authority = params.authority || location.defaultAuthority || 'diyanet';
  const asrJuristic = params.asrJuristic || (authority === 'karachi' ? 'hanafi' : 'standard');
  const targetDate = params.date || new Date();

  return calculatePrayerTimes({
    date: targetDate,
    coordinates: location.coordinates,
    authority,
    asrJuristic,
    timezone: location.timezone,
    locationName: `${location.name}, ${location.countryName}`,
  });
}

export interface GetMonthlyPrayerTimesParams {
  location?: LocationInfo;
  year: number;
  month: number; // 1-12
  authority?: CalculationAuthority;
  asrJuristic?: AsrJuristic;
}

/**
 * Generates all prayer times for a full calendar month (Imsakiye table)
 */
export function getMonthlyPrayerTimes(params: GetMonthlyPrayerTimesParams): PrayerTimesResult[] {
  const { year, month, location = DEFAULT_LOCATION, authority, asrJuristic } = params;
  const daysInMonth = new Date(year, month, 0).getDate();
  const results: PrayerTimesResult[] = [];

  for (let d = 1; d <= daysInMonth; d++) {
    const dayDate = new Date(year, month - 1, d, 12, 0, 0);
    const dayResult = getPrayerTimes({
      location,
      date: dayDate,
      authority,
      asrJuristic,
    });
    results.push(dayResult);
  }

  return results;
}

export * from './astronomical';
export * from './countdown';
