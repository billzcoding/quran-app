import { gradients } from "@/theme/tokens";
import { Ionicons } from "@expo/vector-icons";

type IconName = keyof typeof Ionicons.glyphMap;

/** Content powering the pre-login (logged-out) pages. Static + curated. */

export const STATS: { value: string; label: string }[] = [
  { value: "114", label: "Surahs" },
  { value: "6,236", label: "Ayahs" },
  { value: "100%", label: "Cited answers" },
];

export const DISCOVER: { label: string; desc: string; icon: IconName; route: string }[] = [
  { label: "About", desc: "Our mission", icon: "sparkles-outline", route: "/about" },
  { label: "Lessons", desc: "Learn the Qur'an", icon: "school-outline", route: "/lessons" },
  { label: "Top Questions", desc: "Real answers", icon: "help-circle-outline", route: "/top-questions" },
  { label: "Verses", desc: "By theme", icon: "bookmarks-outline", route: "/verses" },
  { label: "Watch", desc: "English talks", icon: "play-circle-outline", route: "/videos" },
  { label: "Premium", desc: "Support the mission", icon: "gift-outline", route: "/offers" },
];

export interface Lesson {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  gradient: readonly string[];
  body: string[]; // paragraphs
}

export const LESSONS: Lesson[] = [
  {
    id: "musa",
    title: "Who Was Prophet Musa (Moses)?",
    category: "Prophets",
    excerpt: "From the palace of Pharaoh to parting the sea — the life and lessons of one of the greatest messengers.",
    gradient: gradients.royal,
    body: [
      "Prophet Musa (Moses) ﷺ is mentioned in the Qur'an more than any other prophet — a sign of how central his story is to guidance. Raised in the very household of Pharaoh, the tyrant he would later confront, his life is a lesson in how Allah's plan unfolds in ways we cannot see.",
      "Called to prophethood at the valley of Tuwa, Musa was given clear signs and sent to invite Pharaoh to worship Allah alone and to free the Children of Israel. Despite his fear, he trusted Allah's promise: \"Indeed, I am with you both; I hear and I see\" (Ta-Ha 20:46).",
      "When the people were trapped between Pharaoh's army and the sea, they cried that they were overtaken. Musa answered with certainty: \"No! Indeed, with me is my Lord; He will guide me\" (Ash-Shu'ara 26:62). The sea parted — a reminder that relief arrives when hope seems lost.",
      "Musa's story teaches patience with a difficult mission, courage before power, and above all reliance on Allah when the odds appear impossible.",
    ],
  },
  {
    id: "fatiha",
    title: "The Meaning of Surah Al-Fatiha",
    category: "Tafsir",
    excerpt: "Seven verses recited in every prayer — the essence of the entire Qur'an.",
    gradient: gradients.emerald,
    body: [
      "Al-Fatiha, 'The Opening', is the first surah of the Qur'an and is recited in every unit of the daily prayer. In just seven verses it captures praise of Allah, the relationship between the servant and the Lord, and a heartfelt request for guidance.",
      "It begins with gratitude — \"All praise is due to Allah, Lord of the worlds\" — then affirms His mercy and His justice on the Day of Judgement. The heart of the surah is a covenant: \"You alone we worship, and You alone we ask for help\" (1:5).",
      "The final verses are a prayer we repeat countless times a day: \"Guide us to the straight path.\" To recite Al-Fatiha with presence is to renew, again and again, our need for Allah's direction.",
    ],
  },
  {
    id: "tawheed",
    title: "What Is Tawheed? The Oneness of Allah",
    category: "Belief",
    excerpt: "The foundation of Islam — understanding the pure oneness of the Creator.",
    gradient: gradients.aurora,
    body: [
      "Tawheed is the belief in the absolute oneness of Allah — that He alone is the Creator, that He alone deserves worship, and that nothing resembles Him. It is the message shared by every prophet from Adam to Muhammad ﷺ.",
      "Surah Al-Ikhlas summarises it perfectly: \"Say, He is Allah, One; Allah, the Eternal Refuge; He neither begets nor is born, nor is there to Him any equivalent\" (112:1-4).",
      "Understanding Tawheed reshapes how we live: our hopes, fears, and worship are directed to the One who holds everything, rather than scattered among created things.",
    ],
  },
  {
    id: "tawbah",
    title: "How to Make Sincere Repentance (Tawbah)",
    category: "Spirituality",
    excerpt: "No sin is beyond Allah's mercy — the path back is always open.",
    gradient: gradients.goldGlow,
    body: [
      "Tawbah means turning back to Allah. The Qur'an repeatedly reassures us that His mercy is vast: \"Say, O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins\" (Az-Zumar 39:53).",
      "Sincere repentance has a few simple parts: recognising the wrong, feeling genuine regret, stopping the action, and resolving not to return to it. If it involves the rights of others, it also means putting things right where we can.",
      "The door of repentance is always open. Every moment we turn back, we are met not with rejection but with a Lord who loves those who return to Him.",
    ],
  },
];

export const TOP_QUESTIONS: { q: string; a: string }[] = [
  {
    q: "What is the purpose of life in Islam?",
    a: "The Qur'an teaches that we were created to know and worship Allah: \"I did not create jinn and mankind except to worship Me\" (Adh-Dhariyat 51:56). Worship here is broad — living with sincerity, gratitude, and good character in all we do.",
  },
  {
    q: "Who created Allah?",
    a: "Allah is eternal and uncreated — the First, with nothing before Him. Surah Al-Ikhlas describes Him as \"the Eternal Refuge\" who \"neither begets nor is born.\" Everything created needs a creator; Allah is the uncreated Creator of all.",
  },
  {
    q: "How do I deal with anxiety through faith?",
    a: "The Qur'an points to remembrance as a source of calm: \"Verily, in the remembrance of Allah do hearts find rest\" (Ar-Ra'd 13:28). Prayer, patience, and trust in Allah's plan are practical anchors during difficulty.",
  },
  {
    q: "Is everything already written (Qadar)?",
    a: "Muslims believe Allah knows all that will happen, yet we are still responsible for our choices. Belief in divine decree brings peace with what we cannot control, while we strive with sincere effort in what we can.",
  },
  {
    q: "How do I start praying?",
    a: "Begin by learning the five daily prayers and their times, make ablution (wudu), and pray Surah Al-Fatiha in each unit. Start where you are — consistency matters more than perfection, and Allah loves steady deeds.",
  },
];

export const VERSE_COLLECTIONS: { name: string; desc: string; q: string; icon: IconName }[] = [
  { name: "Love", desc: "Mercy & compassion", q: "love", icon: "heart-outline" },
  { name: "Patience", desc: "Sabr in hardship", q: "patient", icon: "hourglass-outline" },
  { name: "Anxiety & Fear", desc: "Finding calm", q: "fear", icon: "cloud-outline" },
  { name: "Gratitude", desc: "Thankfulness", q: "grateful", icon: "sunny-outline" },
  { name: "Forgiveness", desc: "Mercy & pardon", q: "forgive", icon: "refresh-outline" },
  { name: "Hardship", desc: "Ease after difficulty", q: "hardship", icon: "rainy-outline" },
  { name: "Guidance", desc: "The straight path", q: "guidance", icon: "compass-outline" },
  { name: "Hereafter", desc: "The life to come", q: "hereafter", icon: "moon-outline" },
];
