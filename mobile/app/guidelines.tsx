import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Text, Header, IslamicPattern, Crescent } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";

const RULES: { icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { icon: "heart-outline", title: "Speak with adab", body: "Treat every member with respect and good manners, as the Prophet ﷺ taught. Kind words are charity." },
  { icon: "shield-checkmark-outline", title: "Stay beneficial", body: "Share what benefits others — reflections, verses, questions, and encouragement. Keep it relevant to faith and learning." },
  { icon: "hand-left-outline", title: "No harm or hate", body: "No insults, harassment, hate speech, or attacks on people, sects, or beliefs. Disagree gently and sincerely." },
  { icon: "book-outline", title: "Be careful with knowledge", body: "Don't present personal opinion as a ruling. For fatwas and personal matters, point people to qualified scholars." },
  { icon: "eye-off-outline", title: "Protect privacy", body: "Don't share others' private information or messages. Honour trust — it is an amanah." },
  { icon: "close-circle-outline", title: "No spam or promotion", body: "No spam, scams, or self-promotion unrelated to the community's purpose." },
  { icon: "flag-outline", title: "Report, don't retaliate", body: "If something breaks these guidelines, report it and step back. Let's keep this a safe, uplifting space." },
];

export default function Guidelines() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Community Guidelines" subtitle="How we treat one another" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, overflow: "hidden", padding: spacing.xl }}>
            <IslamicPattern color={colors.gold} opacity={0.08} tile={44} />
            <Crescent size={44} color={colors.goldSoft} />
            <Text style={{ fontSize: 24, fontWeight: "800", marginTop: spacing.sm }} color={colors.text}>
              A community built on respect
            </Text>
            <Text variant="body" color={colors.goldSoft} style={{ marginTop: spacing.xs }}>
              "The believers are but brothers." — Al-Hujurat 49:10
            </Text>
          </LinearGradient>
        </View>

        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          {RULES.map((r, i) => (
            <View key={r.title} style={{ flexDirection: "row", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
              <View style={{ width: 40, height: 40, borderRadius: radius.full, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name={r.icon} size={20} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">
                  {i + 1}. {r.title}
                </Text>
                <Text variant="caption" color={colors.textMuted} style={{ marginTop: 3, lineHeight: 18 }}>
                  {r.body}
                </Text>
              </View>
            </View>
          ))}
          <Text variant="caption" color={colors.textFaint} center style={{ marginTop: spacing.md }}>
            Repeated or serious violations may lead to removal from the community.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
