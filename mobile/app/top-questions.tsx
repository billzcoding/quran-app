import { useState } from "react";
import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { Text, Header, Button } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { TOP_QUESTIONS } from "@/features/content/landing";

export default function TopQuestions() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Top Questions" subtitle="Real answers from the Qur'an" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40, gap: spacing.sm }}>
        <Text variant="body" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
          Popular questions from the community, answered with the Qur'an. Want to ask your own?
        </Text>
        {TOP_QUESTIONS.map((item, i) => (
          <QRow key={i} q={item.q} a={item.a} />
        ))}
        <Button label="Ask your own question" onPress={() => router.push("/(onboarding)/quiz")} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function QRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable onPress={() => setOpen((o) => !o)} style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: open ? colors.line : colors.line }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="help" size={16} color={colors.gold} />
        </View>
        <Text variant="bodyStrong" style={{ flex: 1 }}>
          {q}
        </Text>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={colors.textFaint} />
      </View>
      {open && (
        <Animated.View entering={FadeIn.duration(200)}>
          <Text variant="body" color={colors.textMuted} style={{ marginTop: spacing.md, lineHeight: 24 }}>
            {a}
          </Text>
        </Animated.View>
      )}
    </Pressable>
  );
}
