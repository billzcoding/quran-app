import { useEffect, useState } from "react";
import { View, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withSequence, withTiming } from "react-native-reanimated";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";

const DHIKR = [
  { ar: "سُبْحَانَ ٱللَّٰه", tr: "SubhanAllah", meaning: "Glory be to Allah" },
  { ar: "ٱلْحَمْدُ لِلَّٰه", tr: "Alhamdulillah", meaning: "All praise is to Allah" },
  { ar: "ٱللَّٰهُ أَكْبَر", tr: "Allahu Akbar", meaning: "Allah is the Greatest" },
  { ar: "لَا إِلَٰهَ إِلَّا ٱللَّٰه", tr: "La ilaha illAllah", meaning: "There is no god but Allah" },
];

const KEY = "qc.tasbih";

export default function Tasbih() {
  const [dhikrIdx, setDhikrIdx] = useState(0);
  const [count, setCount] = useState(0);
  const [sets, setSets] = useState(0);

  const scale = useSharedValue(1);
  const ring = useSharedValue(0);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      if (v) {
        const d = JSON.parse(v);
        setCount(d.count ?? 0);
        setSets(d.sets ?? 0);
        setDhikrIdx(d.dhikrIdx ?? 0);
      }
    });
  }, []);

  const persist = (c: number, s: number, di: number) =>
    AsyncStorage.setItem(KEY, JSON.stringify({ count: c, sets: s, dhikrIdx: di }));

  const tap = () => {
    const next = count + 1;
    let newSets = sets;
    let display = next;
    if (next >= 33) {
      newSets = sets + 1;
      display = 0;
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    setCount(display);
    setSets(newSets);
    persist(display, newSets, dhikrIdx);
    scale.value = withSequence(withTiming(0.94, { duration: 70 }), withSpring(1, { damping: 12 }));
    ring.value = withSequence(withTiming(1, { duration: 120 }), withTiming(0, { duration: 300 }));
  };

  const reset = () => {
    setCount(0);
    setSets(0);
    persist(0, 0, dhikrIdx);
  };

  const cycleDhikr = () => {
    const ni = (dhikrIdx + 1) % DHIKR.length;
    setDhikrIdx(ni);
    persist(count, sets, ni);
  };

  const circleStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const ringStyle = useAnimatedStyle(() => ({ opacity: ring.value, transform: [{ scale: 1 + ring.value * 0.08 }] }));

  const d = DHIKR[dhikrIdx];
  const progress = count / 33;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Tasbih" subtitle="Dhikr counter" rightIcon="refresh" onRightPress={reset} />
      <IslamicPattern color={colors.gold} opacity={0.05} tile={54} />

      <View style={{ flex: 1, alignItems: "center", justifyContent: "space-between", padding: spacing.xl }}>
        {/* Dhikr selector */}
        <Pressable onPress={cycleDhikr} style={{ alignItems: "center", paddingTop: spacing.lg }}>
          <Text style={{ fontFamily: "Amiri", fontSize: 40, lineHeight: 68 }} color={colors.gold} center>
            {d.ar}
          </Text>
          <Text variant="bodyStrong" color={colors.text}>
            {d.tr}
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            {d.meaning} · tap to change
          </Text>
        </Pressable>

        {/* Counter */}
        <Pressable onPress={tap}>
          <Animated.View style={[{ alignItems: "center", justifyContent: "center" }, circleStyle]}>
            <Animated.View
              style={[
                { position: "absolute", width: 240, height: 240, borderRadius: 120, borderWidth: 3, borderColor: colors.mint },
                ringStyle,
              ]}
            />
            <LinearGradient
              colors={gradients.hero}
              style={{
                width: 224,
                height: 224,
                borderRadius: 112,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: colors.glassBorder,
              }}
            >
              <Text style={{ fontSize: 72, lineHeight: 80, fontWeight: "800", textAlign: "center" }} color={colors.text}>
                {count}
              </Text>
              <Text variant="caption" color={colors.goldSoft} style={{ marginTop: 2 }}>
                of 33
              </Text>
            </LinearGradient>
          </Animated.View>
        </Pressable>

        {/* Stats */}
        <View style={{ flexDirection: "row", gap: spacing.md, width: "100%" }}>
          <Stat label="This set" value={`${count}/33`} />
          <Stat label="Completed sets" value={`${sets}`} />
          <Stat label="Total" value={`${sets * 33 + count}`} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
      <Text variant="h2" color={colors.gold}>
        {value}
      </Text>
      <Text variant="caption" color={colors.textMuted} style={{ fontSize: 11 }}>
        {label}
      </Text>
    </View>
  );
}
