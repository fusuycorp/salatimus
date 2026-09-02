import * as adhan from 'adhan';
import { AsrJuristic, CalculationAuthority, Coordinates, PrayerTimesResult } from '../types';
import { getHijriDate } from '../calendar/index';

export interface CalculationOptions {
  date?: Date;
  coordinates: Coordinates;
  authority?: CalculationAuthority;
  asrJuristic?: AsrJuristic;
  timezone?: string;
  locationName?: string;
}

function getCalculationMethod(authority: CalculationAuthority = 'diyanet') {
  switch (authority) {
    case 'diyanet':
      // Diyanet standard angles: Fajr 18.0°, Isha 17.0°
      const diyanetParams = adhan.CalculationMethod.MuslimWorldLeague();
      diyanetParams.fajrAngle = 18.0;
      diyanetParams.ishaAngle = 17.0;
      return diyanetParams;
    case 'jakim':
      // JAKIM standard: Fajr 20.0°, Isha 18.0°
      const jakimParams = adhan.CalculationMethod.MuslimWorldLeague();
      jakimParams.fajrAngle = 20.0;
      jakimParams.ishaAngle = 18.0;
      return jakimParams;
    case 'kemenag':
      // Kemenag standard: Fajr 20.0°, Isha 18.0° with 2 min ihtiyat (safety margin)
      const kemenagParams = adhan.CalculationMethod.MuslimWorldLeague();
      kemenagParams.fajrAngle = 20.0;
      kemenagParams.ishaAngle = 18.0;
      kemenagParams.adjustments.fajr = 2;
      kemenagParams.adjustments.dhuhr = 2;
      kemenagParams.adjustments.asr = 2;
      kemenagParams.adjustments.maghrib = 2;
      kemenagParams.adjustments.isha = 2;
      return kemenagParams;
    case 'makkah':
      return adhan.CalculationMethod.UmmAlQura();
    case 'egypt':
      return adhan.CalculationMethod.Egyptian();
    case 'isna':
      return adhan.CalculationMethod.NorthAmerica();
    case 'karachi':
      return adhan.CalculationMethod.Karachi();
    case 'mwl':
    case 'astronomical':
    default:
      return adhan.CalculationMethod.MuslimWorldLeague();
  }
}

/**
 * Re-anchors `date` onto the calendar day it falls on within `timezone`, expressed as a
 * device-local noon instant. `adhan.PrayerTimes` determines "which day" to calculate for by
 * reading Date.getFullYear/getMonth/getDate — i.e. the JS runtime's local system timezone —
 * so without this, a user whose device timezone differs from the viewed location's timezone
 * could get an entire day's worth of wrong prayer times near midnight. Anchoring at noon
 * (rather than preserving the original time-of-day) keeps the same day even after this
 * device-local round-trip, matching the pattern `getMonthlyPrayerTimes` already uses.
 */
function anchorToLocationCalendarDay(date: Date, timezone?: string): Date {
  if (!timezone) return date;
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const year = Number(parts.find((p) => p.type === 'year')?.value);
    const month = Number(parts.find((p) => p.type === 'month')?.value);
    const day = Number(parts.find((p) => p.type === 'day')?.value);
    if (Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day)) {
      return new Date(year, month - 1, day, 12, 0, 0);
    }
  } catch {
    // Invalid timezone string — fall back to the raw date
  }
  return date;
}

