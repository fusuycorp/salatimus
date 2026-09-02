import { HijriDate, IslamicEvent } from '../types';

export const HIJRI_MONTHS_TR = [
  'Muharrem',
  'Safer',
  'Rebiülevvel',
  'Rebiülahir',
  'Cemaziyelevvel',
  'Cemaziyelahir',
  'Recep',
  'Şaban',
  'Ramazan',
  'Şevval',
  'Zilkade',
  'Zilhicce',
];

export const HIJRI_MONTHS_ID = [
  'Muharram',
  'Safar',
  'Rabiul Awwal',
  'Rabiul Akhir',
  'Jumadil Awwal',
  'Jumadil Akhir',
  'Rajab',
  'Syaban',
  'Ramadhan',
  'Syawwal',
  'Zulkaidah',
  'Zulhijjah',
];

export const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  'Shaban',
  'Ramadan',
  'Shawwal',
  'Dhu al-Qadah',
  'Dhu al-Hijjah',
];

export const HIJRI_MONTHS_AR = [
  'مُحَرَّم',
  'صَفَر',
  'رَبِيع الأوَّل',
  'رَبِيع الآخِر',
  'جُمَادَى الأُولَى',
  'جُمَادَى الآخِرَة',
  'رَجَب',
  'شَعْبَان',
  'رَمَضَان',
  'شَوَّال',
  'ذُو القَعْدَة',
  'ذُو الحِجَّة',
];

// Epoch of the tabular Hijri calendar is JD 1948439.5 (1 Muharram 1 AH = July 16, 622 CE)
const ISLAMIC_EPOCH = 1948439.5;

/**
 * Converts a tabular Hijri (year, month, day) into a Julian Day Number, using the standard
 * 30-year/11-leap-year cycle (leap years fall where `(11y + 14) mod 30 < 11`).
 */
function islamicToJd(year: number, month: number, day: number): number {
  return (
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    ISLAMIC_EPOCH -
    1
  );
}

/**
 * Converts a Julian Day Number into a tabular Hijri (year, month, day). This is the standard
 * deterministic "civil" Islamic calendar algorithm (Dershowitz & Reingold, "Calendrical
 * Calculations") — exact leap-year table, not an averaged month/year-length approximation.
 */
function jdToIslamic(jd: number): { year: number; month: number; day: number } {
  const flooredJd = Math.floor(jd) + 0.5;
  const year = Math.floor((30 * (flooredJd - ISLAMIC_EPOCH) + 10646) / 10631);
  const month = Math.min(12, Math.ceil((flooredJd - (29 + islamicToJd(year, 1, 1))) / 29.5) + 1);
  const day = flooredJd - islamicToJd(year, month, 1) + 1;
  return { year, month, day };
}

/**
 * High precision Gregorian to Hijri converter based on astronomical julian day calculation
 */
export function getHijriDate(date: Date = new Date(), adjustmentDays: number = 0): HijriDate {
  const adjustedDate = new Date(date.getTime() + adjustmentDays * 86400000);

  let day = adjustedDate.getDate();
  let month = adjustedDate.getMonth(); // 0-indexed
  let year = adjustedDate.getFullYear();

  let m = month + 1;
  let y = year;
  if (m < 3) {
    y -= 1;
    m += 12;
  }

  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day +
    b -
    1524.5;

  const { year: hijriYear, month: hijriMonth, day: hijriDay } = jdToIslamic(jd);

  const monthIdx = Math.max(0, Math.min(11, hijriMonth - 1));
  const monthNameEn = HIJRI_MONTHS_EN[monthIdx];
  const monthNameTr = HIJRI_MONTHS_TR[monthIdx];
  const monthNameId = HIJRI_MONTHS_ID[monthIdx];
  const monthNameAr = HIJRI_MONTHS_AR[monthIdx];

  return {
    day: hijriDay,
    month: hijriMonth,
    year: hijriYear,
    monthName: monthNameEn,
    monthNameTr,
    monthNameId,
    monthNameAr,
    formatted: `${hijriDay} ${monthNameTr} ${hijriYear}`,
  };
}

export * from './events';
