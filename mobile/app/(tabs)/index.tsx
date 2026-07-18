import { View, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Text, Card, Screen } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { useDailyContent } from "@/features/home/useDailyContent";

/**
 * Today / Home — the emotional landing surface.
 * Ayah of the day + daily reflection (real, from Supabase) + quick chat entry.
 */
export default function Today() {
  const { data: daily } = useDailyContent();

  return (
    <Screen scroll padded>
      <View style={{ paddingTop: spacing.lg, marginBottom: spacing.xl }}>
        <Text variant="caption" color={colors.textMuted}>
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </Text>
        <Text variant="h1">Assalamu alaikum 🌙</Text>
      </View>

      {/* Ayah of the day */}
      <Animated.View entering={FadeInDown.duration(500)}>
        <Pressable
          onPress={() =>
            daily && router.push(`/surah/${daily.surahId}?ayah=${daily.numberInSurah}`)
          }
        >
          <LinearGradient
            colors={gradients.emerald}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: radius.lg, padding: spacing.xl }}
          >
            <Text variant="caption" color={colors.cream}>
              AYAH OF THE DAY
            </Text>
            <Text
              style={{ fontFamily: "Amiri", fontSize: 30, lineHeight: 56, textAlign: "right" }}
              color={colors.text}
            >
              {daily?.arabic ?? "…"}
            </Text>
            {daily?.translation && (
              <Text variant="body" color={colors.cream} style={{ marginTop: spacing.md }}>
                "{daily.translation}"
              </Text>
            )}
            {daily && (
              <Text variant="caption" color={colors.goldSoft} style={{ marginTop: spacing.sm }}>
                {daily.surahName} {daily.surahId}:{daily.numberInSurah}
              </Text>
            )}
          </LinearGradient>
        </Pressable>
      </Animated.View>

      {/* Quick chat entry */}
      <Animated.View entering={FadeInDown.delay(120).duration(500)}>
        <Card
          onPress={() => router.push("/(tabs)/chat")}
          style={{ marginTop: spacing.lg, flexDirection: "row", alignItems: "center", gap: spacing.md }}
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
            <Ionicons name="sparkles-outline" size={22} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">Ask the Qur'an anything</Text>
            <Text variant="caption" color={colors.textMuted}>
              Grounded answers with cited verses
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textFaint} />
        </Card>
      </Animated.View>

      {/* Continue reading */}
      <Animated.View entering={FadeInDown.delay(220).duration(500)}>
        <Card onPress={() => router.push("/surah/2?ayah=255")} style={{ marginTop: spacing.md }}>
          <Text variant="caption" color={colors.textMuted}>
            CONTINUE READING
          </Text>
          <Text variant="h2" style={{ marginTop: spacing.xs }}>
            Al-Baqarah · 2:255
          </Text>
          <Text variant="caption" color={colors.textMuted} style={{ marginTop: spacing.xs }}>
            Ayat al-Kursi
          </Text>
        </Card>
      </Animated.View>

      {/* Daily reflection */}
      <Animated.View entering={FadeInDown.delay(320).duration(500)}>
        <Card style={{ marginTop: spacing.md }}>
          <Text variant="caption" color={colors.textMuted}>
            TODAY'S REFLECTION
          </Text>
          <Text variant="body" style={{ marginTop: spacing.xs }}>
            {daily?.reflection ??
              "Take a quiet moment to reflect on where you need guidance today."}
          </Text>
        </Card>
      </Animated.View>
    </Screen>
  );
}
