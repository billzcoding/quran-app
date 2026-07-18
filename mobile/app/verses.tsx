import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { VERSE_COLLECTIONS } from "@/features/content/landing";

const GRADS = [gradients.royal, gradients.emerald, gradients.aurora, gradients.goldGlow];

export default function Verses() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Verses" subtitle="Collections for every moment" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Text variant="body" color={colors.textMuted} style={{ marginBottom: spacing.lg }}>
          Sometimes you just need the right verse at the right time. Tap a theme to explore verses that speak to it.
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
          {VERSE_COLLECTIONS.map((c, i) => (
            <Animated.View key={c.name} entering={FadeInDown.delay(i * 50).duration(400)} style={{ width: "47%" }}>
              <Pressable onPress={() => router.push(`/finder?q=${c.q}`)} style={{ borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.line }}>
                <LinearGradient colors={GRADS[i % GRADS.length]} style={{ height: 116, padding: spacing.lg, justifyContent: "space-between" }}>
                  <IslamicPattern color={colors.text} opacity={0.08} tile={38} />
                  <Ionicons name={c.icon} size={24} color={colors.text} />
                  <View>
                    <Text variant="bodyStrong" color={colors.text}>
                      {c.name}
                    </Text>
                    <Text variant="caption" color={colors.goldSoft}>
                      {c.desc}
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
