/**
 * seed.ts — one-time content load.
 *
 * Pulls the full Qur'an from the free Al Quran Cloud API and writes it into
 * Supabase: surahs, ayahs (Arabic Uthmani + transliteration), one translation,
 * and one reciter's per-ayah audio URLs.
 *
 * Each edition is a single API call for the whole Qur'an, so this is fast and
 * gentle on the API. Re-runnable (idempotent upserts).
 *
 *   Docs: https://alquran.cloud/api
 *   Run:  npm run seed
 */
import { admin, env, getJSON, insertBatched } from "./lib.js";

const BASE = "https://api.alquran.cloud/v1";

interface CloudAyah {
  number: number; // global 1..6236
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
  audio?: string;
}
interface CloudSurah {
  number: number;
  name: string; // Arabic
  englishName: string; // transliterated
  englishNameTranslation: string;
  revelationType: string;
  ayahs: CloudAyah[];
}
interface CloudQuran {
  data: { surahs: CloudSurah[] };
}

async function main() {
  const db = admin();
  const translationEdition = env("TRANSLATION_EDITION", "en.sahih");
  const reciterEdition = env("RECITER_EDITION", "ar.alafasy");

  console.log("Fetching editions from Al Quran Cloud…");
  const [arabic, translation, translit, audio] = await Promise.all([
    getJSON<CloudQuran>(`${BASE}/quran/quran-uthmani`),
    getJSON<CloudQuran>(`${BASE}/quran/${translationEdition}`),
    getJSON<CloudQuran>(`${BASE}/quran/en.transliteration`),
    getJSON<CloudQuran>(`${BASE}/quran/${reciterEdition}`),
  ]);

  // Fast lookup of transliteration text by global ayah number.
  const translitByNum = new Map<number, string>();
  for (const s of translit.data.surahs)
    for (const a of s.ayahs) translitByNum.set(a.number, a.text);

  // --- surahs ---
  const surahs = arabic.data.surahs.map((s) => ({
    id: s.number,
    name_ar: s.name,
    name_en: s.englishName,
    name_translation: s.englishNameTranslation,
    revelation_place: s.revelationType,
    ayah_count: s.ayahs.length,
  }));

  // --- ayahs ---
  const ayahs = arabic.data.surahs.flatMap((s) =>
    s.ayahs.map((a) => ({
      id: a.number,
      surah_id: s.number,
      number_in_surah: a.numberInSurah,
      text_uthmani: a.text,
      transliteration: translitByNum.get(a.number) ?? null,
      juz: a.juz,
      page: a.page,
    })),
  );

  // --- translations ---
  const translations = translation.data.surahs.flatMap((s) =>
    s.ayahs.map((a) => ({
      ayah_id: a.number,
      edition: translationEdition,
      lang: translationEdition.split(".")[0],
      text: a.text,
    })),
  );

  // --- reciter + audio ---
  const reciterId = reciterEdition.replace("ar.", "");
  const reciters = [{ id: reciterId, name: prettyReciter(reciterId) }];
  const audioRows = audio.data.surahs.flatMap((s) =>
    s.ayahs
      .filter((a) => a.audio)
      .map((a) => ({ ayah_id: a.number, reciter_id: reciterId, url: a.audio! })),
  );

  console.log(
    `Loaded: ${surahs.length} surahs, ${ayahs.length} ayahs, ` +
      `${translations.length} translations, ${audioRows.length} audio clips.`,
  );

  console.log("Writing to Supabase…");
  await insertBatched(db, "surahs", surahs, 200, "id");
  await insertBatched(db, "ayahs", ayahs, 500, "id");
  await insertBatched(db, "reciters", reciters, 10, "id");
  await insertBatched(db, "translations", translations, 500, "ayah_id,edition");
  await insertBatched(db, "audio", audioRows, 500, "ayah_id,reciter_id");

  console.log("\n✅ Seed complete. Next: npm run embeddings");
}

function prettyReciter(id: string): string {
  const map: Record<string, string> = {
    alafasy: "Mishary Rashid Alafasy",
    abdulbasitmurattal: "Abdul Basit (Murattal)",
    husary: "Mahmoud Khalil Al-Husary",
    sudais: "Abdurrahman As-Sudais",
  };
  return map[id] ?? id;
}

main().catch((e) => {
  console.error("\n❌ Seed failed:", e);
  process.exit(1);
});
