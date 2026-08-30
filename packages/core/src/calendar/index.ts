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

  // Epoch of Hijri calendar is JD 1948439.5 (July 16, 622 CE)
  const epoch = 1948439.5;
  const daysSinceEpoch = jd - epoch;
  const hijriCycles = Math.floor(daysSinceEpoch / 10631);
  const remainderDays = daysSinceEpoch - hijriCycles * 10631;

  let hijriYear = Math.floor(hijriCycles * 30 + (remainderDays + 0.5) / 354.36667) + 1;
  
  // Refine month and day
  const yearStartJd = epoch + Math.floor((hijriYear - 1) * 354.36667);
  let dInYear = Math.floor(jd - yearStartJd);
  
  if (dInYear < 0) {
    hijriYear -= 1;
    dInYear = Math.floor(jd - (epoch + Math.floor((hijriYear - 1) * 354.36667)));
  }

  let hijriMonth = Math.min(12, Math.floor(dInYear / 29.5) + 1);
  let hijriDay = Math.floor(dInYear - (hijriMonth - 1) * 29.5) + 1;
  
  if (hijriDay > 30) {
    hijriDay = 30;
  }
  if (hijriDay < 1) {
    hijriDay = 1;
  }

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
