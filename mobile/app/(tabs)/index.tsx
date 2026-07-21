import { View, Pressable, ScrollView } from "react-native";
import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { router } from "expo-router";
import Animated, {
  FadeInDown,
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Text, Skeleton, IslamicPattern, MosqueSilhouette, Crescent, Shine } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { useDailyContent } from "@/features/home/useDailyContent";
import { useStreak } from "@/features/streak/useStreak";
import { unreadNotifCount } from "@/features/social/api";

const NAV = [
  { icon: "people-outline" as const, route: "/community" },
  { icon: "newspaper-outline" as const, route: "/feed" },
  { icon: "chatbubbles-outline" as const, route: "/messages" },
] as const;

const QUICK = [
  { label: "Ask AI", icon: "sparkles" as const, route: "/(tabs)/chat", tint: colors.gold },
  { label: "Topics", icon: "bulb" as const, route: "/topics", tint: colors.gold },
  { label: "Guidance", icon: "compass" as const, route: "/guidance", tint: colors.emeraldSoft },
  { label: "Learn", icon: "language" as const, route: "/learn", tint: colors.mint },
  { label: "Read", icon: "book" as const, route: "/(tabs)/read", tint: colors.mint },
  { label: "Prayer", icon: "compass" as const, route: "/prayer", tint: colors.emeraldSoft },
  { label: "Tasbih", icon: "ellipse" as const, route: "/tasbih", tint: colors.mint },
  { label: "Du'as", icon: "hand-left" as const, route: "/duas", tint: colors.goldSoft },
  { label: "Names", icon: "sparkles" as const, route: "/names", tint: colors.gold },
  { label: "Watch", icon: "play-circle" as const, route: "/videos", tint: colors.goldSoft },
];

