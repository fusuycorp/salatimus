import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getQiblaInfo,
  getHijriDate,
  getPrayerTimes,
  getMonthlyPrayerTimes,
  calculatePrayerCountdown,
  SURAHS,
  getSurahByNumber,
  searchSurahs,
  SAMPLE_VERSES,
  DHIKR_PRESETS,
  ISLAMIC_EVENTS,
  TURKEY_PROVINCES,
  MALAYSIA_ZONES,
  INDONESIA_CITIES,
  findNearestLocation,
  searchLocations,
  calculateInitialKazaDebt,
  estimateKazaCompletion,
  AUTHENTIC_ADHKAR,
} from '../src/index';

test('Qibla calculations', () => {
  // Istanbul coordinates
  const istanbulCoords = { latitude: 41.0082, longitude: 28.9784 };
  const istanbulQibla = getQiblaInfo(istanbulCoords);
  
  // Istanbul Qibla bearing is approximately 152.6 degrees (SSE)
  assert.ok(istanbulQibla.bearing >= 150 && istanbulQibla.bearing <= 155, `Expected ~152.6, got ${istanbulQibla.bearing}`);
  assert.ok(istanbulQibla.distanceKm > 2300 && istanbulQibla.distanceKm < 2600);

  // Jakarta coordinates
  const jakartaCoords = { latitude: -6.2088, longitude: 106.8456 };
  const jakartaQibla = getQiblaInfo(jakartaCoords);
  // Jakarta Qibla is ~295 degrees (WNW)
  assert.ok(jakartaQibla.bearing >= 290 && jakartaQibla.bearing <= 300, `Expected ~295, got ${jakartaQibla.bearing}`);
});

test('Prayer Times calculation for Istanbul (Diyanet)', () => {
  const istanbul = TURKEY_PROVINCES.find((p) => p.name === 'İstanbul');
  assert.ok(istanbul);

  const testDate = new Date('2026-04-15T12:00:00Z');
  const result = getPrayerTimes({ location: istanbul, date: testDate, authority: 'diyanet' });

  assert.equal(result.meta.authority, 'diyanet');
  assert.match(result.times.fajr, /^\d{2}:\d{2}$/);
  assert.match(result.times.sunrise, /^\d{2}:\d{2}$/);
  assert.match(result.times.dhuhr, /^\d{2}:\d{2}$/);
  assert.match(result.times.asr, /^\d{2}:\d{2}$/);
  assert.match(result.times.maghrib, /^\d{2}:\d{2}$/);
  assert.match(result.times.isha, /^\d{2}:\d{2}$/);

  // Check timestamps progression: Fajr < Sunrise < Dhuhr < Asr < Maghrib < Isha
  assert.ok(result.timestamps.fajr < result.timestamps.sunrise);
  assert.ok(result.timestamps.sunrise < result.timestamps.dhuhr);
  assert.ok(result.timestamps.dhuhr < result.timestamps.asr);
  assert.ok(result.timestamps.asr < result.timestamps.maghrib);
  assert.ok(result.timestamps.maghrib < result.timestamps.isha);
});

test('Prayer Times calculation for Kuala Lumpur (JAKIM) & Jakarta (Kemenag)', () => {
  const kl = MALAYSIA_ZONES.find((z) => z.zoneCode === 'WLY01');
  assert.ok(kl);
  const klTimes = getPrayerTimes({ location: kl, authority: 'jakim' });
  assert.match(klTimes.times.fajr, /^\d{2}:\d{2}$/);

  const jkt = INDONESIA_CITIES.find((c) => c.name === 'DKI Jakarta');
  assert.ok(jkt);
  const jktTimes = getPrayerTimes({ location: jkt, authority: 'kemenag' });
  assert.match(jktTimes.times.fajr, /^\d{2}:\d{2}$/);

  // Assert Kemenag includes 2-minute ihtiyat buffer over unadjusted MWL at same coordinates
  const rawTimes = getPrayerTimes({ location: jkt, authority: 'mwl' });
  // Dhuhr timestamp with Kemenag ihtiyat must be strictly greater than raw by 2 mins (120000ms)
  const dhuhrDiffMs = jktTimes.timestamps.dhuhr - rawTimes.timestamps.dhuhr;
  assert.equal(dhuhrDiffMs, 2 * 60 * 1000, `Expected 2 min ihtiyat diff (120000ms), got ${dhuhrDiffMs}`);
});

test('Monthly Imsakiye Generation', () => {
  const monthly = getMonthlyPrayerTimes({
    year: 2026,
    month: 3, // March
  });
  assert.equal(monthly.length, 31);
});

