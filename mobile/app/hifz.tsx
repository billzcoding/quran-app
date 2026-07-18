import { useEffect, useState } from "react";
import { View, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { useHifz } from "@/features/hifz/hifz";
import { supabase } from "@/lib/supabase";

interface SurahGroup {
  surahId: number;
  name: string;
  ayahCount: number;
  memorized: number;
  learning: number;
}

export default function Hifz() {
  const { map, loaded } = useHifz();
  const [groups, setGroups] = useState<SurahGroup[]>([]);
  const [loading, setLoading] = useState(true);

  const ids = Object.keys(map).map(Number);

  useEffect(() => {
    if (!loaded) return;
    if (ids.length === 0) {
      setGroups([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    supabase
      .from("ayahs")
      .select("id, surah_id, number_in_surah, surahs!inner(name_en, ayah_count)")
      .in("id", ids)
      .then(({ data }) => {
        const bySurah = new Map<number, SurahGroup>();
        (data ?? []).forEach((a: any) => {
          const g =
            bySurah.get(a.surah_id) ??
            ({ surahId: a.surah_id, name: a.surahs?.name_en ?? `Surah ${a.surah_id}`, ayahCount: a.surahs?.ayah_count ?? 0, memorized: 0, learning: 0 } as SurahGroup);
          if (map[a.id] === "memorized") g.memorized += 1;
          else g.learning += 1;
          bySurah.set(a.surah_id, g);
        });
        setGroups([...bySurah.values()].sort((x, y) => x.surahId - y.surahId));
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, ids.length]);

  const totalMemorized = ids.filter((id) => map[id] === "memorized").length;
  const totalLearning = ids.filter((id) => map[id] === "learning").length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Hifz Tracker" subtitle="Your memorization journey" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Progress hero */}
        <LinearGradient colors={gradients.royal} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, overflow: "hidden", padding: spacing.xl, marginBottom: spacing.lg }}>
          <IslamicPattern color={colors.gold} opacity={0.08} tile={44} />
          <Text variant="caption" color={colors.goldSoft}>
            MEMORIZATION
          </Text>
          <View style={{ flexDirection: "row", gap: spacing.xl, marginTop: spacing.sm }}>
            <Stat value={totalMemorized} label="Memorized" />
            <Stat value={totalLearning} label="Learning" />
            <Stat value={groups.length} label="Surahs" />
          </View>
        </LinearGradient>

        {/* Test button */}
        {groups.length > 0 && (
          <Pressable
            onPress={() => router.push(`/hifz-test?surah=${groups[0].surahId}`)}
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingVertical: spacing.lg, borderRadius: radius.full, backgroundColor: colors.gold, marginBottom: spacing.lg }}
          >
            <Ionicons name="school" size={20} color={colors.bg} />
            <Text variant="bodyStrong" color={colors.bg}>
              Test my memorization
            </Text>
          </Pressable>
        )}

        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xl }} />
        ) : groups.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: spacing.xl }}>
            <Ionicons name="school-outline" size={44} color={colors.textFaint} />
            <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
              Open the reader and tap the graduation-cap icon on an ayah to start tracking your memorization.
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/read")} style={{ marginTop: spacing.lg }}>
              <Text variant="bodyStrong" color={colors.gold}>
                Go to the Qur'an →
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
              BY SURAH
            </Text>
            {groups.map((g, i) => {
              const done = g.memorized;
              const total = g.ayahCount || done + g.learning;
              const pct = total ? Math.min(1, (done + g.learning * 0.5) / total) : 0;
              return (
                <Animated.View key={g.surahId} entering={FadeInDown.delay(i * 50).duration(350)}>
                  <View style={{ padding: spacing.lg, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <View style={{ flex: 1 }}>
                        <Text variant="bodyStrong">{g.name}</Text>
                        <Text variant="caption" color={colors.textMuted}>
                          {g.memorized} memorized · {g.learning} learning · of {total}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => router.push(`/hifz-test?surah=${g.surahId}`)}
                        style={{ flexDirection: "row", alignItems: "center", gap: 4, paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}
                      >
                        <Ionicons name="help-circle-outline" size={14} color={colors.gold} />
                        <Text variant="caption" color={colors.gold}>
                          Test
                        </Text>
                      </Pressable>
                    </View>
                    {/* progress bar */}
                    <View style={{ height: 6, borderRadius: 3, backgroundColor: colors.surface, marginTop: spacing.md, overflow: "hidden" }}>
                      <View style={{ height: 6, width: `${pct * 100}%`, borderRadius: 3, backgroundColor: colors.gold }} />
                    </View>
                    <Pressable onPress={() => router.push(`/surah/${g.surahId}`)} style={{ marginTop: spacing.sm }}>
                      <Text variant="caption" color={colors.emeraldSoft}>
                        Review in reader →
                      </Text>
                    </Pressable>
                  </View>
                </Animated.View>
              );
            })}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View>
      <Text style={{ fontSize: 32, fontWeight: "800" }} color={colors.text}>
        {value}
      </Text>
      <Text variant="caption" color={colors.goldSoft}>
        {label}
      </Text>
    </View>
  );
}
