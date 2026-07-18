import { useState, useEffect } from "react";
import { View, Pressable, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, {
  FadeIn,
  FadeInRight,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Text, Button, IslamicPattern, Crescent } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { STEPS } from "@/features/onboarding/steps";
import { useAppStore } from "@/store/useAppStore";

/**
 * Full Bible-Chat-style onboarding: a swipey, animated personalization quiz with
 * a progress bar and a "building your plan" loader. Answers are written to the
 * store draft, then persisted to Supabase after auth.
 */
export default function Quiz() {
  const [index, setIndex] = useState(0);
  const [building, setBuilding] = useState(false);
  const draft = useAppStore((s) => s.draftProfile);
  const setDraft = useAppStore((s) => s.setDraft);

  const progress = useSharedValue(0);
  const barStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  useEffect(() => {
    progress.value = withTiming((index + 1) / STEPS.length, { duration: 350 });
  }, [index]);

  if (building) return <BuildingPlan />;

  const step = STEPS[index];
  const current = (draft as any)[step.key];
  const selected: string[] = step.multi
    ? Array.isArray(current)
      ? current
      : []
    : current
    ? [current]
    : [];

  const canContinue = selected.length > 0;

  const choose = (value: string) => {
    if (step.multi) {
      const set = new Set(selected);
      set.has(value) ? set.delete(value) : set.add(value);
      setDraft({ [step.key]: Array.from(set) } as any);
    } else {
      setDraft({ [step.key]: value } as any);
    }
  };

  const next = () => {
    if (index < STEPS.length - 1) {
      setIndex(index + 1);
    } else {
      // Last step → show the building animation, then go to auth.
      setBuilding(true);
      setTimeout(() => router.replace("/(onboarding)/auth"), 2600);
    }
  };

  const back = () => (index === 0 ? router.back() : setIndex(index - 1));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top", "bottom"]}>
      {/* Progress */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg }}>
        <Pressable onPress={back} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.surface, overflow: "hidden" }}>
          <Animated.View style={[{ height: 6, borderRadius: 3, backgroundColor: colors.gold }, barStyle]} />
        </View>
        <Text variant="caption" color={colors.textMuted}>
          {index + 1}/{STEPS.length}
        </Text>
      </View>

      <ScrollView
        key={step.key}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInRight.duration(300)}>
          <Text variant="h1">{step.title}</Text>
          <Text variant="body" color={colors.textMuted} style={{ marginTop: spacing.xs, marginBottom: spacing.xl }}>
            {step.subtitle}
          </Text>

          {step.options.map((opt, i) => {
            const active = selected.includes(opt.value);
            return (
              <Animated.View key={opt.value} entering={FadeIn.delay(i * 60)}>
                <Pressable
                  onPress={() => choose(opt.value)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.md,
                    padding: spacing.lg,
                    marginBottom: spacing.md,
                    borderRadius: radius.lg,
                    borderWidth: 1.5,
                    borderColor: active ? colors.gold : colors.line,
                    backgroundColor: active ? colors.surface : colors.bgElevated,
                  }}
                >
                  {opt.icon && (
                    <Ionicons
                      name={opt.icon}
                      size={22}
                      color={active ? colors.gold : colors.emeraldSoft}
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong" color={active ? colors.gold : colors.text}>
                      {opt.label}
                    </Text>
                    {opt.sub && (
                      <Text variant="caption" color={colors.textMuted}>
                        {opt.sub}
                      </Text>
                    )}
                  </View>
                  <Ionicons
                    name={active ? "checkmark-circle" : "ellipse-outline"}
                    size={22}
                    color={active ? colors.gold : colors.textFaint}
                  />
                </Pressable>
              </Animated.View>
            );
          })}
        </Animated.View>
      </ScrollView>

      <View style={{ padding: spacing.lg }}>
        <Button
          label={index === STEPS.length - 1 ? "Build my plan" : "Continue"}
          disabled={!canContinue}
          onPress={next}
        />
      </View>
    </SafeAreaView>
  );
}

const BUILDING_MESSAGES = [
  "Understanding your goals…",
  "Choosing your translation…",
  "Preparing your daily reflections…",
  "Personalizing your journey…",
];

function BuildingPlan() {
  const [msg, setMsg] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setMsg((m) => (m + 1) % BUILDING_MESSAGES.length), 650);
    return () => clearInterval(t);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" }}>
      <IslamicPattern color={colors.gold} opacity={0.06} tile={54} />
      <Animated.View entering={FadeIn} style={{ alignItems: "center", paddingHorizontal: spacing.xl }}>
        <Crescent size={64} color={colors.goldSoft} />
        <ActivityIndicator size="large" color={colors.gold} style={{ marginTop: spacing.xl }} />
        <Text variant="h2" center style={{ marginTop: spacing.xl }}>
          Building your plan
        </Text>
        <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.sm }}>
          {BUILDING_MESSAGES[msg]}
        </Text>
      </Animated.View>
    </SafeAreaView>
  );
}
