import { useEffect, useRef, useState } from "react";
import { View, FlatList, Pressable, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { Audio } from "expo-av";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { useSurah, AyahRow } from "@/features/reader/useSurah";
import { supabase } from "@/lib/supabase";

/**
 * Surah reader — the Phase 2 detail screen. Renders each ayah with Arabic,
 * translation and transliteration; plays recitation; toggles bookmarks.
 * Deep-linkable from chat citations via /surah/2?ayah=255.
 */
export default function SurahScreen() {
  const params = useLocalSearchParams<{ id: string; ayah?: string }>();
  const surahId = Number(params.id);
  const targetAyah = params.ayah ? Number(params.ayah) : null;

  const { meta, ayahs, loading, error } = useSurah(surahId);
  const listRef = useRef<FlatList>(null);

  const [playingId, setPlayingId] = useState<number | null>(null);
  const soundRef = useRef<Audio.Sound | null>(null);
  const [bookmarks, setBookmarks] = useState<Set<number>>(new Set());

  // Load existing bookmarks for this user.
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      supabase
        .from("bookmarks")
        .select("ayah_id")
        .eq("user_id", data.user.id)
        .then(({ data: rows }) =>
          setBookmarks(new Set((rows ?? []).map((r: any) => r.ayah_id))),
        );
    });
  }, []);

  // Scroll to the cited ayah once data is ready.
  useEffect(() => {
    if (!loading && targetAyah && ayahs.length) {
      const index = ayahs.findIndex((a) => a.number_in_surah === targetAyah);
      if (index >= 0) {
        setTimeout(
          () => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.2 }),
          300,
        );
      }
    }
  }, [loading, targetAyah, ayahs]);

  // Clean up audio on unmount.
  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  const togglePlay = async (ayah: AyahRow) => {
    if (!ayah.audioUrl) return;
    try {
      if (playingId === ayah.id) {
        await soundRef.current?.stopAsync();
        await soundRef.current?.unloadAsync();
        soundRef.current = null;
        setPlayingId(null);
        return;
      }
      await soundRef.current?.unloadAsync();
      const { sound } = await Audio.Sound.createAsync(
        { uri: ayah.audioUrl },
        { shouldPlay: true },
      );
      soundRef.current = sound;
      setPlayingId(ayah.id);
      sound.setOnPlaybackStatusUpdate((s) => {
        if (s.isLoaded && s.didJustFinish) {
          setPlayingId(null);
          sound.unloadAsync();
          soundRef.current = null;
        }
      });
    } catch {
      setPlayingId(null);
    }
  };

  const toggleBookmark = async (ayah: AyahRow) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      Alert.alert("Sign in needed", "Create an account to save bookmarks.");
      return;
    }
    const next = new Set(bookmarks);
    if (next.has(ayah.id)) {
      next.delete(ayah.id);
      setBookmarks(next);
      await supabase.from("bookmarks").delete().eq("user_id", data.user.id).eq("ayah_id", ayah.id);
    } else {
      next.add(ayah.id);
      setBookmarks(next);
      await supabase.from("bookmarks").insert({ user_id: data.user.id, ayah_id: ayah.id });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header
        title={meta?.name_en ?? "…"}
        subtitle={meta ? `${meta.name_translation} · ${meta.ayah_count} ayahs` : undefined}
      />

      {loading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["2xl"] }} />
      ) : error ? (
        <Text variant="body" color={colors.danger} center style={{ marginTop: spacing["2xl"] }}>
          {error}
        </Text>
      ) : (
        <FlatList
          ref={listRef}
          data={ayahs}
          keyExtractor={(a) => String(a.id)}
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing["3xl"] }}
          onScrollToIndexFailed={() => {}}
          renderItem={({ item }) => (
            <AyahCard
              ayah={item}
              playing={playingId === item.id}
              bookmarked={bookmarks.has(item.id)}
              highlighted={item.number_in_surah === targetAyah}
              onPlay={() => togglePlay(item)}
              onBookmark={() => toggleBookmark(item)}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

function AyahCard({
  ayah,
  playing,
  bookmarked,
  highlighted,
  onPlay,
  onBookmark,
}: {
  ayah: AyahRow;
  playing: boolean;
  bookmarked: boolean;
  highlighted: boolean;
  onPlay: () => void;
  onBookmark: () => void;
}) {
  return (
    <View
      style={{
        backgroundColor: colors.bgElevated,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: highlighted ? colors.gold : colors.line,
        padding: spacing.lg,
        marginBottom: spacing.md,
      }}
    >
      {/* Top row: ayah number + actions */}
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: spacing.md }}>
        <View
          style={{
            width: 34,
            height: 34,
            borderRadius: radius.full,
            backgroundColor: colors.surface,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text variant="caption" color={colors.gold}>
            {ayah.number_in_surah}
          </Text>
        </View>
        <View style={{ flex: 1 }} />
        {ayah.audioUrl && (
          <Pressable onPress={onPlay} hitSlop={10} style={{ marginRight: spacing.lg }}>
            <Ionicons
              name={playing ? "pause-circle" : "play-circle"}
              size={26}
              color={colors.emeraldSoft}
            />
          </Pressable>
        )}
        <Pressable onPress={onBookmark} hitSlop={10}>
          <Ionicons
            name={bookmarked ? "bookmark" : "bookmark-outline"}
            size={22}
            color={bookmarked ? colors.gold : colors.textMuted}
          />
        </Pressable>
      </View>

      {/* Arabic */}
      <Text
        style={{ fontFamily: "Amiri", fontSize: 28, lineHeight: 52, textAlign: "right" }}
        color={colors.text}
      >
        {ayah.text_uthmani}
      </Text>

      {/* Transliteration */}
      {ayah.transliteration && (
        <Text variant="caption" color={colors.textFaint} style={{ marginTop: spacing.md, fontStyle: "italic" }}>
          {ayah.transliteration}
        </Text>
      )}

      {/* Translation */}
      {ayah.translation && (
        <Text variant="body" color={colors.textMuted} style={{ marginTop: spacing.sm }}>
          {ayah.translation}
        </Text>
      )}
    </View>
  );
}
