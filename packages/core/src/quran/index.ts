import { SurahMeta } from '../types';
import { SAMPLE_VERSES } from './sample-verses';

export const SURAHS: SurahMeta[] = [
  { number: 1, nameArabic: 'الفاتحة', nameTransliterated: 'Al-Fatihah', nameTr: 'Fâtiha', nameId: 'Al-Fatihah', nameEn: 'The Opening', revelationType: 'Meccan', totalAyahs: 7, pageNumber: 1 },
  { number: 2, nameArabic: 'البقرة', nameTransliterated: 'Al-Baqarah', nameTr: 'Bakara', nameId: 'Al-Baqarah', nameEn: 'The Cow', revelationType: 'Medinan', totalAyahs: 286, pageNumber: 2 },
  { number: 3, nameArabic: 'آل عمران', nameTransliterated: 'Ali \'Imran', nameTr: 'Âl-i İmrân', nameId: 'Ali \'Imran', nameEn: 'Family of Imran', revelationType: 'Medinan', totalAyahs: 200, pageNumber: 50 },
  { number: 4, nameArabic: 'النساء', nameTransliterated: 'An-Nisa', nameTr: 'Nisâ', nameId: 'An-Nisa\'', nameEn: 'The Women', revelationType: 'Medinan', totalAyahs: 176, pageNumber: 77 },
  { number: 5, nameArabic: 'المائدة', nameTransliterated: 'Al-Ma\'idah', nameTr: 'Mâide', nameId: 'Al-Ma\'idah', nameEn: 'The Table Spread', revelationType: 'Medinan', totalAyahs: 120, pageNumber: 106 },
  { number: 6, nameArabic: 'الأنعام', nameTransliterated: 'Al-An\'am', nameTr: 'En\'âm', nameId: 'Al-An\'am', nameEn: 'The Cattle', revelationType: 'Meccan', totalAyahs: 165, pageNumber: 128 },
  { number: 7, nameArabic: 'الأعراف', nameTransliterated: 'Al-A\'raf', nameTr: 'A\'râf', nameId: 'Al-A\'raf', nameEn: 'The Heights', revelationType: 'Meccan', totalAyahs: 206, pageNumber: 151 },
  { number: 8, nameArabic: 'الأنفال', nameTransliterated: 'Al-Anfal', nameTr: 'Enfâl', nameId: 'Al-Anfal', nameEn: 'The Spoils of War', revelationType: 'Medinan', totalAyahs: 75, pageNumber: 177 },
  { number: 9, nameArabic: 'التوبة', nameTransliterated: 'At-Tawbah', nameTr: 'Tevbe', nameId: 'At-Taubah', nameEn: 'The Repentance', revelationType: 'Medinan', totalAyahs: 129, pageNumber: 187 },
  { number: 10, nameArabic: 'يونس', nameTransliterated: 'Yunus', nameTr: 'Yûnus', nameId: 'Yunus', nameEn: 'Jonah', revelationType: 'Meccan', totalAyahs: 109, pageNumber: 208 },
  { number: 11, nameArabic: 'هود', nameTransliterated: 'Hud', nameTr: 'Hûd', nameId: 'Hud', nameEn: 'Hud', revelationType: 'Meccan', totalAyahs: 123, pageNumber: 221 },
  { number: 12, nameArabic: 'يوسف', nameTransliterated: 'Yusuf', nameTr: 'Yûsuf', nameId: 'Yusuf', nameEn: 'Joseph', revelationType: 'Meccan', totalAyahs: 111, pageNumber: 235 },
  { number: 13, nameArabic: 'الرعد', nameTransliterated: 'Ar-Ra\'d', nameTr: 'Ra\'d', nameId: 'Ar-Ra\'d', nameEn: 'The Thunder', revelationType: 'Medinan', totalAyahs: 43, pageNumber: 249 },
  { number: 14, nameArabic: 'ابراهيم', nameTransliterated: 'Ibrahim', nameTr: 'İbrâhîm', nameId: 'Ibrahim', nameEn: 'Abraham', revelationType: 'Meccan', totalAyahs: 52, pageNumber: 255 },
  { number: 15, nameArabic: 'الحجر', nameTransliterated: 'Al-Hijr', nameTr: 'Hicr', nameId: 'Al-Hijr', nameEn: 'The Rocky Tract', revelationType: 'Meccan', totalAyahs: 99, pageNumber: 262 },
  { number: 16, nameArabic: 'النحل', nameTransliterated: 'An-Nahl', nameTr: 'Nahl', nameId: 'An-Nahl', nameEn: 'The Bee', revelationType: 'Meccan', totalAyahs: 128, pageNumber: 267 },
  { number: 17, nameArabic: 'الإسراء', nameTransliterated: 'Al-Isra', nameTr: 'İsrâ', nameId: 'Al-Isra\'', nameEn: 'The Night Journey', revelationType: 'Meccan', totalAyahs: 111, pageNumber: 282 },
  { number: 18, nameArabic: 'الكهف', nameTransliterated: 'Al-Kahf', nameTr: 'Kehf', nameId: 'Al-Kahf', nameEn: 'The Cave', revelationType: 'Meccan', totalAyahs: 110, pageNumber: 293 },
  { number: 19, nameArabic: 'مريم', nameTransliterated: 'Maryam', nameTr: 'Meryem', nameId: 'Maryam', nameEn: 'Mary', revelationType: 'Meccan', totalAyahs: 98, pageNumber: 305 },
  { number: 20, nameArabic: 'طه', nameTransliterated: 'Ta-Ha', nameTr: 'Tâhâ', nameId: 'Thaha', nameEn: 'Ta-Ha', revelationType: 'Meccan', totalAyahs: 135, pageNumber: 312 },
  { number: 21, nameArabic: 'الأنبياء', nameTransliterated: 'Al-Anbiya', nameTr: 'Enbiyâ', nameId: 'Al-Anbiya\'', nameEn: 'The Prophets', revelationType: 'Meccan', totalAyahs: 112, pageNumber: 322 },
  { number: 22, nameArabic: 'الحج', nameTransliterated: 'Al-Hajj', nameTr: 'Hac', nameId: 'Al-Hajj', nameEn: 'The Pilgrimage', revelationType: 'Medinan', totalAyahs: 78, pageNumber: 332 },
  { number: 23, nameArabic: 'المؤمنون', nameTransliterated: 'Al-Mu\'minun', nameTr: 'Mü\'minûn', nameId: 'Al-Mu\'minun', nameEn: 'The Believers', revelationType: 'Meccan', totalAyahs: 118, pageNumber: 342 },
  { number: 24, nameArabic: 'النور', nameTransliterated: 'An-Nur', nameTr: 'Nûr', nameId: 'An-Nur', nameEn: 'The Light', revelationType: 'Medinan', totalAyahs: 64, pageNumber: 350 },
  { number: 25, nameArabic: 'الفرقان', nameTransliterated: 'Al-Furqan', nameTr: 'Furkân', nameId: 'Al-Furqan', nameEn: 'The Criterion', revelationType: 'Meccan', totalAyahs: 77, pageNumber: 359 },
  { number: 26, nameArabic: 'الشعراء', nameTransliterated: 'Ash-Shu\'ara', nameTr: 'Şuarâ', nameId: 'Asy-Syu\'ara\'', nameEn: 'The Poets', revelationType: 'Meccan', totalAyahs: 227, pageNumber: 367 },
  { number: 27, nameArabic: 'النمل', nameTransliterated: 'An-Naml', nameTr: 'Neml', nameId: 'An-Naml', nameEn: 'The Ant', revelationType: 'Meccan', totalAyahs: 93, pageNumber: 377 },
  { number: 28, nameArabic: 'القصص', nameTransliterated: 'Al-Qasas', nameTr: 'Kasas', nameId: 'Al-Qashas', nameEn: 'The Stories', revelationType: 'Meccan', totalAyahs: 88, pageNumber: 385 },
  { number: 29, nameArabic: 'العنكبوت', nameTransliterated: 'Al-\'Ankabut', nameTr: 'Ankebût', nameId: 'Al-\'Ankabut', nameEn: 'The Spider', revelationType: 'Meccan', totalAyahs: 69, pageNumber: 396 },
  { number: 30, nameArabic: 'الروم', nameTransliterated: 'Ar-Rum', nameTr: 'Rûm', nameId: 'Ar-Rum', nameEn: 'The Romans', revelationType: 'Meccan', totalAyahs: 60, pageNumber: 404 },
  { number: 31, nameArabic: 'لقمان', nameTransliterated: 'Luqman', nameTr: 'Lokman', nameId: 'Luqman', nameEn: 'Luqman', revelationType: 'Meccan', totalAyahs: 34, pageNumber: 411 },
  { number: 32, nameArabic: 'السجدة', nameTransliterated: 'As-Sajdah', nameTr: 'Secde', nameId: 'As-Sajdah', nameEn: 'The Prostration', revelationType: 'Meccan', totalAyahs: 30, pageNumber: 415 },
  { number: 33, nameArabic: 'الأحزاب', nameTransliterated: 'Al-Ahzab', nameTr: 'Ahzâb', nameId: 'Al-Ahzab', nameEn: 'The Combined Forces', revelationType: 'Medinan', totalAyahs: 73, pageNumber: 418 },
  { number: 34, nameArabic: 'سبأ', nameTransliterated: 'Saba', nameTr: 'Sebe\'', nameId: 'Saba\'', nameEn: 'Sheba', revelationType: 'Meccan', totalAyahs: 54, pageNumber: 428 },
  { number: 35, nameArabic: 'فاطر', nameTransliterated: 'Fatir', nameTr: 'Fâtır', nameId: 'Fathir', nameEn: 'Originator', revelationType: 'Meccan', totalAyahs: 45, pageNumber: 434 },
  { number: 36, nameArabic: 'يس', nameTransliterated: 'Ya-Sin', nameTr: 'Yâsîn', nameId: 'Yasin', nameEn: 'Ya Sin', revelationType: 'Meccan', totalAyahs: 83, pageNumber: 440 },
  { number: 37, nameArabic: 'الصافات', nameTransliterated: 'As-Saffat', nameTr: 'Sâffât', nameId: 'Ash-Shaffat', nameEn: 'Those who set the Ranks', revelationType: 'Meccan', totalAyahs: 182, pageNumber: 446 },
  { number: 38, nameArabic: 'ص', nameTransliterated: 'Sad', nameTr: 'Sâd', nameId: 'Shad', nameEn: 'The Letter "Saad"', revelationType: 'Meccan', totalAyahs: 88, pageNumber: 453 },
  { number: 39, nameArabic: 'الزمر', nameTransliterated: 'Az-Zumar', nameTr: 'Zümer', nameId: 'Az-Zumar', nameEn: 'The Troops', revelationType: 'Meccan', totalAyahs: 75, pageNumber: 458 },
  { number: 40, nameArabic: 'غافر', nameTransliterated: 'Ghafir', nameTr: 'Mü\'min (Gâfir)', nameId: 'Ghafir', nameEn: 'The Forgiver', revelationType: 'Meccan', totalAyahs: 85, pageNumber: 467 },
  { number: 41, nameArabic: 'فصلت', nameTransliterated: 'Fussilat', nameTr: 'Fussilet', nameId: 'Fushshilat', nameEn: 'Explained in Detail', revelationType: 'Meccan', totalAyahs: 54, pageNumber: 477 },
  { number: 42, nameArabic: 'الشورى', nameTransliterated: 'Ash-Shuraa', nameTr: 'Şûrâ', nameId: 'Asy-Syura', nameEn: 'The Consultation', revelationType: 'Meccan', totalAyahs: 53, pageNumber: 483 },
  { number: 43, nameArabic: 'الزخرف', nameTransliterated: 'Az-Zukhruf', nameTr: 'Zuhruf', nameId: 'Az-Zukhruf', nameEn: 'The Ornaments of Gold', revelationType: 'Meccan', totalAyahs: 89, pageNumber: 489 },
  { number: 44, nameArabic: 'الدخان', nameTransliterated: 'Ad-Dukhan', nameTr: 'Duhân', nameId: 'Ad-Dukhan', nameEn: 'The Smoke', revelationType: 'Meccan', totalAyahs: 59, pageNumber: 496 },
  { number: 45, nameArabic: 'الجاثية', nameTransliterated: 'Al-Jathiyah', nameTr: 'Câsiye', nameId: 'Al-Jatsiyah', nameEn: 'The Crouching', revelationType: 'Meccan', totalAyahs: 37, pageNumber: 499 },
  { number: 46, nameArabic: 'الأحقاف', nameTransliterated: 'Al-Ahqaf', nameTr: 'Ahkâf', nameId: 'Al-Ahqaf', nameEn: 'The Wind-Curved Sandhills', revelationType: 'Meccan', totalAyahs: 35, pageNumber: 502 },
  { number: 47, nameArabic: 'محمد', nameTransliterated: 'Muhammad', nameTr: 'Muhammed', nameId: 'Muhammad', nameEn: 'Muhammad', revelationType: 'Medinan', totalAyahs: 38, pageNumber: 507 },
  { number: 48, nameArabic: 'الفتح', nameTransliterated: 'Al-Fath', nameTr: 'Fetih', nameId: 'Al-Fath', nameEn: 'The Victory', revelationType: 'Medinan', totalAyahs: 29, pageNumber: 511 },
  { number: 49, nameArabic: 'الحجرات', nameTransliterated: 'Al-Hujurat', nameTr: 'Hucurât', nameId: 'Al-Hujurat', nameEn: 'The Rooms', revelationType: 'Medinan', totalAyahs: 18, pageNumber: 515 },
  { number: 50, nameArabic: 'ق', nameTransliterated: 'Qaf', nameTr: 'Kâf', nameId: 'Qaf', nameEn: 'The Letter "Qaf"', revelationType: 'Meccan', totalAyahs: 45, pageNumber: 518 },
  { number: 51, nameArabic: 'الذاريات', nameTransliterated: 'Adh-Dhariyat', nameTr: 'Zâriyât', nameId: 'Adz-Dzariyat', nameEn: 'The Winnowing Winds', revelationType: 'Meccan', totalAyahs: 60, pageNumber: 520 },
  { number: 52, nameArabic: 'الطور', nameTransliterated: 'At-Tur', nameTr: 'Tûr', nameId: 'Ath-Thur', nameEn: 'The Mount', revelationType: 'Meccan', totalAyahs: 49, pageNumber: 523 },
  { number: 53, nameArabic: 'النجم', nameTransliterated: 'An-Najm', nameTr: 'Necm', nameId: 'An-Najm', nameEn: 'The Star', revelationType: 'Meccan', totalAyahs: 62, pageNumber: 526 },
  { number: 54, nameArabic: 'القمر', nameTransliterated: 'Al-Qamar', nameTr: 'Kamer', nameId: 'Al-Qamar', nameEn: 'The Moon', revelationType: 'Meccan', totalAyahs: 55, pageNumber: 528 },
  { number: 55, nameArabic: 'الرحمن', nameTransliterated: 'Ar-Rahman', nameTr: 'Rahmân', nameId: 'Ar-Rahman', nameEn: 'The Beneficent', revelationType: 'Medinan', totalAyahs: 78, pageNumber: 531 },
  { number: 56, nameArabic: 'الواقعة', nameTransliterated: 'Al-Waqi\'ah', nameTr: 'Vâkıa', nameId: 'Al-Waqi\'ah', nameEn: 'The Inevitable', revelationType: 'Meccan', totalAyahs: 96, pageNumber: 534 },
  { number: 57, nameArabic: 'الحديد', nameTransliterated: 'Al-Hadid', nameTr: 'Hadîd', nameId: 'Al-Hadid', nameEn: 'The Iron', revelationType: 'Medinan', totalAyahs: 29, pageNumber: 537 },
  { number: 58, nameArabic: 'المجادلة', nameTransliterated: 'Al-Mujadila', nameTr: 'Mücâdele', nameId: 'Al-Mujadilah', nameEn: 'The Pleading Woman', revelationType: 'Medinan', totalAyahs: 22, pageNumber: 542 },
  { number: 59, nameArabic: 'الحشر', nameTransliterated: 'Al-Hashr', nameTr: 'Haşr', nameId: 'Al-Hasyr', nameEn: 'The Exile', revelationType: 'Medinan', totalAyahs: 24, pageNumber: 545 },
  { number: 60, nameArabic: 'الممتحنة', nameTransliterated: 'Al-Mumtahanah', nameTr: 'Mümtehine', nameId: 'Al-Mumtahanah', nameEn: 'She that is to be examined', revelationType: 'Medinan', totalAyahs: 13, pageNumber: 549 },
  { number: 61, nameArabic: 'الصف', nameTransliterated: 'As-Saf', nameTr: 'Saff', nameId: 'Ash-Shaff', nameEn: 'The Ranks', revelationType: 'Medinan', totalAyahs: 14, pageNumber: 551 },
  { number: 62, nameArabic: 'الجمعة', nameTransliterated: 'Al-Jumu\'ah', nameTr: 'Cuma', nameId: 'Al-Jumu\'ah', nameEn: 'The Congregation', revelationType: 'Medinan', totalAyahs: 11, pageNumber: 553 },
  { number: 63, nameArabic: 'المنافقون', nameTransliterated: 'Al-Munafiqun', nameTr: 'Münâfikûn', nameId: 'Al-Munafiqun', nameEn: 'The Hypocrites', revelationType: 'Medinan', totalAyahs: 11, pageNumber: 554 },
  { number: 64, nameArabic: 'التغابن', nameTransliterated: 'At-Taghabun', nameTr: 'Teğâbün', nameId: 'At-Taghabun', nameEn: 'The Mutual Disillusion', revelationType: 'Medinan', totalAyahs: 18, pageNumber: 556 },
  { number: 65, nameArabic: 'الطلاق', nameTransliterated: 'At-Talaq', nameTr: 'Talâk', nameId: 'Ath-Thalaq', nameEn: 'The Divorce', revelationType: 'Medinan', totalAyahs: 12, pageNumber: 558 },
  { number: 66, nameArabic: 'التحريم', nameTransliterated: 'At-Tahrim', nameTr: 'Tahrîm', nameId: 'At-Tahrim', nameEn: 'The Prohibition', revelationType: 'Medinan', totalAyahs: 12, pageNumber: 560 },
  { number: 67, nameArabic: 'الملك', nameTransliterated: 'Al-Mulk', nameTr: 'Mülk (Tebâreke)', nameId: 'Al-Mulk', nameEn: 'The Sovereignty', revelationType: 'Meccan', totalAyahs: 30, pageNumber: 562 },
  { number: 68, nameArabic: 'القلم', nameTransliterated: 'Al-Qalam', nameTr: 'Kalem', nameId: 'Al-Qalam', nameEn: 'The Pen', revelationType: 'Meccan', totalAyahs: 52, pageNumber: 564 },
  { number: 69, nameArabic: 'الحاقة', nameTransliterated: 'Al-Haqqah', nameTr: 'Hâkka', nameId: 'Al-Haqqah', nameEn: 'The Reality', revelationType: 'Meccan', totalAyahs: 52, pageNumber: 566 },
  { number: 70, nameArabic: 'المعارج', nameTransliterated: 'Al-Ma\'arij', nameTr: 'Meâric', nameId: 'Al-Ma\'arij', nameEn: 'The Ascending Stairways', revelationType: 'Meccan', totalAyahs: 44, pageNumber: 568 },
  { number: 71, nameArabic: 'نوح', nameTransliterated: 'Nuh', nameTr: 'Nûh', nameId: 'Nuh', nameEn: 'Noah', revelationType: 'Meccan', totalAyahs: 28, pageNumber: 570 },
  { number: 72, nameArabic: 'الجن', nameTransliterated: 'Al-Jinn', nameTr: 'Cin', nameId: 'Al-Jinn', nameEn: 'The Jinn', revelationType: 'Meccan', totalAyahs: 28, pageNumber: 572 },
  { number: 73, nameArabic: 'المزمل', nameTransliterated: 'Al-Muzzammil', nameTr: 'Müzzemmil', nameId: 'Al-Muzzammil', nameEn: 'The Enshrouded One', revelationType: 'Meccan', totalAyahs: 20, pageNumber: 574 },
  { number: 74, nameArabic: 'المدثر', nameTransliterated: 'Al-Muddaththir', nameTr: 'Müddessir', nameId: 'Al-Muddats-tsir', nameEn: 'The Cloaked One', revelationType: 'Meccan', totalAyahs: 56, pageNumber: 575 },
  { number: 75, nameArabic: 'القيامة', nameTransliterated: 'Al-Qiyamah', nameTr: 'Kıyâme', nameId: 'Al-Qiyamah', nameEn: 'The Resurrection', revelationType: 'Meccan', totalAyahs: 40, pageNumber: 577 },
  { number: 76, nameArabic: 'الانسان', nameTransliterated: 'Al-Insan', nameTr: 'İnsân (Dehr)', nameId: 'Al-Insan', nameEn: 'The Man', revelationType: 'Medinan', totalAyahs: 31, pageNumber: 578 },
  { number: 77, nameArabic: 'المرسلات', nameTransliterated: 'Al-Mursalat', nameTr: 'Mürselât', nameId: 'Al-Mursalat', nameEn: 'The Emissaries', revelationType: 'Meccan', totalAyahs: 50, pageNumber: 580 },
  { number: 78, nameArabic: 'النبأ', nameTransliterated: 'An-Naba', nameTr: 'Nebe\' (Amme)', nameId: 'An-Naba\'', nameEn: 'The Tidings', revelationType: 'Meccan', totalAyahs: 40, pageNumber: 582 },
  { number: 79, nameArabic: 'النازعات', nameTransliterated: 'An-Nazi\'at', nameTr: 'Nâziât', nameId: 'An-Nazi\'at', nameEn: 'Those who drag forth', revelationType: 'Meccan', totalAyahs: 46, pageNumber: 583 },
  { number: 80, nameArabic: 'عبس', nameTransliterated: '\'Abasa', nameTr: 'Abese', nameId: '\'Abasa', nameEn: 'He Frowned', revelationType: 'Meccan', totalAyahs: 42, pageNumber: 585 },
  { number: 81, nameArabic: 'التكوير', nameTransliterated: 'At-Takwir', nameTr: 'Tekvîr', nameId: 'At-Takwir', nameEn: 'The Overthrowing', revelationType: 'Meccan', totalAyahs: 29, pageNumber: 586 },
  { number: 82, nameArabic: 'الإنفطار', nameTransliterated: 'Al-Infitar', nameTr: 'İnfitâr', nameId: 'Al-Infithar', nameEn: 'The Cleaving', revelationType: 'Meccan', totalAyahs: 19, pageNumber: 587 },
  { number: 83, nameArabic: 'المطففين', nameTransliterated: 'Al-Mutaffifin', nameTr: 'Mutaffifîn', nameId: 'Al-Muthaffifin', nameEn: 'The Defrauding', revelationType: 'Meccan', totalAyahs: 36, pageNumber: 587 },
  { number: 84, nameArabic: 'الإنشقاق', nameTransliterated: 'Al-Inshiqaq', nameTr: 'İnşikâk', nameId: 'Al-Insyiqaq', nameEn: 'The Sundering', revelationType: 'Meccan', totalAyahs: 25, pageNumber: 589 },
  { number: 85, nameArabic: 'البروج', nameTransliterated: 'Al-Buruj', nameTr: 'Bürûc', nameId: 'Al-Buruj', nameEn: 'The Mansions of the Stars', revelationType: 'Meccan', totalAyahs: 22, pageNumber: 590 },
  { number: 86, nameArabic: 'الطارق', nameTransliterated: 'At-Tariq', nameTr: 'Târık', nameId: 'Ath-Thariq', nameEn: 'The Nightcommer', revelationType: 'Meccan', totalAyahs: 17, pageNumber: 591 },
  { number: 87, nameArabic: 'الأعلى', nameTransliterated: 'Al-A\'la', nameTr: 'A\'lâ', nameId: 'Al-A\'la', nameEn: 'The Most High', revelationType: 'Meccan', totalAyahs: 19, pageNumber: 591 },
  { number: 88, nameArabic: 'الغاشية', nameTransliterated: 'Al-Ghashiyah', nameTr: 'Gâşiye', nameId: 'Al-Ghasyiyah', nameEn: 'The Overwhelming', revelationType: 'Meccan', totalAyahs: 26, pageNumber: 592 },
  { number: 89, nameArabic: 'الفجر', nameTransliterated: 'Al-Fajr', nameTr: 'Fecr', nameId: 'Al-Fajr', nameEn: 'The Dawn', revelationType: 'Meccan', totalAyahs: 30, pageNumber: 593 },
  { number: 90, nameArabic: 'البلد', nameTransliterated: 'Al-Balad', nameTr: 'Beled', nameId: 'Al-Balad', nameEn: 'The City', revelationType: 'Meccan', totalAyahs: 20, pageNumber: 594 },
  { number: 91, nameArabic: 'الشمس', nameTransliterated: 'Ash-Shams', nameTr: 'Şems', nameId: 'Asy-Syams', nameEn: 'The Sun', revelationType: 'Meccan', totalAyahs: 15, pageNumber: 595 },
  { number: 92, nameArabic: 'الليل', nameTransliterated: 'Al-Layl', nameTr: 'Leyl', nameId: 'Al-Lail', nameEn: 'The Night', revelationType: 'Meccan', totalAyahs: 21, pageNumber: 595 },
  { number: 93, nameArabic: 'الضحى', nameTransliterated: 'Ad-Duhaa', nameTr: 'Duhâ', nameId: 'Adh-Dhuha', nameEn: 'The Morning Hours', revelationType: 'Meccan', totalAyahs: 11, pageNumber: 596 },
  { number: 94, nameArabic: 'الشرح', nameTransliterated: 'Ash-Sharh', nameTr: 'İnşirâh', nameId: 'Al-Insyirah', nameEn: 'The Relief', revelationType: 'Meccan', totalAyahs: 8, pageNumber: 596 },
  { number: 95, nameArabic: 'التين', nameTransliterated: 'At-Tin', nameTr: 'Tîn', nameId: 'At-Tin', nameEn: 'The Fig', revelationType: 'Meccan', totalAyahs: 8, pageNumber: 597 },
  { number: 96, nameArabic: 'العلق', nameTransliterated: 'Al-\'Alaq', nameTr: 'Alak', nameId: 'Al-\'Alaq', nameEn: 'The Clot', revelationType: 'Meccan', totalAyahs: 19, pageNumber: 597 },
  { number: 97, nameArabic: 'القدر', nameTransliterated: 'Al-Qadr', nameTr: 'Kadir', nameId: 'Al-Qadr', nameEn: 'The Power', revelationType: 'Meccan', totalAyahs: 5, pageNumber: 598 },
  { number: 98, nameArabic: 'البينة', nameTransliterated: 'Al-Bayyinah', nameTr: 'Beyyine', nameId: 'Al-Bayyinah', nameEn: 'The Clear Proof', revelationType: 'Medinan', totalAyahs: 8, pageNumber: 598 },
  { number: 99, nameArabic: 'الزلزلة', nameTransliterated: 'Az-Zalzalah', nameTr: 'Zilzâl', nameId: 'Az-Zalzalah', nameEn: 'The Earthquake', revelationType: 'Medinan', totalAyahs: 8, pageNumber: 599 },
  { number: 100, nameArabic: 'العاديات', nameTransliterated: 'Al-\'Adiyat', nameTr: 'Âdiyât', nameId: 'Al-\'Adiyat', nameEn: 'The Courser', revelationType: 'Meccan', totalAyahs: 11, pageNumber: 599 },
  { number: 101, nameArabic: 'القارعة', nameTransliterated: 'Al-Qari\'ah', nameTr: 'Kâria', nameId: 'Al-Qari\'ah', nameEn: 'The Calamity', revelationType: 'Meccan', totalAyahs: 11, pageNumber: 600 },
  { number: 102, nameArabic: 'التكاثر', nameTransliterated: 'At-Takathur', nameTr: 'Tekâsür', nameId: 'At-Takatsur', nameEn: 'The Rivalry in world increase', revelationType: 'Meccan', totalAyahs: 8, pageNumber: 600 },
  { number: 103, nameArabic: 'العصر', nameTransliterated: 'Al-\'Asr', nameTr: 'Asr', nameId: 'Al-\'Ashr', nameEn: 'The Declining Day', revelationType: 'Meccan', totalAyahs: 3, pageNumber: 601 },
  { number: 104, nameArabic: 'الهمزة', nameTransliterated: 'Al-Humazah', nameTr: 'Hümeze', nameId: 'Al-Humazah', nameEn: 'The Traducer', revelationType: 'Meccan', totalAyahs: 9, pageNumber: 601 },
  { number: 105, nameArabic: 'الفيل', nameTransliterated: 'Al-Fil', nameTr: 'Fîl', nameId: 'Al-Fil', nameEn: 'The Elephant', revelationType: 'Meccan', totalAyahs: 5, pageNumber: 601 },
  { number: 106, nameArabic: 'قريش', nameTransliterated: 'Quraysh', nameTr: 'Kureyş', nameId: 'Quraisy', nameEn: 'Quraysh', revelationType: 'Meccan', totalAyahs: 4, pageNumber: 602 },
  { number: 107, nameArabic: 'الماعون', nameTransliterated: 'Al-Ma\'un', nameTr: 'Mâûn', nameId: 'Al-Ma\'un', nameEn: 'The Small Kindness', revelationType: 'Meccan', totalAyahs: 7, pageNumber: 602 },
  { number: 108, nameArabic: 'الكوثر', nameTransliterated: 'Al-Kawthar', nameTr: 'Kevser', nameId: 'Al-Kautsar', nameEn: 'The Abundance', revelationType: 'Meccan', totalAyahs: 3, pageNumber: 602 },
  { number: 109, nameArabic: 'الكافرون', nameTransliterated: 'Al-Kafirun', nameTr: 'Kâfirûn', nameId: 'Al-Kafirun', nameEn: 'The Disbelievers', revelationType: 'Meccan', totalAyahs: 6, pageNumber: 603 },
  { number: 110, nameArabic: 'النصر', nameTransliterated: 'An-Nasr', nameTr: 'Nasr', nameId: 'An-Nashr', nameEn: 'The Divine Support', revelationType: 'Medinan', totalAyahs: 3, pageNumber: 603 },
  { number: 111, nameArabic: 'المسد', nameTransliterated: 'Al-Masad', nameTr: 'Tebbet (Mesed)', nameId: 'Al-Lahab', nameEn: 'The Palm Fiber', revelationType: 'Meccan', totalAyahs: 5, pageNumber: 603 },
  { number: 112, nameArabic: 'الإخلاص', nameTransliterated: 'Al-Ikhlas', nameTr: 'İhlâs', nameId: 'Al-Ikhlas', nameEn: 'The Sincerity', revelationType: 'Meccan', totalAyahs: 4, pageNumber: 604 },
  { number: 113, nameArabic: 'الفلق', nameTransliterated: 'Al-Falaq', nameTr: 'Felak', nameId: 'Al-Falaq', nameEn: 'The Daybreak', revelationType: 'Meccan', totalAyahs: 5, pageNumber: 604 },
  { number: 114, nameArabic: 'الناس', nameTransliterated: 'An-Nas', nameTr: 'Nâs', nameId: 'An-Nas', nameEn: 'Mankind', revelationType: 'Meccan', totalAyahs: 6, pageNumber: 604 },
];

export function getSurahByNumber(num: number): SurahMeta | undefined {
  return SURAHS.find((s) => s.number === num);
}

export function searchSurahs(query: string): SurahMeta[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return SURAHS;

  return SURAHS.filter(
    (s) =>
      s.number.toString() === clean ||
      s.nameTransliterated.toLowerCase().includes(clean) ||
      s.nameTr.toLowerCase().includes(clean) ||
      s.nameId.toLowerCase().includes(clean) ||
      s.nameEn.toLowerCase().includes(clean) ||
      s.nameArabic.includes(clean)
  );
}

export function getVersesForSurah(surahNumber: number) {
  return SAMPLE_VERSES.filter((v) => v.surahNumber === surahNumber);
}

export * from './audio';
export * from './sample-verses';
