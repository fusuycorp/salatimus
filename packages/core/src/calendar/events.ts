import { IslamicEvent } from '../types';

export const ISLAMIC_EVENTS: IslamicEvent[] = [
  {
    id: 'hijri_new_year',
    titleTr: 'Hicri Yılbaşı',
    titleEn: 'Islamic New Year',
    titleId: 'Tahun Baru Islam (1 Muharram)',
    hijriDate: { day: 1, month: 1 },
    descriptionTr: '1 Muharrem - Hicri yılın ilk günü.',
    descriptionEn: 'First day of the Islamic lunar calendar.',
  },
  {
    id: 'ashura',
    titleTr: 'Aşure Günü',
    titleEn: 'Day of Ashura',
    titleId: 'Hari Asyura (10 Muharram)',
    hijriDate: { day: 10, month: 1 },
    descriptionTr: '10 Muharrem - Hz. Hüseyin ve Kerbela şehitlerinin anıldığı ve birçok peygamberin kurtuluşa erdiği gün.',
    descriptionEn: '10th of Muharram, a day of fasting and historical significance.',
  },
  {
    id: 'mawlid',
    titleTr: 'Mevlid Kandili',
    titleEn: 'Mawlid an-Nabi',
    titleId: 'Maulid Nabi Muhammad SAW',
    hijriDate: { day: 12, month: 3 },
    descriptionTr: 'Peygamber Efendimiz Hz. Muhammed (s.a.v)\'in dünyayı teşrif ettiği gece.',
    descriptionEn: 'Observance of the birthday of Islamic Prophet Muhammad (PBUH).',
  },
  {
    id: 'regaib',
    titleTr: 'Regaib Kandili',
    titleEn: 'Laylat al-Raghaib',
    titleId: 'Malam Raghaib (Awal Rajab)',
    hijriDate: { day: 4, month: 7 }, // Recep ayının ilk Perşembeyi Cumaya bağlayan gecesi (First Thursday night of Rajab)
    descriptionTr: 'Recep ayının ilk Perşembeyi Cumaya bağlayan gecesi; üç ayların (Recep, Şaban, Ramazan) başlangıcını müjdeleyen mübarek gece.',
    descriptionEn: 'First Thursday night of Rajab, marking the spiritual onset of the three sacred months.',
  },
  {
    id: 'mirac',
    titleTr: 'Miraç Kandili',
    titleEn: 'Isra and Mi\'raj',
    titleId: 'Isra Mi\'raj Nabi Muhammad',
    hijriDate: { day: 27, month: 7 },
    descriptionTr: 'Peygamber Efendimiz (s.a.v)\'in Mescid-i Haram\'dan Mescid-i Aksa\'ya ve oradan semaya yükseldiği gece.',
    descriptionEn: 'The miraculous night journey and ascension of Prophet Muhammad (PBUH).',
  },
  {
    id: 'berat',
    titleTr: 'Berat Kandili',
    titleEn: 'Laylat al-Bara\'at (Mid-Shaban)',
    titleId: 'Malam Nisfu Sya\'ban',
    hijriDate: { day: 15, month: 8 },
    descriptionTr: 'Günahlardan arınma, af ve ilahi rahmete kavuşma gecesi.',
    descriptionEn: 'Night of Forgiveness occurring in the middle of Shaban.',
  },
  {
    id: 'ramadan_start',
    titleTr: 'Ramazan Başlangıcı',
    titleEn: 'First Day of Ramadan',
    titleId: 'Awal Puasa Ramadhan',
    hijriDate: { day: 1, month: 9 },
    descriptionTr: 'Oruç, Kur\'an ve maneviyat ayı olan Ramazan-ı Şerif\'in ilk günü.',
    descriptionEn: 'The beginning of the holy month of fasting.',
    isHoliday: true,
  },
  {
    id: 'laylatul_qadr',
    titleTr: 'Kadir Gecesi',
    titleEn: 'Laylat al-Qadr (Night of Power)',
    titleId: 'Malam Lailatul Qadar',
    hijriDate: { day: 27, month: 9 },
    descriptionTr: 'Bin aydan daha hayırlı olan, Kur\'an-ı Kerim\'in indirilmeye başlandığı mübarek gece.',
    descriptionEn: 'The Night of Decree, better than a thousand months.',
  },
  {
    id: 'eid_al_fitr',
    titleTr: 'Ramazan Bayramı (1. Gün)',
    titleEn: 'Eid al-Fitr (Day 1)',
    titleId: 'Hari Raya Idul Fitri (1 Syawal)',
    hijriDate: { day: 1, month: 10 },
    descriptionTr: 'Ramazan orucunun tamamlanmasıyla kutlanan mübarek bayram.',
    descriptionEn: 'Festival of Breaking the Fast.',
    isHoliday: true,
  },
  {
    id: 'eid_al_adha',
    titleTr: 'Kurban Bayramı (1. Gün)',
    titleEn: 'Eid al-Adha (Day 1)',
    titleId: 'Hari Raya Idul Adha (10 Dzulhijjah)',
    hijriDate: { day: 10, month: 12 },
    descriptionTr: 'Hac ibadeti ve kurban vecibesinin yerine getirildiği mübarek bayram.',
    descriptionEn: 'Feast of the Sacrifice honoring Ibrahim\'s devotion.',
    isHoliday: true,
  },
];

export function getUpcomingEvents(currentHijriMonth: number, currentHijriDay: number): IslamicEvent[] {
  // Sort events relative to current hijri date
  return [...ISLAMIC_EVENTS].sort((a, b) => {
    let distA = (a.hijriDate.month - currentHijriMonth) * 30 + (a.hijriDate.day - currentHijriDay);
    if (distA < 0) distA += 360;
    let distB = (b.hijriDate.month - currentHijriMonth) * 30 + (b.hijriDate.day - currentHijriDay);
    if (distB < 0) distB += 360;
    return distA - distB;
  });
}
