import { useEffect, useRef, useState, useCallback } from "react";
import { View, FlatList, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Audio } from "expo-av";
import * as Speech from "expo-speech";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { useSurah, AyahRow } from "@/features/reader/useSurah";
import { splitBismillah, BISMILLAH_AR } from "@/features/reader/bismillah";

type Mode = "recite" | "translate";

/**
 * Full-surah player. Two modes:
 *  • Recitation — plays each ayah's audio continuously.
 *  • Recite + Translation — after each ayah's recitation, the English
 *    translation is spoken aloud (TTS), then it advances to the next ayah.
 */
export default function Player() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const surahId = Number(id);
  const { meta, ayahs, loading } = useSurah(surahId);

  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [mode, setMode] = useState<Mode>("recite");
  const soundRef = useRef<Audio.Sound | null>(null);
  const modeRef = useRef<Mode>(mode);
  const listRef = useRef<FlatList>(null);
  modeRef.current = mode;

  useEffect(() => {
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true }).catch(() => {});
    return () => {
      soundRef.current?.unloadAsync();
      Speech.stop();
    };
  }, []);

  const scrollTo = (i: number) =>
    listRef.current?.scrollToIndex({ index: i, animated: true, viewPosition: 0.4 });

  const stopAll = async () => {
    Speech.stop();
    await soundRef.current?.stopAsync().catch(() => {});
    await soundRef.current?.unloadAsync().catch(() => {});
    soundRef.current = null;
  };

  const playIndex = useCallback(
    async (i: number) => {
      if (i < 0 || i >= ayahs.length) {
        setPlaying(false);
        return;
      }
      setIdx(i);
      scrollTo(i);
      setPlaying(true);
      await stopAll();

      const ayah = ayahs[i];
      const advance = () => {
        if (i + 1 < ayahs.length) playIndex(i + 1);
        else setPlaying(false);
      };
      const afterAudio = () => {
        if (modeRef.current === "translate" && ayah.translation) {
          Speech.speak(ayah.translation, { language: "en-US", onDone: advance, onStopped: () => {} });
        } else {
          advance();
        }
      };

      if (!ayah.audioUrl) {
        afterAudio();
        return;
      }
      try {
        const { sound } = await Audio.Sound.createAsync({ uri: ayah.audioUrl }, { shouldPlay: true });
        soundRef.current = sound;
        sound.setOnPlaybackStatusUpdate((s) => {
          if (s.isLoaded && s.didJustFinish) {
            sound.unloadAsync();
            afterAudio();
          }
        });
      } catch {
        afterAudio();
      }
    },
    [ayahs],
  );

  const toggle = async () => {
    if (playing) {
      setPlaying(false);
      Speech.stop();
      await soundRef.current?.pauseAsync().catch(() => {});
    } else {
      // resume current if loaded, else start
      if (soundRef.current) {
        setPlaying(true);
        await soundRef.current.playAsync().catch(() => playIndex(idx));
      } else {
        playIndex(idx);
      }
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title={meta?.name_en ?? "Player"} subtitle={meta ? `${meta.name_translation} · ${meta.ayah_count} ayahs` : undefined} />

      {/* Mode toggle */}
      <View style={{ flexDirection: "row", gap: spacing.sm, padding: spacing.lg }}>
        {(["recite", "translate"] as Mode[]).map((m) => (
          <Pressable
            key={m}
            onPress={() => setMode(m)}
            style={{ flex: 1, alignItems: "center", paddingVertical: spacing.md, borderRadius: radius.full, backgroundColor: mode === m ? colors.emerald : colors.bgElevated, borderWidth: 1, borderColor: mode === m ? colors.emerald : colors.line }}
          >
            <Text variant="bodyStrong" color={mode === m ? colors.bg : colors.textMuted} style={{ fontSize: 14 }}>
              {m === "recite" ? "Recitation" : "Recite + Translation"}
            </Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        ref={listRef}
        data={ayahs}
        keyExtractor={(a) => String(a.id)}
        contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: 160 }}
        onScrollToIndexFailed={() => {}}
        renderItem={({ item, index }) => {
          const { hasBismillah, text: arabicText } = splitBismillah(surahId, item.number_in_surah, item.text_uthmani);
          return (
          <Pressable
            onPress={() => playIndex(index)}
            style={{
              padding: spacing.lg,
              marginBottom: spacing.md,
              borderRadius: radius.lg,
              backgroundColor: index === idx ? colors.surface : colors.bgElevated,
              borderWidth: 1,
              borderColor: index === idx && playing ? colors.gold : colors.line,
            }}
          >
            {hasBismillah && (
              <Text style={{ fontFamily: "Amiri", fontSize: 22, lineHeight: 42, textAlign: "center", marginBottom: 6 }} color={colors.goldSoft}>
                {BISMILLAH_AR}
              </Text>
            )}
            <Text variant="caption" color={colors.gold}>
              {surahId}:{item.number_in_surah}
            </Text>
            <Text style={{ fontFamily: "Amiri", fontSize: 26, lineHeight: 48, textAlign: "right" }} color={colors.text}>
              {arabicText}
            </Text>
            {item.translation && (
              <Text variant="body" color={colors.textMuted} style={{ marginTop: 4 }}>
                {item.translation}
              </Text>
            )}
          </Pressable>
          );
        }}
      />

      {/* Transport bar */}
      <LinearGradient colors={["rgba(7,19,15,0)", colors.bg]} style={{ position: "absolute", bottom: 0, left: 0, right: 0, paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing["2xl"] }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.xl }}>
          <Pressable onPress={() => playIndex(Math.max(0, idx - 1))} hitSlop={10}>
            <Ionicons name="play-skip-back" size={28} color={colors.text} />
          </Pressable>
          <Pressable onPress={toggle}>
            <LinearGradient colors={gradients.hero} style={{ width: 72, height: 72, borderRadius: 36, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.glassBorder }}>
              <Ionicons name={playing ? "pause" : "play"} size={32} color={colors.text} />
            </LinearGradient>
          </Pressable>
          <Pressable onPress={() => playIndex(Math.min(ayahs.length - 1, idx + 1))} hitSlop={10}>
            <Ionicons name="play-skip-forward" size={28} color={colors.text} />
          </Pressable>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}
