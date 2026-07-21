import { useEffect, useState, useRef, useCallback } from "react";
import { View, ScrollView, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Speech from "expo-speech";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import Animated, { FadeIn, FadeInUp } from "react-native-reanimated";
import { Text, Header, IslamicPattern, StarField, Skeleton } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";
import { learnAyah, LearnWord } from "@/lib/api";
import { splitBismillah } from "@/features/reader/bismillah";

// Curated starter lessons — short, well-known ayat that teach well word-by-word.
const LESSONS = [
  { surah: 1, ayah: 1, label: "Bismillah" },
  { surah: 1, ayah: 2, label: "Al-Fatiha 2" },
  { surah: 1, ayah: 5, label: "Al-Fatiha 5" },
  { surah: 112, ayah: 1, label: "Al-Ikhlas 1" },
  { surah: 112, ayah: 2, label: "Al-Ikhlas 2" },
  { surah: 103, ayah: 1, label: "Al-Asr 1" },
  { surah: 108, ayah: 1, label: "Al-Kawthar 1" },
  { surah: 114, ayah: 1, label: "An-Nas 1" },
];

interface AyahData {
  arabic: string;
  translation: string | null;
  reference: string;
}

export default function Learn() {
  const params = useLocalSearchParams<{ surah?: string; ayah?: string }>();
  const [lessonIdx, setLessonIdx] = useState(0);
  const [ayah, setAyah] = useState<AyahData | null>(null);
  const [words, setWords] = useState<LearnWord[]>([]);
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);

  const load = useCallback(async (surah: number, ayahNo: number) => {
    setLoading(true);
    setError(null);
    setWords([]);
    setSummary("");
    setActive(null);
    Speech.stop();
    playingRef.current = false;
    setPlaying(false);
    try {
      const { data: a } = await supabase
        .from("ayahs")
        .select("id, text_uthmani, surah_id, number_in_surah, surahs!inner(name_en)")
        .eq("surah_id", surah)
        .eq("number_in_surah", ayahNo)
        .single();
      if (!a) throw new Error("Ayah not found.");
      const { data: t } = await supabase
        .from("translations")
        .select("text")
        .eq("ayah_id", (a as any).id)
        .limit(1);
      const translation: string | null = (t as any)?.[0]?.text ?? null;
      const ref = `${(a as any).surahs?.name_en ?? `Surah ${surah}`} ${surah}:${ayahNo}`;
      // Strip the leading Basmala so the word-by-word lesson is just this ayah's words.
      const { text: cleanArabic } = splitBismillah(surah, ayahNo, (a as any).text_uthmani);
      const data: AyahData = { arabic: cleanArabic, translation, reference: ref };
      setAyah(data);

      const res = await learnAyah(data.arabic, data.translation ?? undefined, ref);
      setWords(res.words);
      setSummary(res.summary || data.translation || "");
    } catch (e: any) {
      setError(e?.message ?? "Couldn't load the lesson.");
    } finally {
      setLoading(false);
    }
  }, []);

  // initial load: from params (reader) or first lesson
  useEffect(() => {
    if (params.surah && params.ayah) {
      load(Number(params.surah), Number(params.ayah));
    } else {
      load(LESSONS[0].surah, LESSONS[0].ayah);
    }
    return () => Speech.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const speakWord = (i: number) => {
    Speech.stop();
    setActive(i);
    Speech.speak(words[i].arabic, { language: "ar" });
  };

  const speakAsync = (text: string, language: string) =>
    new Promise<void>((resolve) => {
      Speech.speak(text, { language, onDone: () => resolve(), onStopped: () => resolve(), onError: () => resolve() });
    });

  const playLesson = async () => {
    if (playing) {
      playingRef.current = false;
      setPlaying(false);
      Speech.stop();
      return;
    }
    playingRef.current = true;
    setPlaying(true);
    for (let i = 0; i < words.length; i++) {
      if (!playingRef.current) break;
      setActive(i);
      await speakAsync(words[i].arabic, "ar");
      if (!playingRef.current) break;
      await speakAsync(words[i].meaning, "en-US");
    }
    playingRef.current = false;
    setPlaying(false);
    setActive(null);
  };

  const chosen = params.surah ? null : LESSONS[lessonIdx];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Learn Arabic" subtitle="Understand the Qur'an, word by word" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Lesson chips */}
        {!params.surah && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm, paddingVertical: spacing.md }}>
            {LESSONS.map((l, i) => {
              const activeChip = i === lessonIdx;
              return (
                <Pressable
                  key={l.label}
                  onPress={() => {
                    setLessonIdx(i);
                    load(l.surah, l.ayah);
                  }}
                  style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.full, backgroundColor: activeChip ? colors.emerald : colors.bgElevated, borderWidth: 1, borderColor: activeChip ? colors.emerald : colors.line }}
                >
                  <Text variant="caption" color={activeChip ? colors.bg : colors.textMuted}>
                    {l.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Ayah hero */}
        <View style={{ paddingHorizontal: spacing.lg }}>
          <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, overflow: "hidden", padding: spacing.xl }}>
            <StarField count={16} />
            <IslamicPattern color={colors.gold} opacity={0.08} tile={44} />
            <Text variant="caption" color={colors.goldSoft}>
              {ayah?.reference ?? "…"}
            </Text>
            {loading ? (
              <Skeleton height={40} width="80%" style={{ alignSelf: "flex-end", marginTop: spacing.md }} />
            ) : (
              <Text style={{ fontFamily: "Amiri", fontSize: 34, lineHeight: 64, textAlign: "right", marginTop: spacing.sm }} color={colors.text}>
                {ayah?.arabic}
              </Text>
            )}
          </LinearGradient>
        </View>

        {/* Play lesson button */}
        {!loading && words.length > 0 && (
          <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.lg }}>
            <Pressable
              onPress={playLesson}
              style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingVertical: spacing.lg, borderRadius: radius.full, backgroundColor: colors.emerald }}
            >
              <Ionicons name={playing ? "stop" : "play"} size={20} color={colors.bg} />
              <Text variant="bodyStrong" color={colors.bg}>
                {playing ? "Stop" : "Play word-by-word"}
              </Text>
            </Pressable>
            <Text variant="caption" color={colors.textFaint} center style={{ marginTop: spacing.sm }}>
              Hears each Arabic word, then its meaning. Tap any word to repeat it.
            </Text>
          </View>
        )}

        {/* Word cards */}
        <View style={{ padding: spacing.lg }}>
          {loading ? (
            <View style={{ gap: spacing.md }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} height={72} />
              ))}
            </View>
          ) : error ? (
            <View style={{ alignItems: "center", marginTop: spacing.xl }}>
              <Ionicons name="cloud-offline-outline" size={40} color={colors.textFaint} />
              <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
                {error}
              </Text>
            </View>
          ) : (
            <View style={{ flexDirection: "row-reverse", flexWrap: "wrap", gap: spacing.sm, justifyContent: "flex-start" }}>
              {words.map((w, i) => {
                const isActive = active === i;
                return (
                  <Animated.View key={i} entering={FadeInUp.delay(i * 40).duration(300)}>
                    <Pressable
                      onPress={() => speakWord(i)}
                      style={{
                        minWidth: 96,
                        alignItems: "center",
                        paddingVertical: spacing.md,
                        paddingHorizontal: spacing.md,
                        borderRadius: radius.lg,
                        backgroundColor: isActive ? colors.surface : colors.bgElevated,
                        borderWidth: 1.5,
                        borderColor: isActive ? colors.gold : colors.line,
                      }}
                    >
                      <Text style={{ fontFamily: "Amiri", fontSize: 30, lineHeight: 48 }} color={isActive ? colors.gold : colors.text}>
                        {w.arabic}
                      </Text>
                      <Text variant="caption" color={colors.emeraldSoft} style={{ marginTop: 2 }}>
                        {w.transliteration}
                      </Text>
                      <Text variant="bodyStrong" color={colors.text} style={{ fontSize: 13, marginTop: 2 }}>
                        {w.meaning}
                      </Text>
                    </Pressable>
                  </Animated.View>
                );
              })}
            </View>
          )}

          {/* Full meaning */}
          {!loading && summary ? (
            <Animated.View entering={FadeIn.duration(400)} style={{ marginTop: spacing.lg, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: spacing.xs }}>
                <Ionicons name="book-outline" size={14} color={colors.gold} />
                <Text variant="caption" color={colors.textMuted}>
                  FULL MEANING
                </Text>
              </View>
              <Text variant="body" color={colors.text} style={{ lineHeight: 24 }}>
                {summary}
              </Text>
            </Animated.View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
