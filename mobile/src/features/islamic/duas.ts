export interface Dua {
  title: string;
  ar: string;
  en: string;
  ref?: string;
}

export interface DuaCategory {
  category: string;
  icon: string;
  items: Dua[];
}

/** A concise Hisnul-Muslim-style collection of authentic supplications. */
export const DUAS: DuaCategory[] = [
  {
    category: "Hardship & Distress",
    icon: "rainy-outline",
    items: [
      { title: "Reliance in difficulty", ar: "حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ", en: "Allah is sufficient for us, and He is the best disposer of affairs.", ref: "Aal-Imran 3:173" },
      { title: "The du'a of Yunus", ar: "لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ", en: "There is no god but You; glory be to You. Indeed, I have been among the wrongdoers.", ref: "Al-Anbiya 21:87" },
      { title: "For ease", ar: "رَبِّ ٱشْرَحْ لِى صَدْرِى وَيَسِّرْ لِىٓ أَمْرِى", en: "My Lord, expand for me my chest and ease for me my task.", ref: "Ta-Ha 20:25-26" },
    ],
  },
  {
    category: "Forgiveness",
    icon: "refresh-outline",
    items: [
      { title: "Simple forgiveness", ar: "رَبِّ ٱغْفِرْ لِى", en: "My Lord, forgive me." },
      { title: "Good in both worlds", ar: "رَبَّنَآ ءَاتِنَا فِى ٱلدُّنْيَا حَسَنَةً وَفِى ٱلْـَٔاخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ", en: "Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.", ref: "Al-Baqarah 2:201" },
    ],
  },
  {
    category: "Morning & Night",
    icon: "moon-outline",
    items: [
      { title: "Before sleeping", ar: "بِٱسْمِكَ ٱللَّهُمَّ أَمُوتُ وَأَحْيَا", en: "In Your name, O Allah, I die and I live." },
      { title: "Upon waking", ar: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَحْيَانَا بَعْدَ مَآ أَمَاتَنَا وَإِلَيْهِ ٱلنُّشُورُ", en: "All praise is to Allah who gave us life after death, and to Him is the resurrection." },
      { title: "Protection", ar: "أَعُوذُ بِكَلِمَٰتِ ٱللَّهِ ٱلتَّآمَّٰتِ مِن شَرِّ مَا خَلَقَ", en: "I seek refuge in the perfect words of Allah from the evil of what He created." },
    ],
  },
  {
    category: "Daily Life",
    icon: "sunny-outline",
    items: [
      { title: "Before eating", ar: "بِسْمِ ٱللَّهِ", en: "In the name of Allah." },
      { title: "After eating", ar: "ٱلْحَمْدُ لِلَّهِ ٱلَّذِىٓ أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ", en: "All praise is to Allah who fed us, gave us drink, and made us Muslims." },
      { title: "Leaving home", ar: "بِسْمِ ٱللَّهِ تَوَكَّلْتُ عَلَى ٱللَّهِ", en: "In the name of Allah, I place my trust in Allah." },
      { title: "For travel", ar: "سُبْحَٰنَ ٱلَّذِى سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُۥ مُقْرِنِينَ", en: "Glory to Him who has subjected this to us, and we could not have done it ourselves.", ref: "Az-Zukhruf 43:13" },
    ],
  },
  {
    category: "Family & Guidance",
    icon: "people-outline",
    items: [
      { title: "For one's parents", ar: "رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًا", en: "My Lord, have mercy upon them as they raised me when I was small.", ref: "Al-Isra 17:24" },
      { title: "For steadfast faith", ar: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا", en: "Our Lord, let not our hearts deviate after You have guided us.", ref: "Aal-Imran 3:8" },
      { title: "For knowledge", ar: "رَّبِّ زِدْنِى عِلْمًا", en: "My Lord, increase me in knowledge.", ref: "Ta-Ha 20:114" },
    ],
  },
];
