import { PrayerCountdown, PrayerName, PrayerTimesResult } from '../types';
import { calculatePrayerTimes } from './astronomical';

/** Builds a noon-anchored Date for `prayerTimes.date` (YYYY-MM-DD) shifted by `offsetDays`. */
function shiftedDate(dateStr: string, offsetDays: number): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day + offsetDays, 12, 0, 0);
}

/** Recomputes prayer times for the day before/after `prayerTimes`, using the same location/method. */
function adjacentDayPrayerTimes(prayerTimes: PrayerTimesResult, offsetDays: number): PrayerTimesResult {
  const { coordinates, authority, asrJuristic, timezone } = prayerTimes.meta;
  return calculatePrayerTimes({
    date: shiftedDate(prayerTimes.date, offsetDays),
    coordinates,
    authority,
    asrJuristic,
    timezone,
  });
}

export function calculatePrayerCountdown(prayerTimes: PrayerTimesResult, now: Date = new Date()): PrayerCountdown {
  const currentTimestamp = now.getTime();
  const { fajr, sunrise, dhuhr, asr, maghrib, isha } = prayerTimes.timestamps;

  const sequence: { name: PrayerName; time: string; timestamp: number }[] = [
    { name: 'fajr', time: prayerTimes.times.fajr, timestamp: fajr },
    { name: 'sunrise', time: prayerTimes.times.sunrise, timestamp: sunrise },
    { name: 'dhuhr', time: prayerTimes.times.dhuhr, timestamp: dhuhr },
    { name: 'asr', time: prayerTimes.times.asr, timestamp: asr },
    { name: 'maghrib', time: prayerTimes.times.maghrib, timestamp: maghrib },
    { name: 'isha', time: prayerTimes.times.isha, timestamp: isha },
  ];

  let currentPrayer: PrayerName | 'none' = 'none';
  let nextPrayerIndex = 0;

  if (currentTimestamp < fajr) {
    currentPrayer = 'none';
    nextPrayerIndex = 0;
  } else if (currentTimestamp >= fajr && currentTimestamp < sunrise) {
    currentPrayer = 'fajr';
    nextPrayerIndex = 1;
  } else if (currentTimestamp >= sunrise && currentTimestamp < dhuhr) {
    currentPrayer = 'sunrise';
    nextPrayerIndex = 2;
  } else if (currentTimestamp >= dhuhr && currentTimestamp < asr) {
    currentPrayer = 'dhuhr';
    nextPrayerIndex = 3;
  } else if (currentTimestamp >= asr && currentTimestamp < maghrib) {
    currentPrayer = 'asr';
    nextPrayerIndex = 4;
  } else if (currentTimestamp >= maghrib && currentTimestamp < isha) {
    currentPrayer = 'maghrib';
    nextPrayerIndex = 5;
  } else {
    currentPrayer = 'isha';
    nextPrayerIndex = 0; // Next prayer is Fajr tomorrow
  }

  let nextPrayer = sequence[nextPrayerIndex].name;
  let nextPrayerTime = sequence[nextPrayerIndex].time;
  let nextPrayerTimestamp = sequence[nextPrayerIndex].timestamp;

  let currentWindowStart = fajr;
  let currentWindowEnd = sunrise;

  if (currentTimestamp >= isha) {
    // Tomorrow's real Fajr (exact astronomical recalculation — no naive +24h drift,
    // and both the label and the countdown target now agree).
    const nextDay = adjacentDayPrayerTimes(prayerTimes, 1);
    nextPrayer = 'fajr';
    nextPrayerTime = nextDay.times.fajr;
    nextPrayerTimestamp = nextDay.timestamps.fajr;
    currentWindowStart = isha;
    currentWindowEnd = nextPrayerTimestamp;
  } else if (currentPrayer === 'none') {
    // Before Fajr today — anchor the progress window to yesterday's real Isha,
    // not a fixed 8h approximation (night length varies by latitude/season).
    const previousDay = adjacentDayPrayerTimes(prayerTimes, -1);
    currentWindowStart = previousDay.timestamps.isha;
    currentWindowEnd = fajr;
  } else {
    const currIdx = sequence.findIndex((s) => s.name === currentPrayer);
    currentWindowStart = sequence[currIdx].timestamp;
    currentWindowEnd = sequence[currIdx + 1].timestamp;
  }

  const remainingMs = Math.max(0, nextPrayerTimestamp - currentTimestamp);
  const remainingTotalSeconds = Math.floor(remainingMs / 1000);
  const remainingHours = Math.floor(remainingTotalSeconds / 3600);
  const remainingMinutes = Math.floor((remainingTotalSeconds % 3600) / 60);
  const remainingSeconds = remainingTotalSeconds % 60;

  const hh = String(remainingHours).padStart(2, '0');
  const mm = String(remainingMinutes).padStart(2, '0');
  const ss = String(remainingSeconds).padStart(2, '0');
  const remainingFormatted = `${hh}:${mm}:${ss}`;

  const windowDuration = Math.max(1, currentWindowEnd - currentWindowStart);
  const elapsed = Math.max(0, Math.min(windowDuration, currentTimestamp - currentWindowStart));
  const progressPercentage = Math.min(100, Math.max(0, Math.round((elapsed / windowDuration) * 100)));

  return {
    currentPrayer,
    nextPrayer,
    nextPrayerTime,
    nextPrayerTimestamp,
    remainingMs,
    remainingHours,
    remainingMinutes,
    remainingFormatted,
    progressPercentage,
  };
}
