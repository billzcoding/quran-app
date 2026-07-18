import { useState } from "react";
import { View, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeIn, FadeInRight } from "react-native-reanimated";
import { Text, Button, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";

interface Question {
  q: string;
  options: string[];
  answer: number;
  fact: string;
}

const QUESTIONS: Question[] = [
  {
    q: "How many surahs are in the Qur'an?",
    options: ["99", "114", "120", "100"],
    answer: 1,
    fact: "The Qur'an has 114 surahs, from Al-Fatiha to An-Nas.",
  },
  {
    q: "Which surah is known as 'The Opening'?",
    options: ["Al-Baqarah", "Al-Ikhlas", "Al-Fatiha", "Ya-Sin"],
    answer: 2,
    fact: "Al-Fatiha means 'The Opening' and is recited in every unit of prayer.",
  },
  {
    q: "Which prophet is associated with the great flood and the ark?",
    options: ["Nuh (Noah)", "Musa (Moses)", "Ibrahim (Abraham)", "Yusuf (Joseph)"],
    answer: 0,
    fact: "Prophet Nuh ﷺ built the ark; his story appears across several surahs.",
  },
  {
    q: "How many obligatory (fard) prayers are there each day?",
    options: ["3", "5", "7", "6"],
    answer: 1,
    fact: "There are five daily prayers: Fajr, Dhuhr, Asr, Maghrib, and Isha.",
  },
  {
    q: "Which surah is called the 'heart of the Qur'an'?",
    options: ["Al-Kahf", "Ya-Sin", "Ar-Rahman", "Al-Mulk"],
    answer: 1,
    fact: "Surah Ya-Sin is traditionally called the heart of the Qur'an.",
  },
  {
    q: "In which month was the Qur'an first revealed?",
    options: ["Shawwal", "Rajab", "Ramadan", "Muharram"],
    answer: 2,
    fact: "Revelation began in Ramadan, on Laylat al-Qadr (the Night of Decree).",
  },
  {
    q: "Which is the longest surah in the Qur'an?",
    options: ["Al-Baqarah", "An-Nisa", "Al-A'raf", "Al-Imran"],
    answer: 0,
    fact: "Al-Baqarah is the longest surah, with 286 ayahs.",
  },
  {
    q: "Ayat al-Kursi (the Throne Verse) is found in which surah?",
    options: ["Al-Fatiha", "Al-Baqarah", "Al-Ikhlas", "An-Nas"],
    answer: 1,
    fact: "Ayat al-Kursi is verse 255 of Surah Al-Baqarah.",
  },
];

/** Islamic knowledge quiz — one question at a time, with feedback and a score. */
export default function Trivia() {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const question = QUESTIONS[index];

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === question.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (index < QUESTIONS.length - 1) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      setDone(true);
    }
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / QUESTIONS.length) * 100);
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Quiz" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl }}>
          <Ionicons name="trophy" size={64} color={colors.gold} />
          <Text variant="display" style={{ marginTop: spacing.lg }}>
            {score}/{QUESTIONS.length}
          </Text>
          <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.sm }}>
            {pct >= 80
              ? "MashaAllah — excellent knowledge!"
              : pct >= 50
              ? "Well done — keep learning!"
              : "A good start — try again to improve!"}
          </Text>
          <View style={{ height: spacing.xl }} />
          <Button label="Try again" onPress={restart} />
          <Button label="Back to Explore" variant="ghost" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Quiz" subtitle={`Question ${index + 1} of ${QUESTIONS.length}`} />

      <ScrollView contentContainerStyle={{ padding: spacing.lg }} key={index}>
        <View style={{ flexDirection: "row", gap: 6, marginBottom: spacing.xl }}>
          {QUESTIONS.map((_, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height: 5,
                borderRadius: 3,
                backgroundColor: i <= index ? colors.gold : colors.surface,
              }}
            />
          ))}
        </View>

        <Animated.View entering={FadeInRight.duration(300)}>
          <Text variant="h1" style={{ marginBottom: spacing.xl }}>
            {question.q}
          </Text>

          {question.options.map((opt, i) => {
            const isAnswer = i === question.answer;
            const isPicked = picked === i;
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
                key={i}
                onPress={() => pick(i)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.md,
                  padding: spacing.lg,
                  marginBottom: spacing.md,
                  borderRadius: radius.lg,
                  borderWidth: 1.5,
                  borderColor: border,
                  backgroundColor: bg,
                }}
              >
                <Text variant="body" style={{ flex: 1 }} color={colors.text}>
                  {opt}
                </Text>
                {picked !== null && isAnswer && (
                  <Ionicons name="checkmark-circle" size={22} color={colors.success} />
                )}
                {picked !== null && isPicked && !isAnswer && (
                  <Ionicons name="close-circle" size={22} color={colors.danger} />
                )}
              </Pressable>
            );
          })}

          {picked !== null && (
            <Animated.View
              entering={FadeIn}
              style={{
                padding: spacing.lg,
                borderRadius: radius.lg,
                backgroundColor: colors.surface,
                marginTop: spacing.sm,
              }}
            >
              <Text variant="caption" color={colors.gold}>
                {picked === question.answer ? "Correct!" : "Not quite"}
              </Text>
              <Text variant="body" color={colors.textMuted} style={{ marginTop: spacing.xs }}>
                {question.fact}
              </Text>
            </Animated.View>
          )}
        </Animated.View>
      </ScrollView>

      {picked !== null && (
        <View style={{ padding: spacing.lg }}>
          <Button
            label={index === QUESTIONS.length - 1 ? "See results" : "Next question"}
            onPress={next}
          />
        </View>
      )}
    </SafeAreaView>
  );
}
