import { useEffect, useState } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, Card, Screen, Skeleton } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";

interface Surah {
  id: number;
  name_ar: string;
  name_en: string;
  name_translation: string | null;
  ayah_count: number;
}

/**
 * Qur'an reader — surah index. Reads from Supabase once the seed has run.
 * Tapping a surah (Phase 2 detail screen) opens the ayah view.
 * Falls back to a helpful empty state if the DB hasn't been seeded yet.
 */
export default function Read() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("surahs")
      .select("id, name_ar, name_en, name_translation, ayah_count")
      .order("id")
      .then(({ data }) => {
        setSurahs(data ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <Screen scroll padded>
      <View style={{ paddingTop: spacing.lg, marginBottom: spacing.lg }}>
        <Text variant="h1">The Qur'an</Text>
        <Text variant="caption" color={colors.textMuted}>
          114 surahs · 6,236 ayahs
        </Text>
      </View>

      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                padding: spacing.lg,
                borderRadius: radius.lg,
                backgroundColor: colors.bgElevated,
                borderWidth: 1,
                borderColor: colors.line,
              }}
            >
              <Skeleton height={40} width={40} round={radius.md} />
              <View style={{ flex: 1, gap: 6 }}>
                <Skeleton height={15} width="55%" />
                <Skeleton height={12} width="35%" />
              </View>
            </View>
          ))}
        </View>
      ) : surahs.length === 0 ? (
        <Card>
          <Text variant="bodyStrong">No surahs loaded yet</Text>
          <Text variant="body" color={colors.textMuted} style={{ marginTop: spacing.xs }}>
            Run the content pipeline to seed the Qur'an:
            {"\n"}cd scripts && npm run seed
          </Text>
        </Card>
      ) : (
        surahs.map((s) => (
          <Card
            key={s.id}
            onPress={() => router.push(`/surah/${s.id}`)}
            style={{ marginBottom: spacing.sm, flexDirection: "row", alignItems: "center", gap: spacing.md }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: radius.md,
                backgroundColor: colors.surface,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text variant="caption" color={colors.gold}>
                {s.id}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">{s.name_en}</Text>
              <Text variant="caption" color={colors.textMuted}>
                {s.name_translation} · {s.ayah_count} ayahs
              </Text>
            </View>
            <Text style={{ fontFamily: "Amiri", fontSize: 24 }} color={colors.gold}>
              {s.name_ar}
            </Text>
          </Card>
        ))
      )}
    </Screen>
  );
}