test('Prayer Countdown calculations', () => {
  const istanbul = TURKEY_PROVINCES.find((p) => p.name === 'İstanbul');
  const times = getPrayerTimes({ location: istanbul });
  const countdown = calculatePrayerCountdown(times);

  assert.ok(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].includes(countdown.nextPrayer));
  assert.ok(countdown.progressPercentage >= 0 && countdown.progressPercentage <= 100);
  assert.match(countdown.remainingFormatted, /^\d{2}:\d{2}:\d{2}$/);
});

test('Hijri Calendar and Islamic Events', () => {
  const hijri = getHijriDate(new Date('2026-03-20'));
  assert.ok(hijri.year >= 1447 && hijri.year <= 1448);
  assert.ok(hijri.month >= 1 && hijri.month <= 12);
  assert.ok(ISLAMIC_EVENTS.length >= 8);
});

test('Hijri Calendar pins exact real-world month boundaries (regression guard for drift)', () => {
  // 1 Ramadan 1446 AH began March 1, 2025 — the day before is 29 Shaban.
  const shabanEve = getHijriDate(new Date('2025-02-28T12:00:00'));
  assert.equal(shabanEve.day, 29);
  assert.equal(shabanEve.month, 8);
  assert.equal(shabanEve.year, 1446);
  const ramadanStart = getHijriDate(new Date('2025-03-01T12:00:00'));
  assert.equal(ramadanStart.day, 1);
  assert.equal(ramadanStart.month, 9);
  assert.equal(ramadanStart.year, 1446);

  // 1 Shawwal 1445 AH (Eid al-Fitr) fell on April 10, 2024 — the day before is 30 Ramadan.
  const eidEve = getHijriDate(new Date('2024-04-09T12:00:00'));
  assert.equal(eidEve.day, 30);
  assert.equal(eidEve.month, 9);
  assert.equal(eidEve.year, 1445);
  const eid = getHijriDate(new Date('2024-04-10T12:00:00'));
  assert.equal(eid.day, 1);
  assert.equal(eid.month, 10);
  assert.equal(eid.year, 1445);
});

test('Quran data integrity', () => {
  assert.equal(SURAHS.length, 114);
  const fatihah = getSurahByNumber(1);
  assert.equal(fatihah?.nameArabic, 'الفاتحة');
  assert.equal(fatihah?.totalAyahs, 7);

  const search = searchSurahs('baqarah');
  assert.ok(search.length >= 1);
  assert.equal(search[0].number, 2);

  assert.ok(SAMPLE_VERSES.length >= 10);
});

test('Geographic location and nearest matching', () => {
  assert.equal(TURKEY_PROVINCES.length, 81);
  
  // Coordinates near Ankara
  const coordsNearAnkara = { latitude: 39.92, longitude: 32.85 };
  const nearest = findNearestLocation(coordsNearAnkara);
  assert.equal(nearest.location.name, 'Ankara');
  assert.ok(nearest.distanceKm < 10);

  const search = searchLocations('izmir');
  assert.ok(search.some((s) => s.name === 'İzmir'));
});

test('Tasbih presets', () => {
  assert.ok(DHIKR_PRESETS.length >= 5);
  const subhanallah = DHIKR_PRESETS.find((d) => d.id === 'subhanallah');
  assert.equal(subhanallah?.target, 33);
});

test('Kaza Missed Prayer calculations & milestone estimation', () => {
  const debt = calculateInitialKazaDebt(1, 0, 0); // 1 year missed
  assert.equal(debt.fajr, 365);
  assert.equal(debt.dhuhr, 365);
  assert.equal(debt.asr, 365);
  assert.equal(debt.maghrib, 365);
  assert.equal(debt.isha, 365);
  assert.equal(debt.witr, 365);
  assert.equal(debt.fasting, 30);

  debt.dailyGoal = 2; // 2 extra prayer sets per day
  const estimate = estimateKazaCompletion(debt);
  assert.equal(estimate.daysToComplete, 183); // 365 / 2 = 183 days
  assert.ok(estimate.estimatedCompletionDate.length > 0);
});

test('Authentic Morning & Evening Adhkar dataset', () => {
  assert.ok(AUTHENTIC_ADHKAR.length >= 5);
  const sayyid = AUTHENTIC_ADHKAR.find((a) => a.id === 'sayyid-al-istighfar');
  assert.ok(sayyid);
  assert.match(sayyid.arabic, /اللَّهُمَّ/);
  assert.equal(sayyid.source, 'Sahih al-Bukhari (6306)');
});
