export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type CalculationAuthority = 'diyanet' | 'jakim' | 'kemenag' | 'astronomical' | 'mwl' | 'isna' | 'makkah' | 'egypt' | 'karachi';

export type AsrJuristic = 'standard' | 'hanafi';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationInfo {
  id: string;
  name: string;
  countryCode: string;
  countryName: string;
  state?: string;
  district?: string;
  coordinates: Coordinates;
  timezone: string;
  defaultAuthority: CalculationAuthority;
  zoneCode?: string;
}

export interface PrayerTimesResult {
  date: string; // YYYY-MM-DD
  hijri: HijriDate;
  times: {
    fajr: string;    // HH:mm
    sunrise: string; // HH:mm
    dhuhr: string;   // HH:mm
    asr: string;     // HH:mm
    maghrib: string; // HH:mm
    isha: string;    // HH:mm
  };
  spiritualTimes?: {
    israk: string;          // Karahah end after sunrise (HH:mm)
    istiwaKarahah: string;  // Zenith Karahah start before Dhuhr (HH:mm)
    ghurubKarahah: string;  // Karahah start before Maghrib (HH:mm)
    tahajjudPeak: string;   // Last third of night start (HH:mm)
  };
  timestamps: {
    fajr: number;
    sunrise: number;
    dhuhr: number;
    asr: number;
    maghrib: number;
    isha: number;
    israk?: number;
    istiwaKarahah?: number;
    ghurubKarahah?: number;
    tahajjudPeak?: number;
  };
  meta: {
    authority: CalculationAuthority;
    authorityName: string;
    locationName: string;
    coordinates: Coordinates;
    timezone: string;
    asrJuristic: AsrJuristic;
  };
}

export interface PrayerCountdown {
  currentPrayer: PrayerName | 'none';
  nextPrayer: PrayerName;
  nextPrayerTime: string;
  nextPrayerTimestamp: number;
  remainingMs: number;
  remainingMinutes: number;
  remainingHours: number;
  remainingFormatted: string; // e.g. "02:45:12"
  progressPercentage: number; // 0 to 100
}

export interface QiblaInfo {
  bearing: number; // 0 - 360 degrees from North
  distanceKm: number;
  directionLabel: string;
  userCoordinates: Coordinates;
  kaabaCoordinates: Coordinates;
}

export interface HijriDate {
  day: number;
  month: number;
  year: number;
  monthName: string;
  monthNameTr: string;
  monthNameId: string;
  monthNameAr: string;
  formatted: string;
}

export interface IslamicEvent {
  id: string;
  titleTr: string;
  titleEn: string;
  titleId: string;
  hijriDate: {
    day: number;
    month: number;
  };
  descriptionTr: string;
  descriptionEn: string;
  isHoliday?: boolean;
}

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameTransliterated: string;
  nameTr: string;
  nameId: string;
  nameEn: string;
  revelationType: 'Meccan' | 'Medinan';
  totalAyahs: number;
  pageNumber: number;
}

export interface Ayah {
  number: number;
  surahNumber: number;
  numberInSurah: number;
  juz: number;
  page: number;
  textArabic: string;
  textTransliteration?: string;
  translationTr: string;
  translationId: string;
  translationEn: string;
  /** Malay (Bahasa Melayu) translation. Optional: the offline sample-verse fallback doesn't carry one. */
  translationMs?: string;
  audioUrl?: string;
}

export interface Reciter {
  id: string;
  name: string;
  style: string;
  audioBaseUrl: string;
}

export interface DhikrItem {
  id: string;
  titleTr: string;
  titleEn: string;
  titleId: string;
  arabic: string;
  transliteration: string;
  meaningTr: string;
  meaningEn: string;
  meaningId: string;
  target: number;
}

export type SupportedLanguage = 'tr' | 'id' | 'ms' | 'ar' | 'en';
