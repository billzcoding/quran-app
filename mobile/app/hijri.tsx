import { useEffect, useState } from "react";
import { View, ScrollView, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Text, Header, IslamicPattern, StarField, Crescent } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";

// Major Islamic events (Hijri month, day).
const EVENTS = [
  { name: "Islamic New Year", m: 1, d: 1, icon: "sparkles-outline", desc: "1 Muharram" },
  { name: "Day of Ashura", m: 1, d: 10, icon: "water-outline", desc: "10 Muharram" },
  { name: "Mawlid an-Nabi", m: 3, d: 12, icon: "star-outline", desc: "12 Rabiʿ al-Awwal" },
  { name: "Ramadan begins", m: 9, d: 1, icon: "moon-outline", desc: "1 Ramadan" },
  { name: "Laylat al-Qadr", m: 9, d: 27, icon: "sparkles-outline", desc: "27 Ramadan" },
  { name: "Eid al-Fitr", m: 10, d: 1, icon: "gift-outline", desc: "1 Shawwal" },
  { name: "Day of Arafah", m: 12, d: 9, icon: "trail-sign-outline", desc: "9 Dhul-Hijjah" },
  { name: "Eid al-Adha", m: 12, d: 10, icon: "gift-outline", desc: "10 Dhul-Hijjah" },
];

// Tabular Islamic date → Julian Day (consistent relative diffs).
function islamicToJD(y: number, m: number, d: number) {
  return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5;
}

export default function Hijri() {
  const [today, setToday] = useState<{ day: number; month: string; monthNum: number; year: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const now = new Date();
    const dd = `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
    fetch(`https://api.aladhan.com/v1/gToH/${dd}`)
      .then((r) => r.json())
      .then((j) => {
        const h = j?.data?.hijri;
        if (h)
          setToday({ day: Number(h.day), month: h.month?.en ?? "", monthNum: Number(h.month?.number), year: Number(h.year) });
      })
      .finally(() => setLoading(false));
  }, []);

  const countdown = (m: number, d: number): number | null => {
    if (!today) return null;
    const todayJD = islamicToJD(today.year, today.monthNum, today.day);
    let evJD = islamicToJD(today.year, m, d);
    if (evJD < todayJD) evJD = islamicToJD(today.year + 1, m, d);
    return Math.round(evJD - todayJD);
  };

  const upcoming = today
    ? EVENTS.map((e) => ({ ...e, days: countdown(e.m, e.d) ?? 9999 })).sort((a, b) => a.days - b.days)
    : EVENTS.map((e) => ({ ...e, days: 0 }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Islamic Calendar" subtitle="Hijri date & events" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Today's Hijri date */}
        <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, overflow: "hidden", padding: spacing.xl, alignItems: "center", marginBottom: spacing.xl }}>
          <StarField count={18} />
          <IslamicPattern color={colors.gold} opacity={0.09} tile={46} />
          <Crescent size={48} color={colors.goldSoft} />
          <Text variant="caption" color={colors.goldSoft} style={{ marginTop: spacing.sm }}>
            TODAY
          </Text>
          {loading ? (
            <ActivityIndicator color={colors.gold} style={{ marginVertical: spacing.md }} />
          ) : today ? (
            <>
              <Text style={{ fontSize: 34, fontWeight: "800" }} color={colors.text}>
                {today.day} {today.month}
              </Text>
              <Text variant="body" color={colors.goldSoft}>
                {today.year} AH
              </Text>
            </>
          ) : (
            <Text variant="body" color={colors.textMuted}>
              Couldn't load Hijri date
            </Text>
          )}
        </LinearGradient>

        <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
          UPCOMING EVENTS
        </Text>
        {upcoming.map((e) => (
          <View key={e.name} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
            <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name={e.icon as any} size={20} color={colors.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{e.name}</Text>
              <Text variant="caption" color={colors.textMuted}>
                {e.desc}
              </Text>
            </View>
            {today && (
              <View style={{ alignItems: "flex-end" }}>
                <Text variant="bodyStrong" color={colors.gold}>
                  {e.days === 0 ? "Today" : `~${e.days}d`}
                </Text>
                <Text variant="caption" color={colors.textFaint} style={{ fontSize: 10 }}>
                  {e.days === 0 ? "" : "away"}
                </Text>
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
