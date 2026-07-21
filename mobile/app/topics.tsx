import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { TOPICS } from "@/features/study/data";

export default function Topics() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Themes of the Qur'an" subtitle="Understand its core teachings" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Text variant="body" color={colors.textMuted} style={{ marginBottom: spacing.lg }}>
          Pick a theme to study what the Qur'an teaches about it — with an overview, key verses and their references, and lessons to carry.
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
          {TOPICS.map((t, i) => (
            <Animated.View key={t.name} entering={FadeInDown.delay(i * 40).duration(350)} style={{ width: "47%" }}>
              <Pressable
                onPress={() => router.push(`/study?q=${encodeURIComponent(t.query)}&title=${encodeURIComponent(t.name)}`)}
                style={{ borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.line }}
              >
                <LinearGradient colors={gradients.royal} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: 124, padding: spacing.lg, justifyContent: "space-between" }}>
                  <IslamicPattern color={colors.gold} opacity={0.08} tile={38} />
                  <Ionicons name={t.icon} size={24} color={colors.gold} />
                  <View>
                    <Text variant="bodyStrong" color={colors.text}>
                      {t.name}
                    </Text>
                    <Text style={{ fontFamily: "Amiri", fontSize: 16 }} color={colors.goldSoft}>
                      {t.ar}
                    </Text>
                  </View>
                </LinearGradient>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
