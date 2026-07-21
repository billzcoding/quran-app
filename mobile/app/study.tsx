import { useEffect, useState } from "react";
import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern, StarField, Skeleton } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { studyTopic, StudyResult } from "@/lib/api";
import { extractCitations } from "@/lib/citations";

export default function Study() {
  const { q, title } = useLocalSearchParams<{ q?: string; title?: string }>();
  const [data, setData] = useState<StudyResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    setError(null);
    studyTopic(String(q))
      .then(setData)
      .catch((e) => setError(e?.message ?? "Couldn't load this study."))
      .finally(() => setLoading(false));
  }, [q]);

  const openRef = (reference: string) => {
    const c = extractCitations(reference)[0];
    if (c) router.push(`/surah/${c.surah}?ayah=${c.ayah}`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title={typeof title === "string" ? title : "Topic Study"} subtitle="Understand it from the Qur'an" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Hero */}
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, overflow: "hidden", padding: spacing.xl }}>
            <StarField count={16} />
            <IslamicPattern color={colors.gold} opacity={0.08} tile={44} />
            <Text variant="caption" color={colors.goldSoft}>
              STUDY
            </Text>
            {loading ? (
              <Skeleton height={30} width="70%" style={{ marginTop: spacing.sm }} />
            ) : (
              <Text style={{ fontSize: 28, fontWeight: "800", letterSpacing: -0.4, marginTop: 4 }} color={colors.text}>
                {data?.title ?? title ?? q}
              </Text>
            )}
          </LinearGradient>
        </View>

        <View style={{ padding: spacing.lg, gap: spacing.lg }}>
          {loading ? (
            <View style={{ gap: spacing.md }}>
              <Skeleton height={16} width="100%" />
              <Skeleton height={16} width="92%" />
              <Skeleton height={90} />
              <Skeleton height={90} />
            </View>
          ) : error ? (
            <View style={{ alignItems: "center", marginTop: spacing.xl }}>
              <Ionicons name="cloud-offline-outline" size={40} color={colors.textFaint} />
              <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
                {error}
              </Text>
            </View>
          ) : data ? (
            <>
              {/* Overview */}
              <Animated.View entering={FadeInDown.duration(400)}>
                <Text variant="body" color={colors.text} style={{ fontSize: 16.5, lineHeight: 26, opacity: 0.95 }}>
                  {data.overview}
                </Text>
              </Animated.View>

              {/* Verses */}
              {data.verses.length > 0 && (
                <View>
                  <Text variant="caption" color={colors.gold} style={{ marginBottom: spacing.sm }}>
                    KEY VERSES
                  </Text>
                  {data.verses.map((v, i) => (
                    <Animated.View key={i} entering={FadeInDown.delay(i * 60).duration(400)} style={{ padding: spacing.lg, marginBottom: spacing.md, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
                      <Pressable onPress={() => openRef(v.reference)} style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
                        <Ionicons name="book-outline" size={13} color={colors.gold} />
                        <Text variant="caption" color={colors.gold}>
                          {v.reference}
                        </Text>
                      </Pressable>
                      <Text variant="body" color={colors.text} style={{ marginTop: spacing.md, fontStyle: "italic", lineHeight: 24 }}>
                        "{v.quote}"
                      </Text>
                      <Text variant="caption" color={colors.textMuted} style={{ marginTop: spacing.sm, lineHeight: 18 }}>
                        {v.insight}
                      </Text>
                    </Animated.View>
                  ))}
                </View>
              )}

              {/* Lessons */}
              {data.lessons.length > 0 && (
                <View style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: spacing.md }}>
                    <Ionicons name="bulb-outline" size={16} color={colors.gold} />
                    <Text variant="caption" color={colors.textMuted}>
                      LESSONS TO CARRY
                    </Text>
                  </View>
                  {data.lessons.map((l, i) => (
                    <View key={i} style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.sm }}>
                      <Text variant="bodyStrong" color={colors.emeraldSoft}>
                        {i + 1}.
                      </Text>
                      <Text variant="body" color={colors.text} style={{ flex: 1, lineHeight: 23 }}>
                        {l}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Ask more */}
              <Pressable
                onPress={() => router.push("/(tabs)/chat")}
                style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingVertical: spacing.lg, borderRadius: radius.full, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bgElevated }}
              >
                <Ionicons name="sparkles" size={16} color={colors.gold} />
                <Text variant="bodyStrong" color={colors.gold}>
                  Ask a follow-up in chat
                </Text>
              </Pressable>
            </>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
