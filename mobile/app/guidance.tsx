import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { SITUATIONS } from "@/features/study/data";

export default function Guidance() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Guidance for Life" subtitle="What the Qur'an says for this moment" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40, gap: spacing.sm }}>
        <Text variant="body" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
          However you're feeling right now, the Qur'an speaks to it. Choose what fits, and receive guidance grounded in real verses.
        </Text>
        {SITUATIONS.map((s, i) => (
          <Animated.View key={s.name} entering={FadeInDown.delay(i * 40).duration(350)}>
            <Pressable
              onPress={() => router.push(`/study?q=${encodeURIComponent(s.query)}&title=${encodeURIComponent(s.name)}`)}
              style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}
            >
              <View style={{ width: 44, height: 44, borderRadius: radius.full, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name={s.icon} size={22} color={colors.gold} />
              </View>
              <Text variant="bodyStrong" style={{ flex: 1 }}>
                {s.name}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </Pressable>
          </Animated.View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
