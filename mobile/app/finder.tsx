import { useEffect, useState, useCallback } from "react";
import { View, TextInput, FlatList, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";

interface Result {
  surahId: number;
  ayah: number;
  surahName: string;
  text: string;
}

const SUGGESTIONS = ["patience", "mercy", "fear", "gratitude", "forgiveness", "guidance"];

/**
 * Ayah Finder — keyword search across the translations. Runs client-side against
 * Supabase (public-read), so it needs no backend. Also the target for the
 * Explore theme cards (which pass a preset ?q=).
 */
export default function Finder() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(typeof q === "string" ? q : "");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const run = useCallback(async (term: string) => {
    const t = term.trim();
    if (!t) return;
    setLoading(true);
    setSearched(true);
    try {
      const { data } = await supabase
        .from("translations")
        .select("text, ayahs!inner(surah_id, number_in_surah, surahs!inner(name_en))")
        .ilike("text", `%${t}%`)
        .limit(30);

      const rows: Result[] = (data ?? []).map((r: any) => ({
        surahId: r.ayahs.surah_id,
        ayah: r.ayahs.number_in_surah,
        surahName: r.ayahs.surahs?.name_en ?? `Surah ${r.ayahs.surah_id}`,
        text: r.text,
      }));
      setResults(rows);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof q === "string" && q.trim()) run(q);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Ayah Finder" subtitle="Search the Qur'an by topic or word" />

      <View style={{ padding: spacing.lg }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            backgroundColor: colors.bgElevated,
            borderRadius: radius.full,
            borderWidth: 1,
            borderColor: colors.line,
            paddingHorizontal: spacing.lg,
          }}
        >
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => run(query)}
            placeholder="e.g. patience, mercy, fear…"
            placeholderTextColor={colors.textFaint}
            returnKeyType="search"
            autoFocus
            style={{ flex: 1, height: 48, color: colors.text, fontSize: 16 }}
          />
          {query.length > 0 && (
            <Pressable onPress={() => run(query)} hitSlop={8}>
              <Ionicons name="arrow-forward-circle" size={26} color={colors.emerald} />
            </Pressable>
          )}
        </View>

        {!searched && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.lg }}>
            {SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                onPress={() => {
                  setQuery(s);
                  run(s);
                }}
                style={{
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.full,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <Text variant="caption" color={colors.gold}>
                  {s}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xl }} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(r, i) => `${r.surahId}:${r.ayah}:${i}`}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing["3xl"] }}
          ListEmptyComponent={
            searched ? (
              <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.xl }}>
                No verses matched. Try another word.
              </Text>
            ) : null
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/surah/${item.surahId}?ayah=${item.ayah}`)}
              style={{
                padding: spacing.lg,
                marginBottom: spacing.sm,
                borderRadius: radius.lg,
                backgroundColor: colors.bgElevated,
                borderWidth: 1,
                borderColor: colors.line,
              }}
            >
              <Text variant="caption" color={colors.gold}>
                {item.surahName} {item.surahId}:{item.ayah}
              </Text>
              <Text variant="body" color={colors.text} style={{ marginTop: spacing.xs }}>
                {item.text}
              </Text>
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}
