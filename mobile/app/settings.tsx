import { useEffect } from "react";
import { View, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { useSettings, RECITERS, TRANSLATIONS } from "@/store/useSettings";
import { supabase } from "@/lib/supabase";

export default function Settings() {
  const { reciterId, translationEdition, setReciter, setTranslation, hydrate, hydrated } = useSettings();

  useEffect(() => {
    if (!hydrated) hydrate();
  }, [hydrated]);

  const syncProfile = async (patch: Record<string, string>) => {
    const { data } = await supabase.auth.getUser();
    if (data.user) await supabase.from("profiles").update(patch).eq("id", data.user.id);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Translation & Reciter" subtitle="Personalize your experience" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Section title="TRANSLATION">
          {TRANSLATIONS.map((t) => (
            <Row
              key={t.id}
              label={t.name}
              active={translationEdition === t.id}
              onPress={() => {
                setTranslation(t.id);
                syncProfile({ translation_id: t.id });
              }}
            />
          ))}
        </Section>

        <Section title="RECITER">
          {RECITERS.map((r) => (
            <Row
              key={r.id}
              label={r.name}
              active={reciterId === r.id}
              onPress={() => {
                setReciter(r.id);
                syncProfile({ reciter_id: r.id });
              }}
            />
          ))}
        </Section>

        <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="information-circle-outline" size={18} color={colors.gold} />
          <Text variant="caption" color={colors.textMuted} style={{ flex: 1 }}>
            Your reciter choice is used by the surah player. Preferences are saved on this device (and your account when signed in).
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: spacing.xl }}>
      <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
        {title}
      </Text>
      <View style={{ gap: spacing.sm }}>{children}</View>
    </View>
  );
}

function Row({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: spacing.lg,
        borderRadius: radius.lg,
        backgroundColor: active ? colors.surface : colors.bgElevated,
        borderWidth: 1,
        borderColor: active ? colors.gold : colors.line,
      }}
    >
      <Text variant="bodyStrong" color={active ? colors.gold : colors.text}>
        {label}
      </Text>
      <Ionicons name={active ? "radio-button-on" : "radio-button-off"} size={20} color={active ? colors.gold : colors.textFaint} />
    </Pressable>
  );
}
