/**
 * Curated English Islamic talks, grouped by topic. Real YouTube IDs (verified),
 * so thumbnails load and links open reliably. Thumbnails:
 *   https://img.youtube.com/vi/<id>/hqdefault.jpg
 */
export interface Video {
  id: string; // YouTube video id
  title: string;
  speaker: string;
  topic: Topic;
  minutes?: number;
}

export type Topic = "Faith" | "Worship" | "Wellbeing" | "Patience" | "Prophets";

export const TOPICS: Topic[] = ["Faith", "Worship", "Wellbeing", "Patience", "Prophets"];

export const VIDEOS: Video[] = [
  { id: "trmGbK7wVcs", title: "Finding Your Greater Purpose", speaker: "Nouman Ali Khan", topic: "Faith" },
  { id: "EDHUhwAdiTs", title: "What Is the Purpose of Our Life?", speaker: "Dr Zakir Naik", topic: "Faith" },
  { id: "cWteObrh3Ik", title: "The Purpose of Life in Islam", speaker: "Mufti Menk", topic: "Faith" },
  { id: "2ZEmsdEOpbk", title: "How to Pray Salah — Step by Step", speaker: "Guide", topic: "Worship" },
  { id: "SevO7B124yU", title: "Salah With Meaning (English & Arabic)", speaker: "Demonstration", topic: "Worship" },
  { id: "qCAch4hUFNk", title: "How to Overcome Fear & Anxiety", speaker: "Mufti Menk", topic: "Wellbeing" },
  { id: "mMtNQgsNZ6Y", title: "Dealing with Anxiety & Stress", speaker: "Lecture", topic: "Wellbeing" },
  { id: "4J6OHQFSRhg", title: "Patience in Adversity", speaker: "Mufti Menk", topic: "Patience" },
  { id: "wFzUSfYoF2k", title: "Guaranteed Ease During Hardship", speaker: "Mufti Menk", topic: "Patience" },
  { id: "WEEORXFj-lo", title: "The Life of Prophet Muhammad ﷺ", speaker: "Quran Stories", topic: "Prophets" },
  { id: "AL11xw0lKtM", title: "The Story of Prophet Musa (AS)", speaker: "Quran Stories", topic: "Prophets" },
];

export const thumb = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
