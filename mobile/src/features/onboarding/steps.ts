import { Ionicons } from "@expo/vector-icons";

type IconName = keyof typeof Ionicons.glyphMap;

export interface Option {
  value: string;
  label: string;
  sub?: string;
  icon?: IconName;
}

export interface Step {
  key: "role" | "language" | "translationId" | "reciterId" | "goals" | "lifeMoment";
  title: string;
  subtitle: string;
  multi?: boolean;
  options: Option[];
}

/** The personalization quiz definition (mirrors Bible Chat's onboarding funnel). */
export const STEPS: Step[] = [
  {
    key: "role",
    title: "How will you use Qur'an Chat?",
    subtitle: "This connects you with the right community.",
    options: [
      { value: "learner", label: "Just learning", sub: "For myself", icon: "book-outline" },
      { value: "student", label: "I'm a student", sub: "Studying with teachers", icon: "school-outline" },
      { value: "scholar", label: "I'm a scholar / teacher", sub: "I teach others", icon: "ribbon-outline" },
    ],
  },
  {
    key: "language",
    title: "Choose your language",
    subtitle: "We'll tailor the experience to you.",
    options: [
      { value: "en", label: "English", icon: "language-outline" },
      { value: "ar", label: "العربية", sub: "Arabic", icon: "language-outline" },
      { value: "ur", label: "اردو", sub: "Urdu", icon: "language-outline" },
      { value: "id", label: "Bahasa", sub: "Indonesian", icon: "language-outline" },
    ],
  },
  {
    key: "translationId",
    title: "Preferred translation",
    subtitle: "You can change this anytime.",
    options: [
      { value: "en.sahih", label: "Sahih International", sub: "Clear, widely used", icon: "book-outline" },
      { value: "en.pickthall", label: "Pickthall", sub: "Classical English", icon: "book-outline" },
      { value: "en.yusufali", label: "Yusuf Ali", sub: "Poetic, detailed", icon: "book-outline" },
      { value: "en.clearquran", label: "The Clear Quran", sub: "Modern, simple", icon: "book-outline" },
    ],
  },
  {
    key: "reciterId",
    title: "Choose a reciter",
    subtitle: "Whose voice would you like to hear?",
    options: [
      { value: "alafasy", label: "Mishary Alafasy", icon: "musical-notes-outline" },
      { value: "abdulbasitmurattal", label: "Abdul Basit", icon: "musical-notes-outline" },
      { value: "husary", label: "Al-Husary", icon: "musical-notes-outline" },
      { value: "sudais", label: "As-Sudais", icon: "musical-notes-outline" },
    ],
  },
  {
    key: "goals",
    title: "What brings you here?",
    subtitle: "Pick all that apply.",
    multi: true,
    options: [
      { value: "understand", label: "Understand the Qur'an", icon: "bulb-outline" },
      { value: "habit", label: "Build a daily habit", icon: "flame-outline" },
      { value: "peace", label: "Find peace & calm", icon: "leaf-outline" },
      { value: "arabic", label: "Learn Arabic", icon: "text-outline" },
      { value: "memorize", label: "Memorize surahs", icon: "school-outline" },
    ],
  },
  {
    key: "lifeMoment",
    title: "Where are you right now?",
    subtitle: "This helps us personalize your reflections.",
    options: [
      { value: "seeking", label: "Seeking guidance", icon: "compass-outline" },
      { value: "hardship", label: "Going through hardship", icon: "rainy-outline" },
      { value: "growing", label: "Growing my faith", icon: "trending-up-outline" },
      { value: "new", label: "New to Islam", icon: "sparkles-outline" },
      { value: "curious", label: "Simply curious", icon: "help-circle-outline" },
    ],
  },
];
