import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

/**
 * A curated rotation of uplifting ayat for the "Ayah of the day". Referenced by
 * surah:ayah so we don't need to hardcode global ids; each is paired with a
 * short reflection prompt. The pick is deterministic per calendar day.
 */
const DAILY: { surah: number; ayah: number; reflection: string }[] = [
  { surah: 65, ayah: 3, reflection: "Where in your life are you being asked to rely on Allah's plan rather than your own?" },
  { surah: 94, ayah: 6, reflection: "Name one hardship you're carrying — and one small ease hidden inside it." },
  { surah: 13, ayah: 28, reflection: "When did your heart last feel truly at rest? What brought you there?" },
  { surah: 2, ayah: 286, reflection: "What burden are you fearing that may be lighter than it seems?" },
  { surah: 39, ayah: 53, reflection: "Is there something you've felt was beyond forgiveness? Sit with the vastness of mercy." },
  { surah: 2, ayah: 152, reflection: "Pause and remember Him now, in a single breath of gratitude." },
  { surah: 3, ayah: 139, reflection: "Where do you need to not lose heart today?" },
  { surah: 2, ayah: 45, reflection: "How could patience and prayer steady you this week?" },
  { surah: 93, ayah: 5, reflection: "What are you hoping your Lord will give you? Hold it with trust." },
  { surah: 2, ayah: 255, reflection: "Reflect on how nothing tires the One who sustains everything." },
];

export interface DailyAyah {
  surahId: number;
  numberInSurah: number;
  surahName: string;
  arabic: string;
  translation: string | null;
  reflection: string;
}

function dayIndex(len: number): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const day = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return day % len;
}

export function useDailyContent() {
  const [data, setData] = useState<DailyAyah | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const pick = DAILY[dayIndex(DAILY.length)];
      try {
        const { data: ayah } = await supabase
          .from("ayahs")
          .select("id, text_uthmani, surah_id, number_in_surah")
          .eq("surah_id", pick.surah)
          .eq("number_in_surah", pick.ayah)
          .single();

        if (!ayah) {
          if (!cancelled) setLoading(false);
          return;
        }

        const [{ data: trans }, { data: surah }] = await Promise.all([
          supabase.from("translations").select("text").eq("ayah_id", ayah.id).limit(1),
          supabase.from("surahs").select("name_en").eq("id", pick.surah).single(),
        ]);

        if (cancelled) return;
        setData({
          surahId: pick.surah,
          numberInSurah: pick.ayah,
          surahName: (surah as any)?.name_en ?? `Surah ${pick.surah}`,
          arabic: (ayah as any).text_uthmani,
          translation: (trans as any)?.[0]?.text ?? null,
          reflection: pick.reflection,
        });
      } catch {
        /* leave data null → Home shows a graceful fallback */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading };
}
