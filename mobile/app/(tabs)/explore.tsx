import { View, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";

const WORSHIP = [
  { name: "Tasbih", desc: "Dhikr counter", icon: "ellipse" as const, route: "/tasbih", tint: colors.mint },
  { name: "99 Names", desc: "Asma ul-Husna", icon: "sparkles" as const, route: "/names", tint: colors.gold },
  { name: "Du'as", desc: "Supplications", icon: "hand-left" as const, route: "/duas", tint: colors.emeraldSoft },
  { name: "Hifz Tracker", desc: "Memorize & test", icon: "school" as const, route: "/hifz", tint: colors.gold },
  { name: "Calendar", desc: "Hijri date & events", icon: "calendar" as const, route: "/hijri", tint: colors.goldSoft },
  { name: "Mosques", desc: "Find nearby", icon: "business" as const, route: "/mosques", tint: colors.mint },
];

const TOOLS = [
  { name: "Watch & Learn", desc: "English talks by topic", icon: "play-circle" as const, route: "/videos", tint: colors.gold },
  { name: "Ayah Finder", desc: "Search by topic or word", icon: "search" as const, route: "/finder", tint: colors.mint },
  { name: "Prophets", desc: "Stories & lessons", icon: "star" as const, route: "/prophets", tint: colors.goldSoft },
  { name: "Quiz", desc: "Test your knowledge", icon: "game-controller" as const, route: "/trivia", tint: colors.emeraldSoft },
];

const THEMES = [
  { name: "Patience", ar: "الصبر", icon: "hourglass" as const, q: "patient" },
  { name: "Gratitude", ar: "الشكر", icon: "heart" as const, q: "grateful" },
  { name: "Repentance", ar: "التوبة", icon: "refresh" as const, q: "repent" },
  { name: "Anxiety", ar: "القلق", icon: "cloud" as const, q: "fear" },
  { name: "Family", ar: "الأسرة", icon: "people" as const, q: "parents" },
  { name: "Prayer", ar: "الصلاة", icon: "moon" as const, q: "prayer" },
];

export default function Explore() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, marginBottom: spacing.lg }}>
          <Text variant="display">Explore</Text>
          <Text variant="body" color={colors.textMuted}>
            Discover the Qur'an by theme and tool
          </Text>
        </View>

        {/* Featured: Prayer Times */}
        <Animated.View entering={FadeInDown.duration(450)} style={{ paddingHorizontal: spacing.lg }}>
          <Pressable
            onPress={() => router.push("/prayer")}
            style={{ borderRadius: radius.xl, overflow: "hidden", borderWidth: 1, borderColor: colors.glassBorder }}
          >
            <LinearGradient
              colors={gradients.aurora}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: spacing.xl }}
            >
              <IslamicPattern color={colors.text} opacity={0.08} tile={46} />
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                <View
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: radius.full,
                    backgroundColor: colors.glassStrong,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="compass" size={26} color={colors.text} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="h2" color={colors.text}>
                    Prayer Times & Qibla
                  </Text>
                  <Text variant="caption" color={colors.goldSoft}>
                    Next prayer countdown · compass to the Ka'bah
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={22} color={colors.text} />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Featured: Learn Arabic */}
        <Animated.View entering={FadeInDown.delay(80).duration(450)} style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
          <Pressable
            onPress={() => router.push("/learn")}
            style={{ borderRadius: radius.xl, overflow: "hidden", borderWidth: 1, borderColor: colors.glassBorder }}
          >
            <LinearGradient colors={gradients.royal} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: spacing.xl }}>
              <IslamicPattern color={colors.gold} opacity={0.08} tile={46} />
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                <View style={{ width: 52, height: 52, borderRadius: radius.full, backgroundColor: colors.glassStrong, alignItems: "center", justifyContent: "center" }}>
                  <Ionicons name="language" size={26} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="h2" color={colors.text}>
                    Learn Arabic
                  </Text>
                  <Text variant="caption" color={colors.goldSoft}>
                    Understand the Qur'an word by word · hear each word
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={22} color={colors.text} />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Worship grid */}
        <Text
          variant="caption"
          color={colors.textMuted}
          style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl, marginBottom: spacing.sm }}
        >
          WORSHIP
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md, paddingHorizontal: spacing.lg }}>
          {WORSHIP.map((t, i) => (
            <Animated.View key={t.name} entering={FadeInDown.delay(i * 60).duration(400)} style={{ width: "47%" }}>
              <Pressable
                onPress={() => router.push(t.route as any)}
                style={{
                  padding: spacing.lg,
                  borderRadius: radius.lg,
                  backgroundColor: colors.bgElevated,
                  borderWidth: 1,
                  borderColor: colors.line,
                  minHeight: 118,
                  justifyContent: "space-between",
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: radius.md,
                    backgroundColor: colors.surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={t.icon} size={22} color={t.tint} />
                </View>
                <View>
                  <Text variant="bodyStrong">{t.name}</Text>
                  <Text variant="caption" color={colors.textMuted}>
                    {t.desc}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          ))}
        </View>

        {/* Tools grid */}
        <Text
          variant="caption"
          color={colors.textMuted}
          style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl, marginBottom: spacing.sm }}
        >
          LEARN & EXPLORE
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md, paddingHorizontal: spacing.lg }}>
          {TOOLS.map((t, i) => (
            <Animated.View key={t.name} entering={FadeInDown.delay(i * 60).duration(400)} style={{ width: "47%" }}>
              <Pressable
                onPress={() => router.push(t.route as any)}
                style={{
                  padding: spacing.lg,
                  borderRadius: radius.lg,
                  backgroundColor: colors.bgElevated,
                  borderWidth: 1,
                  borderColor: colors.line,
                  minHeight: 118,
                  justifyContent: "space-between",
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: radius.md,
                    backgroundColor: colors.surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={t.icon} size={22} color={t.tint} />
                </View>
                <View>
                  <Text variant="bodyStrong">{t.name}</Text>
                  <Text variant="caption" color={colors.textMuted}>
                    {t.desc}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          ))}
        </View>

        {/* Themes */}
        <Text
          variant="caption"
          color={colors.textMuted}
          style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl, marginBottom: spacing.sm }}
        >
          THEMES
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md, paddingHorizontal: spacing.lg }}>
          {THEMES.map((t, i) => (
            <Animated.View key={t.name} entering={FadeInDown.delay(i * 50).duration(400)} style={{ width: "47%" }}>
              <Pressable
                onPress={() => router.push(`/finder?q=${t.q}`)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.md,
                  padding: spacing.md,
                  borderRadius: radius.lg,
                  backgroundColor: colors.bgElevated,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <View
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: radius.full,
                    backgroundColor: colors.surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={t.icon} size={18} color={colors.emeraldSoft} />
                </View>
                <View>
                  <Text variant="bodyStrong" style={{ fontSize: 15 }}>
                    {t.name}
                  </Text>
                  <Text style={{ fontFamily: "Amiri", fontSize: 15 }} color={colors.gold}>
                    {t.ar}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
