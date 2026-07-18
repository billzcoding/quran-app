import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, Card, Screen } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";

// Each theme maps to an English keyword the Ayah Finder searches for.
const THEMES = [
  { name: "Patience", ar: "الصبر", icon: "hourglass-outline" as const, q: "patient" },
  { name: "Gratitude", ar: "الشكر", icon: "heart-outline" as const, q: "grateful" },
  { name: "Repentance", ar: "التوبة", icon: "refresh-outline" as const, q: "repent" },
  { name: "Anxiety", ar: "القلق", icon: "cloud-outline" as const, q: "fear" },
  { name: "Family", ar: "الأسرة", icon: "people-outline" as const, q: "parents" },
  { name: "Prayer", ar: "الصلاة", icon: "moon-outline" as const, q: "prayer" },
];

const TOOLS = [
  { name: "Prayer Times", desc: "Salah & Qibla", icon: "compass-outline" as const, route: "/prayer" },
  { name: "Ayah Finder", desc: "Search by topic or word", icon: "search-outline" as const, route: "/finder" },
  { name: "Prophets", desc: "Stories & lessons", icon: "star-outline" as const, route: "/prophets" },
  { name: "Quiz", desc: "Test your knowledge", icon: "game-controller-outline" as const, route: "/trivia" },
] as { name: string; desc: string; icon: keyof typeof Ionicons.glyphMap; route?: string }[];

/**
 * Explore — discovery surface (themes, prophets, finder, quiz, prayer times).
 * These are Tier-2 features; wired up in later phases. Grid layout is real.
 */
export default function Explore() {
  return (
    <Screen scroll padded>
      <View style={{ paddingTop: spacing.lg, marginBottom: spacing.lg }}>
        <Text variant="h1">Explore</Text>
        <Text variant="caption" color={colors.textMuted}>
          Discover the Qur'an by theme and tool
        </Text>
      </View>

      <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
        TOOLS
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
        {TOOLS.map((t) => (
          <Card
            key={t.name}
            onPress={t.route ? () => router.push(t.route as any) : undefined}
            style={{ width: "47%" }}
          >
            <Ionicons name={t.icon} size={24} color={colors.gold} />
            <Text variant="bodyStrong" style={{ marginTop: spacing.sm }}>
              {t.name}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              {t.desc}
            </Text>
          </Card>
        ))}
      </View>

      <Text variant="caption" color={colors.textMuted} style={{ marginTop: spacing.xl, marginBottom: spacing.sm }}>
        THEMES
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
        {THEMES.map((t) => (
          <Card
            key={t.name}
            onPress={() => router.push(`/finder?q=${t.q}`)}
            style={{
              width: "47%",
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.full,
                backgroundColor: colors.surface,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name={t.icon} size={18} color={colors.emeraldSoft} />
            </View>
            <View>
              <Text variant="bodyStrong">{t.name}</Text>
              <Text style={{ fontFamily: "Amiri", fontSize: 16 }} color={colors.textMuted}>
                {t.ar}
              </Text>
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  );
}
