import { Ionicons } from "@expo/vector-icons";
type IconName = keyof typeof Ionicons.glyphMap;

/** Major themes of the Qur'an — for understanding, not just reading. */
export const TOPICS: { name: string; ar: string; query: string; icon: IconName }[] = [
  { name: "Oneness of Allah", ar: "التوحيد", query: "Tawheed, the oneness of Allah", icon: "sparkles-outline" },
  { name: "Mercy & Forgiveness", ar: "الرحمة", query: "Allah's mercy and forgiveness", icon: "heart-outline" },
  { name: "Patience", ar: "الصبر", query: "patience (sabr) in the Qur'an", icon: "hourglass-outline" },
  { name: "Gratitude", ar: "الشكر", query: "gratitude (shukr) in the Qur'an", icon: "sunny-outline" },
  { name: "Justice", ar: "العدل", query: "justice and fairness in the Qur'an", icon: "scale-outline" },
  { name: "The Afterlife", ar: "الآخرة", query: "the afterlife and accountability in the Qur'an", icon: "moon-outline" },
  { name: "Trust in Allah", ar: "التوكل", query: "trust and reliance on Allah (tawakkul)", icon: "shield-checkmark-outline" },
  { name: "Charity & Wealth", ar: "الصدقة", query: "charity and the right use of wealth in the Qur'an", icon: "gift-outline" },
  { name: "Parents & Family", ar: "الأسرة", query: "kindness to parents and family in the Qur'an", icon: "people-outline" },
  { name: "Knowledge", ar: "العلم", query: "seeking knowledge in the Qur'an", icon: "school-outline" },
  { name: "Repentance", ar: "التوبة", query: "repentance (tawbah) and returning to Allah", icon: "refresh-outline" },
  { name: "Good Character", ar: "الأخلاق", query: "good character and manners (akhlaq) in the Qur'an", icon: "happy-outline" },
];

/** Life situations → the Qur'an's guidance. Practical understanding. */
export const SITUATIONS: { name: string; query: string; icon: IconName }[] = [
  { name: "I feel anxious", query: "dealing with anxiety and worry", icon: "cloud-outline" },
  { name: "Going through hardship", query: "coping with hardship and difficulty", icon: "rainy-outline" },
  { name: "Making a decision", query: "making decisions and seeking guidance", icon: "git-branch-outline" },
  { name: "I feel grateful", query: "expressing gratitude to Allah", icon: "sunny-outline" },
  { name: "Dealing with loss", query: "grief and dealing with loss", icon: "heart-dislike-outline" },
  { name: "Struggling with sin", query: "struggling with sin and finding forgiveness", icon: "refresh-outline" },
  { name: "I need motivation", query: "finding hope and motivation", icon: "flame-outline" },
  { name: "I was wronged", query: "patience and justice when wronged", icon: "shield-outline" },
  { name: "Feeling lost", query: "finding purpose and meaning in life", icon: "compass-outline" },
];