function formatTime(date: Date, timezone?: string): string {
  if (isNaN(date.getTime())) return '--:--';
  
  if (timezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      const parts = formatter.formatToParts(date);
      const hour = parts.find((p) => p.type === 'hour')?.value || '00';
      const minute = parts.find((p) => p.type === 'minute')?.value || '00';
      return `${hour.padStart(2, '0')}:${minute.padStart(2, '0')}`;
    } catch {
      // Fallback if timezone string is invalid
    }
  }

  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function calculatePrayerTimes(options: CalculationOptions): PrayerTimesResult {
  const targetDate = anchorToLocationCalendarDay(options.date || new Date(), options.timezone);
  const authority = options.authority || 'diyanet';
  const asrJuristic = options.asrJuristic || 'standard';
  const locationName = options.locationName || 'Current Location';

  const coordinates = new adhan.Coordinates(options.coordinates.latitude, options.coordinates.longitude);

  const params = getCalculationMethod(authority);
  params.madhab = asrJuristic === 'hanafi' ? adhan.Madhab.Hanafi : adhan.Madhab.Shafi;
  params.highLatitudeRule = adhan.HighLatitudeRule.recommended(coordinates);
  params.polarCircleResolution = adhan.PolarCircleResolution.AqrabYaum; // nearest day with valid sun times, for polar-circle coordinates

  const prayerTimes = new adhan.PrayerTimes(coordinates, targetDate, params);

  const year = targetDate.getFullYear();
  const month = String(targetDate.getMonth() + 1).padStart(2, '0');
  const day = String(targetDate.getDate()).padStart(2, '0');
  const dateStr = `${year}-${month}-${day}`;

  const hijri = getHijriDate(targetDate);

  const fajrDate = prayerTimes.fajr;
  const sunriseDate = prayerTimes.sunrise;
  const dhuhrDate = prayerTimes.dhuhr;
  const asrDate = prayerTimes.asr;
  const maghribDate = prayerTimes.maghrib;
  const ishaDate = prayerTimes.isha;

  // Fiqh Karahah & Spiritual Tahajjud calculations
  const israkTime = new Date(sunriseDate.getTime() + 45 * 60 * 1000); // 45 min after sunrise
  const istiwaKarahahTime = new Date(dhuhrDate.getTime() - 45 * 60 * 1000); // 45 min before Dhuhr
  const ghurubKarahahTime = new Date(maghribDate.getTime() - 45 * 60 * 1000); // 45 min before Maghrib
  
  // Exact astronomical next-day Fajr calculation for Tahajjud Night duration (no naive +24h drift)
  const nextDayDate = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);
  const nextDayAdhan = new adhan.PrayerTimes(coordinates, nextDayDate, params);
  const nightDuration = nextDayAdhan.fajr.getTime() - maghribDate.getTime();
  const tahajjudPeakTime = new Date(maghribDate.getTime() + Math.floor(nightDuration * (2 / 3)));

  return {
    date: dateStr,
    hijri,
    times: {
      fajr: formatTime(fajrDate, options.timezone),
      sunrise: formatTime(sunriseDate, options.timezone),
      dhuhr: formatTime(dhuhrDate, options.timezone),
      asr: formatTime(asrDate, options.timezone),
      maghrib: formatTime(maghribDate, options.timezone),
      isha: formatTime(ishaDate, options.timezone),
    },
    spiritualTimes: {
      israk: formatTime(israkTime, options.timezone),
      istiwaKarahah: formatTime(istiwaKarahahTime, options.timezone),
      ghurubKarahah: formatTime(ghurubKarahahTime, options.timezone),
      tahajjudPeak: formatTime(tahajjudPeakTime, options.timezone),
    },
    timestamps: {
      fajr: fajrDate.getTime(),
      sunrise: sunriseDate.getTime(),
      dhuhr: dhuhrDate.getTime(),
      asr: asrDate.getTime(),
      maghrib: maghribDate.getTime(),
      isha: ishaDate.getTime(),
      israk: israkTime.getTime(),
      istiwaKarahah: istiwaKarahahTime.getTime(),
      ghurubKarahah: ghurubKarahahTime.getTime(),
      tahajjudPeak: tahajjudPeakTime.getTime(),
    },
    meta: {
      authority,
      authorityName: getAuthorityDisplayName(authority),
      locationName,
      coordinates: options.coordinates,
      timezone: options.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      asrJuristic,
    },
  };
}

export function getAuthorityDisplayName(authority: CalculationAuthority): string {
  switch (authority) {
    case 'diyanet':
      return 'Diyanet İşleri Başkanlığı (Türkiye)';
    case 'jakim':
      return 'JAKIM (E-Solat Malaysia)';
    case 'kemenag':
      return 'Kementerian Agama RI (Indonesia)';
    case 'makkah':
      return 'Umm al-Qura University (Makkah)';
    case 'egypt':
      return 'Egyptian General Authority of Survey';
    case 'karachi':
      return 'University of Islamic Sciences (Karachi)';
    case 'isna':
      return 'Islamic Society of North America (ISNA)';
    case 'mwl':
    case 'astronomical':
    default:
      return 'Muslim World League (MWL)';
  }
}
