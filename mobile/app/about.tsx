import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, Header, Button, IslamicPattern, StarField, Crescent, MosqueSilhouette } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";

const STEPS = [
  { n: "1", title: "Ask", desc: "Type any question about the Qur'an, faith, or life." },
  { n: "2", title: "Get grounded answers", desc: "Every reply is drawn from the Qur'an and cites its verses." },
  { n: "3", title: "Go deeper", desc: "Tap a citation to read it, listen, bookmark, and reflect." },
];

const VALUES = [
  { icon: "shield-checkmark-outline" as const, title: "Theologically careful", desc: "Non-sectarian by default, and never issues rulings — it points you to a qualified scholar." },
  { icon: "book-outline" as const, title: "Always cited", desc: "Answers reference Surah and ayah, so you can verify and learn." },
  { icon: "heart-outline" as const, title: "Made with respect", desc: "Built with adab for the Qur'an and for every person who uses it." },
];

export default function About() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="About" subtitle="Our mission" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero */}
        <View style={{ overflow: "hidden" }}>
          <LinearGradient colors={["#04120D", "#0A3E30", "#12775C"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: spacing.xl, paddingBottom: 72 }}>
            <StarField count={22} />
            <IslamicPattern color={colors.gold} opacity={0.09} tile={50} />
            <Crescent size={54} color={colors.goldSoft} />
            <Text style={{ fontSize: 15, fontWeight: "700" }} color={colors.goldSoft}>
              Faith. Technology. Purpose.
            </Text>
            <Text style={{ fontSize: 34, fontWeight: "800", letterSpacing: -0.5, marginTop: 4 }} color={colors.text}>
              Bringing the Qur'an closer, one question at a time.
            </Text>
          </LinearGradient>
          <MosqueSilhouette color={colors.bg} height={64} />
        </View>

        <View style={{ padding: spacing.lg, gap: spacing.xl }}>
          <Text variant="body" color={colors.textMuted} style={{ fontSize: 16, lineHeight: 25 }}>
            Qur'an Chat helps Muslims explore the Book of Allah with clarity and confidence. Whether you're
            curious, learning, or deepening a lifelong practice, you can ask anything and receive answers
            grounded in the Qur'an — with the verses that back them up.
          </Text>

          {/* How it works */}
          <View>
            <Text variant="caption" color={colors.gold}>
              HOW IT WORKS
            </Text>
            <Text style={{ fontSize: 24, fontWeight: "800" }} color={colors.text}>
              Simple by design
            </Text>
            <View style={{ gap: spacing.md, marginTop: spacing.md }}>
              {STEPS.map((s) => (
                <View key={s.n} style={{ flexDirection: "row", gap: spacing.md, alignItems: "center", padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
                  <LinearGradient colors={gradients.emerald} style={{ width: 40, height: 40, borderRadius: radius.full, alignItems: "center", justifyContent: "center" }}>
                    <Text variant="bodyStrong" color={colors.text}>
                      {s.n}
                    </Text>
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{s.title}</Text>
                    <Text variant="caption" color={colors.textMuted}>
                      {s.desc}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Values */}
          <View>
            <Text variant="caption" color={colors.gold}>
              WHAT WE STAND FOR
            </Text>
            <Text style={{ fontSize: 24, fontWeight: "800" }} color={colors.text}>
              Trust, first
            </Text>
            <View style={{ gap: spacing.md, marginTop: spacing.md }}>
              {VALUES.map((v) => (
                <View key={v.title} style={{ flexDirection: "row", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
                  <Ionicons name={v.icon} size={24} color={colors.gold} />
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{v.title}</Text>
                    <Text variant="caption" color={colors.textMuted} style={{ marginTop: 2 }}>
                      {v.desc}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <Button label="Get started — it's free" onPress={() => router.push("/(onboarding)/quiz")} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
