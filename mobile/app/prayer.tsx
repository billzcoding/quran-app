import { useEffect, useState } from "react";
import { View, Pressable, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { usePrayerTimes, formatCountdown, Prayer } from "@/features/prayer/usePrayerTimes";

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Fajr: "cloudy-night-outline",
  Sunrise: "partly-sunny-outline",
  Dhuhr: "sunny-outline",
  Asr: "sunny-outline",
  Maghrib: "cloudy-night-outline",
  Isha: "moon-outline",
};

/**
 * Prayer Times + Qibla — the signature feature. Auto-locates the user, shows the
 * next prayer with a live countdown, the full day's timings, and a Qibla compass.
 */
export default function PrayerScreen() {
  const { loading, error, location, usingFallback, prayers, nextIndex, qibla, refresh } =
    usePrayerTimes();

  // Re-render each minute so the countdown stays fresh.
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 60_000);
    return () => clearInterval(t);
  }, []);

  const next = prayers[nextIndex];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header
        title="Prayer Times"
        subtitle={
          loading
            ? "Locating…"
            : `${location}${usingFallback ? " · enable location for accuracy" : ""}`
        }
        rightIcon="refresh"
        onRightPress={refresh}
      />

      {loading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["3xl"] }} />
      ) : error ? (
        <View style={{ padding: spacing.lg }}>
          <Text variant="body" color={colors.danger}>
            {error}
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing["3xl"] }}
          showsVerticalScrollIndicator={false}
        >
          {/* Next prayer hero */}
          {next && (
            <Animated.View entering={FadeInDown.duration(450)}>
              <LinearGradient
                colors={gradients.emerald}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: radius.lg, padding: spacing.xl, overflow: "hidden" }}
              >
                <IslamicPattern color={colors.text} opacity={0.08} tile={46} />
                <Text variant="caption" color={colors.cream}>
                  NEXT PRAYER
                </Text>
                <View
                  style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }}
                >
                  <View>
                    <Text variant="display" color={colors.text}>
                      {next.name}
                    </Text>
                    <Text variant="body" color={colors.cream}>
                      {next.time}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text variant="caption" color={colors.goldSoft}>
                      in
                    </Text>
                    <Text variant="h1" color={colors.text}>
                      {formatCountdown(next.date)}
                    </Text>
                  </View>
                </View>
              </LinearGradient>
            </Animated.View>
          )}

          {/* Prayer list */}
          <View style={{ marginTop: spacing.lg }}>
            {prayers.map((p, i) => (
              <PrayerRow key={p.name} prayer={p} isNext={i === nextIndex} />
            ))}
          </View>

          {/* Qibla compass */}
          <Animated.View entering={FadeInDown.delay(150).duration(450)} style={{ marginTop: spacing.xl }}>
            <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.md }}>
              QIBLA DIRECTION
            </Text>
            <QiblaCompass bearing={qibla} />
          </Animated.View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function PrayerRow({ prayer, isNext }: { prayer: Prayer; isNext: boolean }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        padding: spacing.lg,
        marginBottom: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: isNext ? colors.surface : colors.bgElevated,
        borderWidth: 1,
        borderColor: isNext ? colors.gold : colors.line,
      }}
    >
      <Ionicons
        name={ICONS[prayer.name] ?? "time-outline"}
        size={22}
        color={isNext ? colors.gold : colors.emeraldSoft}
      />
      <Text variant="bodyStrong" color={prayer.obligatory ? colors.text : colors.textMuted} style={{ flex: 1 }}>
        {prayer.name}
        {!prayer.obligatory ? "  ·  sunrise" : ""}
      </Text>
      {isNext && (
        <View
          style={{
            paddingHorizontal: spacing.md,
            paddingVertical: 4,
            borderRadius: radius.full,
            backgroundColor: colors.emeraldDeep,
            marginRight: spacing.sm,
          }}
        >
          <Text variant="caption" color={colors.goldSoft}>
            next
          </Text>
        </View>
      )}
      <Text variant="bodyStrong" color={isNext ? colors.gold : colors.text}>
        {prayer.time}
      </Text>
    </View>
  );
}

function QiblaCompass({ bearing }: { bearing: number | null }) {
  const size = 230;
  const cardinals: { c: string; style: any }[] = [
    { c: "N", style: { top: 8, alignSelf: "center", left: 0, right: 0 } },
    { c: "S", style: { bottom: 8, alignSelf: "center", left: 0, right: 0 } },
    { c: "E", style: { right: 10, top: size / 2 - 8 } },
    { c: "W", style: { left: 10, top: size / 2 - 8 } },
  ];

  return (
    <View style={{ alignItems: "center", paddingVertical: spacing.md }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: colors.line,
          backgroundColor: colors.bgElevated,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* Cardinal labels */}
        {cardinals.map(({ c, style }) => (
          <Text
            key={c}
            variant="caption"
            color={c === "N" ? colors.gold : colors.textFaint}
            style={{ position: "absolute", textAlign: "center", ...style }}
          >
            {c}
          </Text>
        ))}

        {/* Rotating needle → points to the Qibla bearing from North (up = N). */}
        {bearing != null && (
          <View
            style={{
              ...StyleSheetAbsoluteFill,
              alignItems: "center",
              justifyContent: "center",
              transform: [{ rotate: `${bearing}deg` }],
            }}
          >
            <View style={{ alignItems: "center", height: size - 30, justifyContent: "space-between" }}>
              {/* Tip with Kaʿbah marker */}
              <View style={{ alignItems: "center" }}>
                <Ionicons name="cube" size={26} color={colors.gold} />
                <View
                  style={{
                    width: 0,
                    height: 0,
                    borderLeftWidth: 8,
                    borderRightWidth: 8,
                    borderBottomWidth: 12,
                    borderLeftColor: "transparent",
                    borderRightColor: "transparent",
                    borderBottomColor: colors.gold,
                    marginTop: 2,
                  }}
                />
              </View>
              {/* Shaft */}
              <View style={{ flex: 1, width: 4, backgroundColor: colors.emerald, marginVertical: 4 }} />
              {/* Tail */}
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.emeraldDeep }} />
            </View>
          </View>
        )}

        {/* Center hub */}
        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: colors.gold }} />
      </View>

      <Text variant="h2" color={colors.gold} style={{ marginTop: spacing.lg }}>
        {bearing != null ? `${Math.round(bearing)}°` : "—"}
      </Text>
      <Text variant="caption" color={colors.textFaint} center style={{ marginTop: spacing.xs, maxWidth: 260 }}>
        Bearing from North to the Kaʿbah. Hold your phone flat, facing North — the marker points the Qibla.
      </Text>
    </View>
  );
}

const StyleSheetAbsoluteFill = {
  position: "absolute" as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};