export default function Today() {
  const { data: daily, loading } = useDailyContent();
  const streak = useStreak();
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    unreadNotifCount().then(setUnread).catch(() => {});
  }, []);
  const today = new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  // Gently floating crescent.
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, []);
  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* ===== Cinematic hero ===== */}
        <View style={{ overflow: "hidden", borderBottomLeftRadius: radius["2xl"], borderBottomRightRadius: radius["2xl"] }}>
          <LinearGradient
            colors={gradients.hero}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 92 }}
          >
            {/* geometric lattice */}
            <IslamicPattern color={colors.gold} opacity={0.10} tile={52} />

            {/* Community quick-nav (top-right): find · feed · messages · notifications */}
            <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: spacing.sm, marginBottom: spacing.sm }}>
              {NAV.map((n) => (
                <Pressable
                  key={n.route}
                  onPress={() => router.push(n.route as any)}
                  style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.glassStrong, borderWidth: 1, borderColor: colors.glassBorder, alignItems: "center", justifyContent: "center" }}
                >
                  <Ionicons name={n.icon} size={19} color={colors.text} />
                </Pressable>
              ))}
              {/* notifications with unread badge */}
              <Pressable
                onPress={() => router.push("/notifications")}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.glassStrong, borderWidth: 1, borderColor: colors.glassBorder, alignItems: "center", justifyContent: "center" }}
              >
                <Ionicons name="notifications-outline" size={19} color={colors.text} />
                {unread > 0 && (
                  <View style={{ position: "absolute", top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.danger, alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 1.5, borderColor: colors.emeraldDeep }}>
                    <Text variant="caption" color={colors.text} style={{ fontSize: 10 }}>
                      {unread > 9 ? "9+" : unread}
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>

            {/* glowing crescent, floating (behind, lower so it doesn't clash with nav) */}
            <Animated.View style={[{ position: "absolute", top: 64, right: 20, opacity: 0.9 }, floatStyle]}>
              <View
                style={{
                  position: "absolute",
                  top: -18,
                  left: -18,
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  backgroundColor: colors.mint,
                  opacity: 0.18,
                  shadowColor: colors.mint,
                  shadowOpacity: 0.8,
                  shadowRadius: 40,
                }}
              />
              <Crescent size={58} color={colors.goldSoft} />
            </Animated.View>

            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
              <View style={{ flex: 1 }}>
                <Text variant="caption" color={colors.goldSoft}>
                  {today.toUpperCase()}
                </Text>
                <Text
                  color={colors.text}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{ marginTop: 4, fontSize: 30, fontWeight: "800", letterSpacing: -0.4 }}
                >
                  Assalamu alaikum
                </Text>
                {/* streak chip */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    alignSelf: "flex-start",
                    marginTop: spacing.md,
                    paddingHorizontal: spacing.md,
                    paddingVertical: 7,
                    borderRadius: radius.full,
                    backgroundColor: colors.glassStrong,
                    borderWidth: 1,
                    borderColor: colors.glassBorder,
                  }}
                >
                  <Ionicons name="flame" size={15} color={colors.gold} />
                  <Text variant="bodyStrong" color={colors.text} style={{ fontSize: 13 }}>
                    {streak} day{streak === 1 ? "" : "s"} streak
                  </Text>
                </View>
              </View>
            </View>

            {/* Ayah of the day — glass card with shine */}
            <Animated.View entering={FadeIn.duration(500)} style={{ marginTop: spacing.xl }}>
              <Pressable
                onPress={() => daily && router.push(`/surah/${daily.surahId}?ayah=${daily.numberInSurah}`)}
                style={{ borderRadius: radius.xl, overflow: "hidden", borderWidth: 1, borderColor: colors.glassBorder }}
              >
                <BlurView intensity={26} tint="dark" style={{ padding: spacing.xl, backgroundColor: "rgba(4,20,15,0.5)" }}>
                  <Shine />
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                      <Ionicons name="book" size={13} color={colors.goldSoft} />
                      <Text variant="caption" color={colors.goldSoft}>
                        AYAH OF THE DAY
                      </Text>
                    </View>
                    <Ionicons name="arrow-forward-circle" size={22} color={colors.goldSoft} />
                  </View>

                  {loading ? (
                    <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
                      <Skeleton height={30} width="70%" style={{ alignSelf: "flex-end" }} />
                      <Skeleton height={16} width="100%" />
                      <Skeleton height={16} width="80%" />
                    </View>
                  ) : (
                    <>
                      <Text style={{ fontFamily: "Amiri", fontSize: 32, lineHeight: 60, textAlign: "right" }} color={colors.text}>
                        {daily?.arabic ?? ""}
                      </Text>
                      {daily?.translation && (
                        <Text variant="body" color={colors.text} style={{ marginTop: spacing.sm, opacity: 0.92 }}>
                          "{daily.translation}"
                        </Text>
                      )}
                      {daily && (
                        <Text variant="caption" color={colors.gold} style={{ marginTop: spacing.sm }}>
                          {daily.surahName} · {daily.surahId}:{daily.numberInSurah}
                        </Text>
                      )}
                    </>
                  )}
                </BlurView>
              </Pressable>
            </Animated.View>
          </LinearGradient>

          {/* skyline sits along the hero's bottom edge */}
          <MosqueSilhouette color={colors.bg} height={72} />
        </View>

        {/* ===== Quick actions ===== */}
        <Animated.View entering={FadeInDown.delay(80).duration(450)}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md, paddingVertical: spacing.lg }}
          >
            {QUICK.map((a) => (
              <Pressable
                key={a.label}
                onPress={() => router.push(a.route as any)}
                style={{
                  width: 88,
                  alignItems: "center",
                  gap: 8,
                  paddingVertical: spacing.lg,
                  borderRadius: radius.lg,
                  backgroundColor: colors.bgElevated,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: radius.full,
                    backgroundColor: colors.surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name={a.icon} size={22} color={a.tint} />
                </View>
                <Text variant="caption" color={colors.text} style={{ fontSize: 11.5 }}>
                  {a.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </Animated.View>

        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
          {/* Continue reading */}
          <Animated.View entering={FadeInDown.delay(160).duration(450)}>
            <Pressable
              onPress={() => router.push("/surah/2?ayah=255")}
              style={{ borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.line }}
            >
              <LinearGradient
                colors={gradients.royal}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ padding: spacing.lg, flexDirection: "row", alignItems: "center", gap: spacing.md }}
              >
                <IslamicPattern color={colors.gold} opacity={0.07} tile={44} />
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: radius.md,
                    backgroundColor: colors.glassStrong,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons name="book" size={22} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="caption" color={colors.goldSoft}>
                    CONTINUE READING
                  </Text>
                  <Text variant="h2" color={colors.text}>
                    Al-Baqarah · 2:255
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text} />
              </LinearGradient>
            </Pressable>
          </Animated.View>

          {/* Reflection */}
          <Animated.View
            entering={FadeInDown.delay(240).duration(450)}
            style={{
              padding: spacing.lg,
              borderRadius: radius.lg,
              backgroundColor: colors.bgElevated,
              borderWidth: 1,
              borderColor: colors.line,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: spacing.xs }}>
              <Ionicons name="sparkles-outline" size={14} color={colors.gold} />
              <Text variant="caption" color={colors.textMuted}>
                TODAY'S REFLECTION
              </Text>
            </View>
            {loading ? (
              <View style={{ gap: spacing.sm, marginTop: 4 }}>
                <Skeleton height={16} width="100%" />
                <Skeleton height={16} width="90%" />
              </View>
            ) : (
              <Text variant="body" color={colors.text} style={{ opacity: 0.9 }}>
                {daily?.reflection ?? "Take a quiet moment to reflect on where you need guidance today."}
              </Text>
            )}
          </Animated.View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
