import { useEffect, useState } from "react";
import { View, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import Animated, { FadeIn, FadeInRight } from "react-native-reanimated";
import { Text, Header, Button } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";

interface Q {
  prompt: string;
  shown: string; // ayah shown (or partial)
  options: string[];
  answer: number;
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function HifzTest() {
  const { surah } = useLocalSearchParams<{ surah?: string }>();
  const surahId = Number(surah);

  const [name, setName] = useState("");
  const [questions, setQuestions] = useState<Q[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [{ data: s }, { data: ayahRows }, { data: pool }] = await Promise.all([
          supabase.from("surahs").select("name_en").eq("id", surahId).single(),
          supabase.from("ayahs").select("number_in_surah, text_uthmani").eq("surah_id", surahId).order("number_in_surah"),
          supabase.from("ayahs").select("text_uthmani").neq("surah_id", surahId).limit(60),
        ]);
        setName((s as any)?.name_en ?? `Surah ${surahId}`);
        const ayahs = (ayahRows ?? []).map((a: any) => a.text_uthmani as string);
        const poolTexts = (pool ?? []).map((p: any) => p.text_uthmani as string);
        if (ayahs.length < 2) {
          setError("This surah is too short to build a memorization test.");
          setLoading(false);
          return;
        }

        const distractors = (correct: string, exclude: string[]) => {
          const candidates = shuffle([...ayahs.filter((t) => !exclude.includes(t)), ...poolTexts]);
          const picks: string[] = [];
          for (const c of candidates) {
            if (!exclude.includes(c) && !picks.includes(c)) {
              picks.push(c);
              if (picks.length === 3) break;
            }
          }
          return picks;
        };

        const qs: Q[] = [];
        const indices = shuffle(ayahs.map((_, idx) => idx)).slice(0, 8);
        for (const k of indices) {
          const nextExists = k + 1 < ayahs.length;
          const useNext = nextExists && Math.random() < 0.6;
          if (useNext) {
            const correct = ayahs[k + 1];
            const opts = shuffle([correct, ...distractors(correct, [correct, ayahs[k]])]);
            qs.push({ prompt: "Which ayah comes next?", shown: ayahs[k], options: opts, answer: opts.indexOf(correct) });
          } else {
            const full = ayahs[k];
            const words = full.split(/\s+/);
            const head = words.slice(0, Math.max(2, Math.floor(words.length * 0.4))).join(" ") + " …";
            const opts = shuffle([full, ...distractors(full, [full])]);
            qs.push({ prompt: "Complete the verse", shown: head, options: opts, answer: opts.indexOf(full) });
          }
        }
        setQuestions(qs);
        setLoading(false);
      } catch {
        setError("Couldn't build the test. Please try again.");
        setLoading(false);
      }
    })();
  }, [surahId]);

  const pick = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === questions[i].answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i < questions.length - 1) {
      setI(i + 1);
      setPicked(null);
    } else setDone(true);
  };
  const restart = () => {
    setI(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Memorization Test" />
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["3xl"] }} />
      </SafeAreaView>
    );
  }
  if (error) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Memorization Test" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl }}>
          <Ionicons name="alert-circle-outline" size={44} color={colors.textFaint} />
          <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
            {error}
          </Text>
          <Button label="Back" variant="secondary" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }
  if (done) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Memorization Test" subtitle={name} />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl }}>
          <Ionicons name={pct >= 70 ? "trophy" : "ribbon"} size={64} color={colors.gold} />
          <Text variant="display" style={{ marginTop: spacing.lg }}>
            {score}/{questions.length}
          </Text>
          <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.sm }}>
            {pct >= 90 ? "MashaAllah — excellent hifz!" : pct >= 60 ? "Good — keep reviewing!" : "Keep practicing, you'll get there insha'Allah."}
          </Text>
          <View style={{ height: spacing.xl }} />
          <Button label="Test again" onPress={restart} />
          <Button label="Back to Hifz" variant="ghost" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const q = questions[i];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Memorization Test" subtitle={`${name} · ${i + 1}/${questions.length}`} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }} key={i}>
        {/* progress dots */}
        <View style={{ flexDirection: "row", gap: 6, marginBottom: spacing.lg }}>
          {questions.map((_, k) => (
            <View key={k} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: k <= i ? colors.gold : colors.surface }} />
          ))}
        </View>

        <Animated.View entering={FadeInRight.duration(300)}>
          <Text variant="caption" color={colors.gold}>
            {q.prompt.toUpperCase()}
          </Text>
          <View style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, marginTop: spacing.sm, marginBottom: spacing.lg }}>
            <Text style={{ fontFamily: "Amiri", fontSize: 26, lineHeight: 48, textAlign: "right" }} color={colors.text}>
              {q.shown}
            </Text>
          </View>

          {q.options.map((opt, idx) => {
            const isAnswer = idx === q.answer;
            const isPicked = picked === idx;
            let border = colors.line;
            let bg = colors.bgElevated;
            if (picked !== null) {
              if (isAnswer) {
                border = colors.success;
                bg = "rgba(47,191,147,0.12)";
              } else if (isPicked) {
                border = colors.danger;
                bg = "rgba(224,108,108,0.12)";
              }
            }
            return (
              <Pressable
                key={idx}
                onPress={() => pick(idx)}
                style={{ padding: spacing.lg, marginBottom: spacing.md, borderRadius: radius.lg, borderWidth: 1.5, borderColor: border, backgroundColor: bg }}
              >
                <Text style={{ fontFamily: "Amiri", fontSize: 22, lineHeight: 40, textAlign: "right" }} color={colors.text}>
                  {opt}
                </Text>
              </Pressable>
            );
          })}
        </Animated.View>
      </ScrollView>

      {picked !== null && (
        <View style={{ padding: spacing.lg }}>
          <Button label={i === questions.length - 1 ? "See results" : "Next"} onPress={next} />
        </View>
      )}
    </SafeAreaView>
  );
}
