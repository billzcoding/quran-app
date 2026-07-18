import { useState } from "react";
import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, Header, Button, IslamicPattern, StarField, Crescent } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";

const PLANS = [
  { id: "weekly", label: "Weekly", price: "$2.99", per: "/week" },
  { id: "yearly", label: "Yearly", price: "$39.99", per: "/year", badge: "Best value" },
  { id: "monthly", label: "Monthly", price: "$8.99", per: "/month" },
];

const PREMIUM = [
  "Unlimited AI conversations",
  "Every translation & reciter",
  "Full-surah continuous audio",
  "Offline reading",
  "Support the mission",
];

const FREE = ["AI chat", "Full Qur'an + audio", "Prayer times & Qibla", "Daily ayah & reflections"];

export default function Offers() {
  const [plan, setPlan] = useState("yearly");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Premium" subtitle="Support the mission" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero */}
        <LinearGradient colors={gradients.goldGlow} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: spacing.xl, paddingBottom: spacing["2xl"], alignItems: "center" }}>
          <StarField count={20} color={colors.cream} />
          <IslamicPattern color={colors.bg} opacity={0.08} tile={46} />
          <Crescent size={54} color={colors.bg} />
          <Text style={{ fontSize: 30, fontWeight: "800", letterSpacing: -0.4, marginTop: spacing.sm }} color={colors.bg} center>
            Qur'an Chat Premium
          </Text>
          <Text variant="body" color={colors.bg} center style={{ opacity: 0.85, marginTop: 4 }}>
            Start with a 7-day free trial. Cancel anytime.
          </Text>
        </LinearGradient>

        <View style={{ padding: spacing.lg, gap: spacing.lg }}>
          {/* Plan picker */}
          <View style={{ gap: spacing.md }}>
            {PLANS.map((p) => {
              const active = plan === p.id;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => setPlan(p.id)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.md,
                    padding: spacing.lg,
                    borderRadius: radius.lg,
                    borderWidth: 1.5,
                    borderColor: active ? colors.gold : colors.line,
                    backgroundColor: active ? colors.surface : colors.bgElevated,
                  }}
                >
                  <Ionicons name={active ? "radio-button-on" : "radio-button-off"} size={22} color={active ? colors.gold : colors.textFaint} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
                      <Text variant="bodyStrong">{p.label}</Text>
                      {p.badge && (
                        <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.emeraldDeep }}>
                          <Text variant="caption" color={colors.goldSoft} style={{ fontSize: 10 }}>
                            {p.badge}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                  <Text variant="bodyStrong" color={colors.gold}>
                    {p.price}
                    <Text variant="caption" color={colors.textMuted}>
                      {p.per}
                    </Text>
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Button label="Start 7-day free trial" onPress={() => router.push("/(onboarding)/quiz")} />
          <Text variant="caption" color={colors.textFaint} center>
            All proceeds support running and growing the app.
          </Text>

          {/* Comparison */}
          <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.sm }}>
            <PlanCard title="Free" items={FREE} tint={colors.textMuted} />
            <PlanCard title="Premium" items={PREMIUM} tint={colors.gold} highlight />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PlanCard({ title, items, tint, highlight }: { title: string; items: string[]; tint: string; highlight?: boolean }) {
  return (
    <View style={{ flex: 1, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: highlight ? colors.gold : colors.line }}>
      <Text variant="bodyStrong" color={tint} style={{ marginBottom: spacing.md }}>
        {title}
      </Text>
      <View style={{ gap: spacing.sm }}>
        {items.map((it) => (
          <View key={it} style={{ flexDirection: "row", gap: 6 }}>
            <Ionicons name="checkmark" size={15} color={highlight ? colors.gold : colors.emeraldSoft} />
            <Text variant="caption" color={colors.text} style={{ flex: 1 }}>
              {it}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
