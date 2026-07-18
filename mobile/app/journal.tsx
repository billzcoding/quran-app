import { useEffect, useState, useCallback } from "react";
import { View, ScrollView, TextInput, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, Button } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";

interface Entry {
  id: number;
  type: "reflection" | "dua";
  content: string;
  created_at: string;
}

export default function Journal() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [guest, setGuest] = useState(false);
  const [type, setType] = useState<"reflection" | "dua">("reflection");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) {
      setGuest(true);
      setLoading(false);
      return;
    }
    const { data } = await supabase
      .from("journal")
      .select("id, type, content, created_at")
      .eq("user_id", userData.user.id)
      .order("created_at", { ascending: false });
    setEntries((data as Entry[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async () => {
    if (!text.trim()) return;
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;
    setSaving(true);
    const { data } = await supabase
      .from("journal")
      .insert({ user_id: userData.user.id, type, content: text.trim() })
      .select("id, type, content, created_at")
      .single();
    if (data) setEntries((e) => [data as Entry, ...e]);
    setText("");
    setSaving(false);
  };

  const del = async (id: number) => {
    setEntries((e) => e.filter((x) => x.id !== id));
    await supabase.from("journal").delete().eq("id", id);
  };

  if (guest) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Journal & Du'as" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl }}>
          <Ionicons name="journal-outline" size={44} color={colors.textFaint} />
          <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
            Sign in to keep a private journal of reflections and du'as.
          </Text>
          <Button label="Get started" onPress={() => router.replace("/(onboarding)/welcome")} style={{ marginTop: spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Journal & Du'as" subtitle="Your private space" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Composer */}
        <View style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, marginBottom: spacing.lg }}>
          <View style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.md }}>
            {(["reflection", "dua"] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => setType(t)}
                style={{ paddingHorizontal: spacing.lg, paddingVertical: 6, borderRadius: radius.full, backgroundColor: type === t ? colors.emerald : colors.surface }}
              >
                <Text variant="caption" color={type === t ? colors.bg : colors.textMuted}>
                  {t === "reflection" ? "Reflection" : "Du'a"}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={type === "reflection" ? "What's on your heart today?" : "Write a du'a…"}
            placeholderTextColor={colors.textFaint}
            multiline
            style={{ minHeight: 80, color: colors.text, fontSize: 16, textAlignVertical: "top" }}
          />
          <Button label="Save" loading={saving} onPress={add} style={{ marginTop: spacing.sm }} />
        </View>

        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xl }} />
        ) : entries.length === 0 ? (
          <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.xl }}>
            No entries yet — write your first reflection above.
          </Text>
        ) : (
          entries.map((e, i) => (
            <Animated.View key={e.id} entering={FadeInDown.delay(i * 40).duration(300)} style={{ padding: spacing.lg, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                <Text variant="caption" color={colors.gold}>
                  {e.type === "dua" ? "DU'A" : "REFLECTION"} · {new Date(e.created_at).toLocaleDateString()}
                </Text>
                <Pressable onPress={() => del(e.id)} hitSlop={10}>
                  <Ionicons name="trash-outline" size={16} color={colors.textFaint} />
                </Pressable>
              </View>
              <Text variant="body" color={colors.text}>
                {e.content}
              </Text>
            </Animated.View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
