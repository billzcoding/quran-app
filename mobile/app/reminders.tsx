import { useEffect, useState } from "react";
import { View, ScrollView, Pressable, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";

const KEY = "qc.reminders";
const OPTIONS = [
  { id: "ayah", label: "Daily ayah", desc: "A verse each morning", icon: "sunny-outline" },
  { id: "prayer", label: "Prayer reminders", desc: "Before each salah", icon: "compass-outline" },
  { id: "streak", label: "Streak nudge", desc: "Keep your streak alive", icon: "flame-outline" },
  { id: "dhikr", label: "Evening dhikr", desc: "A gentle reminder to remember Allah", icon: "moon-outline" },
];

export default function Reminders() {
  const [on, setOn] = useState<Record<string, boolean>>({});

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && setOn(JSON.parse(v)));
  }, []);

  const toggle = (id: string) => {
    const next = { ...on, [id]: !on[id] };
    setOn(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next));
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Reminders" subtitle="Gentle nudges throughout your day" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40, gap: spacing.sm }}>
        {OPTIONS.map((o) => {
          const active = !!on[o.id];
          return (
            <Pressable
              key={o.id}
              onPress={() => toggle(o.id)}
              style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}
            >
              <Ionicons name={o.icon as any} size={22} color={active ? colors.gold : colors.emeraldSoft} />
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">{o.label}</Text>
                <Text variant="caption" color={colors.textMuted}>
                  {o.desc}
                </Text>
              </View>
              {/* simple switch */}
              <View style={{ width: 46, height: 28, borderRadius: 14, padding: 3, backgroundColor: active ? colors.emerald : colors.surface, justifyContent: "center" }}>
                <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: active ? colors.bg : colors.textFaint, alignSelf: active ? "flex-end" : "flex-start" }} />
              </View>
            </Pressable>
          );
        })}

        <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="information-circle-outline" size={18} color={colors.gold} />
          <Text variant="caption" color={colors.textMuted} style={{ flex: 1 }}>
            Push notifications are delivered in the installed iOS/Android app. Your choices here are saved and will apply once notifications are enabled on device.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
