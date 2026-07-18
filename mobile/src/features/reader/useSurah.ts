import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface AyahRow {
  id: number;
  number_in_surah: number;
  text_uthmani: string;
  transliteration: string | null;
  translation: string | null;
  audioUrl: string | null;
}

export interface SurahMeta {
  id: number;
  name_ar: string;
  name_en: string;
  name_translation: string | null;
  ayah_count: number;
}

/**
 * Loads a surah's metadata + its ayahs (Arabic, translation, transliteration,
 * and default-reciter audio) from Supabase.
 */
export function useSurah(surahId: number) {
  const [meta, setMeta] = useState<SurahMeta | null>(null);
  const [ayahs, setAyahs] = useState<AyahRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [{ data: metaData }, { data: ayahData }] = await Promise.all([
          supabase
            .from("surahs")
            .select("id, name_ar, name_en, name_translation, ayah_count")
            .eq("id", surahId)
            .single(),
          supabase
            .from("ayahs")
            .select("id, number_in_surah, text_uthmani, transliteration")
            .eq("surah_id", surahId)
            .order("number_in_surah"),
        ]);

        const ids = (ayahData ?? []).map((a: any) => a.id);
        const [{ data: trans }, { data: audio }] = await Promise.all([
          supabase.from("translations").select("ayah_id, text").in("ayah_id", ids),
          supabase.from("audio").select("ayah_id, url").in("ayah_id", ids),
        ]);

        const transMap = new Map<number, string>();
        (trans ?? []).forEach((t: any) => {
          if (!transMap.has(t.ayah_id)) transMap.set(t.ayah_id, t.text);
        });
        const audioMap = new Map<number, string>();
        (audio ?? []).forEach((a: any) => {
          if (!audioMap.has(a.ayah_id)) audioMap.set(a.ayah_id, a.url);
        });

        if (cancelled) return;
        setMeta((metaData as SurahMeta) ?? null);
        setAyahs(
          (ayahData ?? []).map((a: any) => ({
            id: a.id,
            number_in_surah: a.number_in_surah,
            text_uthmani: a.text_uthmani,
            transliteration: a.transliteration,
            translation: transMap.get(a.id) ?? null,
            audioUrl: audioMap.get(a.id) ?? null,
          })),
        );
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? "Failed to load surah");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [surahId]);

  return { meta, ayahs, loading, error };
}
