import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, Header, Button, IslamicPattern, StarField } from "@/components";
import { colors, spacing } from "@/theme/tokens";
import { LESSONS } from "@/features/content/landing";

export default function LessonDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = LESSONS.find((l) => l.id === id);

  if (!lesson) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Lesson" />
        <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing["2xl"] }}>
          Lesson not found.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title={lesson.category} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Article hero */}
        <LinearGradient colors={lesson.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: spacing.xl, paddingTop: spacing["2xl"], paddingBottom: spacing["2xl"] }}>
          <StarField count={18} />
          <IslamicPattern color={colors.text} opacity={0.08} tile={46} />
          <Text variant="caption" color={colors.goldSoft}>
            {lesson.category.toUpperCase()}
          </Text>
          <Text style={{ fontSize: 30, fontWeight: "800", letterSpacing: -0.4, marginTop: 6 }} color={colors.text}>
            {lesson.title}
          </Text>
        </LinearGradient>

        {/* Body */}
        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          {lesson.body.map((p, i) => (
            <Text key={i} variant="body" color={colors.text} style={{ fontSize: 16.5, lineHeight: 27, opacity: 0.92 }}>
              {p}
            </Text>
          ))}

          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: spacing.md }}>
            <Ionicons name="sparkles" size={16} color={colors.gold} />
            <Text variant="caption" color={colors.textMuted}>
              Want to go deeper? Ask a follow-up in chat.
            </Text>
          </View>
          <Button label="Get started — it's free" onPress={() => router.push("/(onboarding)/quiz")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
