import { useEffect, useState, useCallback } from "react";
import { View, FlatList, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, Header, Button } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";

interface Row {
  ayahId: number;
  surahId: number;
  ayah: number;
  surahName: string;
  arabic: string;
  translation: string | null;
}

export default function Bookmarks() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [guest, setGuest] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setGuest(true);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("bookmarks")
      .select("ayah_id, ayahs!inner(surah_id, number_in_surah, text_uthmani, surahs!inner(name_en))")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });

    const ids = (data ?? []).map((r: any) => r.ayah_id);
    const { data: trans } = ids.length
      ? await supabase.from("translations").select("ayah_id, text").in("ayah_id", ids)
      : { data: [] as any[] };
    const tMap = new Map<number, string>();
    (trans ?? []).forEach((t: any) => !tMap.has(t.ayah_id) && tMap.set(t.ayah_id, t.text));

    setRows(
      (data ?? []).map((r: any) => ({
        ayahId: r.ayah_id,
        surahId: r.ayahs.surah_id,
        ayah: r.ayahs.number_in_surah,
        surahName: r.ayahs.surahs?.name_en ?? `Surah ${r.ayahs.surah_id}`,
        arabic: r.ayahs.text_uthmani,
        translation: tMap.get(r.ayah_id) ?? null,
      })),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (ayahId: number) => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    setRows((r) => r.filter((x) => x.ayahId !== ayahId));
    await supabase.from("bookmarks").delete().eq("user_id", userData.user.id).eq("ayah_id", ayahId);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="My Bookmarks" subtitle={rows.length ? `${rows.length} saved` : undefined} />
      {loading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["2xl"] }} />
      ) : guest ? (
        <Empty text="Sign in to save and view bookmarks." cta />
      ) : rows.length === 0 ? (
        <Empty text="No bookmarks yet. Tap the bookmark icon on any ayah in the reader." />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(r) => String(r.ayahId)}
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/surah/${item.surahId}?ayah=${item.ayah}`)}
              style={{ padding: spacing.lg, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text variant="caption" color={colors.gold}>
                  {item.surahName} {item.surahId}:{item.ayah}
                </Text>
                <Pressable onPress={() => remove(item.ayahId)} hitSlop={10}>
                  <Ionicons name="trash-outline" size={18} color={colors.textFaint} />
                </Pressable>
              </View>
              <Text style={{ fontFamily: "Amiri", fontSize: 24, lineHeight: 44, textAlign: "right" }} color={colors.text}>
                {item.arabic}
              </Text>
              {item.translation && (
                <Text variant="body" color={colors.textMuted} style={{ marginTop: 4 }}>
                  {item.translation}
                </Text>
              )}
            </Pressable>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function Empty({ text, cta }: { text: string; cta?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl }}>
      <Ionicons name="bookmark-outline" size={44} color={colors.textFaint} />
      <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
        {text}
      </Text>
      {cta && <Button label="Get started" onPress={() => router.replace("/(onboarding)/welcome")} style={{ marginTop: spacing.lg }} />}
    </View>
  );
}
