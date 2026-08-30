export interface AdhkarItem {
  id: string;
  category: 'morning' | 'evening' | 'both';
  titleTr: string;
  titleEn: string;
  titleId: string;
  arabic: string;
  transliteration: string;
  meaningTr: string;
  meaningEn: string;
  meaningId: string;
  source: string; // e.g. "Sahih Bukhari 6306", "Sahih Muslim 2723"
  repeatCount: number;
  virtueTr: string;
  virtueEn: string;
}

export const AUTHENTIC_ADHKAR: AdhkarItem[] = [
  {
    id: 'sayyid-al-istighfar',
    category: 'both',
    titleTr: 'Seyyidü\'l-İstiğfâr (İstiğfarların Efendisi)',
    titleEn: 'Sayyid al-Istighfar (Master Supplication for Forgiveness)',
    titleId: 'Sayyidul Istighfar',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration: 'Allāhumma anta Rabbī lā ilāha illā ant, khalaqtanī wa anā ‘abduk, wa anā ‘alā ‘ahdika wa wa‘dika mastata‘t, a‘ūdhu bika min sharri mā ṣana‘t, abū’u laka bini‘matika ‘alayya, wa abū’u bidhanbī faghfir lī fa-innahu lā yaghfirudh-dhunūba illā ant.',
    meaningTr: 'Allah\'ım! Sen benim Rabbimsin. Senden başka hiçbir ilâh yoktur. Beni sen yarattın, ben senin kulunum. Gücüm yettiğince sana verdiğim ahde ve vaade sadığım. Yaptığım şeylerin şerrinden sana sığınırım. Bana verdiğin nimetini itiraf eder, günahımı da kabul ederim. Beni bağışla; çünkü günahları ancak Sen bağışlarsın.',
    meaningEn: 'O Allah, You are my Lord, there is no deity except You. You have created me and I am Your servant, and I adhere to Your covenant and promise as much as I am able. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me, and I acknowledge my sin, so forgive me, for none forgives sins except You.',
    meaningId: 'Ya Allah, Engkau adalah Tuhanku, tiada Tuhan selain Engkau. Engkau yang menciptakan aku dan aku adalah hamba-Mu...',
    source: 'Sahih al-Bukhari (6306)',
    repeatCount: 1,
    virtueTr: 'Kim bunu gündüz inanarak söyler de o gün ölürse cennetlik olur; kim gece söyler de ölürse cennetlik olur.',
    virtueEn: 'Whoever recites this during the day with firm faith and dies before evening will be among the people of Paradise.',
  },
  {
    id: 'bismillah-alladhi',
    category: 'both',
    titleTr: 'Zararlardan Korunma Duası',
    titleEn: 'Protection from All Harm',
    titleId: 'Doa Perlindungan dari Segala Mara Bahaya',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillāhil-ladhī lā yaḍurru ma‘asmihī shay’un fil-arḍi wa lā fis-samā’i wa huwas-samī‘ul-‘alīm.',
    meaningTr: 'İsmi sayesinde yerde ve gökte hiçbir şeyin zarar veremeyeceği Allah\'ın adıyla. O, hakkıyla işitendir, hakkıyla bilendir.',
    meaningEn: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    meaningId: 'Dengan nama Allah yang dengan nama-Nya tidak ada sesuatu pun di bumi maupun di langit yang dapat membahayakan...',
    source: 'Sunan Abi Dawud (5088), Jami` at-Tirmidhi (3388) - Sahih',
    repeatCount: 3,
    virtueTr: 'Sabah ve akşam üç defa okuyana hiçbir şey zarar vermez.',
    virtueEn: 'Whoever recites this 3 times morning and evening will not be harmed by anything.',
  },
  {
    id: 'raditu-billah',
    category: 'both',
    titleTr: 'İman ve Rıza İkrarı',
    titleEn: 'Affirmation of Faith & Contentment',
    titleId: 'Pernyataan Ridha dalam Iman',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration: 'Raḍītu billāhi Rabban, wa bil-Islāmi dīnan, wa bi-Muḥammadin ṣallallāhu ‘alayhi wa sallama Nabiyyā.',
    meaningTr: 'Rab olarak Allah\'tan, din olarak İslâm\'dan, peygamber olarak Muhammed (s.a.v.)\'den razı oldum.',
    meaningEn: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (ﷺ) as my Prophet.',
    meaningId: 'Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Muhammad ﷺ sebagai Nabiku.',
    source: 'Sunan Abi Dawud (5072), Jami` at-Tirmidhi (3889) - Sahih',
    repeatCount: 3,
    virtueTr: 'Bunu sabah ve akşam üçer kez söyleyen kimseyi kıyamet gününde razı etmek Allah üzerine bir haktır.',
    virtueEn: 'Allah has promised that anyone who says this 3 times in the morning and evening will be pleased on the Day of Resurrection.',
  },
  {
    id: 'hasbiyallah',
    category: 'both',
    titleTr: 'Tevekkül ve Kifayet Duası',
    titleEn: 'Reliance on Allah (HasbiyAllahu)',
    titleId: 'Doa Kepasrahan dan Kecukupan',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration: 'Ḥasbiyallāhu lā ilāha illā huwa ‘alayhi tawakkaltu wa huwa Rabbul-‘Arshil-‘Aẓīm.',
    meaningTr: 'Bana Allah yeter! O\'ndan başka hiçbir ilâh yoktur. Ben O\'na tevekkül ettim. O, Yüce Arş\'ın Rabbidir.',
    meaningEn: 'Allah is sufficient for me; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    meaningId: 'Cukuplah Allah bagiku; tidak ada Tuhan selain Dia. Hanya kepada-Nya aku bertawakkal...',
    source: 'Sunan Abi Dawud (5081) - Sahih',
    repeatCount: 7,
    virtueTr: 'Sabah ve akşam 7 defa okuyanın dünya ve ahiret sıkıntılarına Allah kafi gelir.',
    virtueEn: 'Whoever says this 7 times in the morning and evening, Allah will suffice him in everything that concerns him.',
  },
  {
    id: 'subhanallahi-wa-bihamdihi',
    category: 'both',
    titleTr: 'Günde 100 Defa Tesbih',
    titleEn: 'Glorification 100 Times Daily',
    titleId: 'Tasbih 100 Kali Sehari',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subḥānallāhi wa biḥamdih.',
    meaningTr: 'Allah\'ı hamd ile tüm noksanlıklardan tenzih ederim.',
    meaningEn: 'Glory be to Allah and His is the praise.',
    meaningId: 'Mahasuci Allah dan segala puji bagi-Nya.',
    source: 'Sahih Muslim (2692), Sahih al-Bukhari (6405)',
    repeatCount: 100,
    virtueTr: 'Günde 100 defa söyleyenin günahları deniz köpüğü kadar da olsa bağışlanır.',
    virtueEn: 'Whoever says this 100 times a day, his sins will be forgiven even if they were like the foam of the sea.',
  },
];
