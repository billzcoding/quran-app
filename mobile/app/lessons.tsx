import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { LESSONS } from "@/features/content/landing";

export default function Lessons() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Qur'an Lessons" subtitle="Scripture-based, easy to follow" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40, gap: spacing.md }}>
        <Text variant="body" color={colors.textMuted} style={{ marginBottom: spacing.xs }}>
          Short lessons to deepen your understanding — on the prophets, belief, and living with faith.
        </Text>
        {LESSONS.map((l, i) => (
          <Animated.View key={l.id} entering={FadeInDown.delay(i * 60).duration(400)}>
            <Pressable onPress={() => router.push(`/lesson/${l.id}`)} style={{ borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.line }}>
              <LinearGradient colors={l.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: 120, padding: spacing.lg, justifyContent: "flex-end" }}>
                <IslamicPattern color={colors.text} opacity={0.08} tile={40} />
                <Text variant="caption" color={colors.goldSoft}>
                  {l.category.toUpperCase()}
                </Text>
                <Text style={{ fontSize: 20, fontWeight: "800" }} color={colors.text}>
                  {l.title}
                </Text>
              </LinearGradient>
              <View style={{ padding: spacing.lg, backgroundColor: colors.bgElevated }}>
                <Text variant="body" color={colors.textMuted} numberOfLines={2}>
                  {l.excerpt}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: spacing.sm }}>
                  <Text variant="caption" color={colors.gold}>
                    Read lesson
                  </Text>
                </View>
              </View>
            </Pressable>
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
