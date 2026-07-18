import { useEffect, useState } from "react";
import { View, Alert, Platform, ScrollView, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text, Card, Button } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";
import { signOut } from "@/lib/auth";
import { useAppStore } from "@/store/useAppStore";
import { useStreak } from "@/features/streak/useStreak";

const ROWS: { icon: keyof typeof Ionicons.glyphMap; label: string; route: string }[] = [
  { icon: "bookmark-outline", label: "My bookmarks", route: "/bookmarks" },
  { icon: "journal-outline", label: "Journal & du'as", route: "/journal" },
  { icon: "business-outline", label: "Nearby mosques", route: "/mosques" },
  { icon: "calendar-outline", label: "Islamic calendar", route: "/hijri" },
  { icon: "language-outline", label: "Translation & reciter", route: "/settings" },
  { icon: "notifications-outline", label: "Reminders", route: "/reminders" },
  { icon: "information-circle-outline", label: "About", route: "/about" },
];

export default function Profile() {
  const [email, setEmail] = useState<string | null>(null);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const resetOnboarding = useAppStore((s) => s.resetOnboarding);
  const streak = useStreak();

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      setEmail(data.user?.email ?? null);
      if (data.user) {
        const { count } = await supabase
          .from("bookmarks")
          .select("*", { count: "exact", head: true })
          .eq("user_id", data.user.id);
        setBookmarkCount(count ?? 0);
      }
    });
  }, []);

  const handleSignOut = async () => {
    const confirmed =
      Platform.OS === "web"
        ? typeof window !== "undefined" && window.confirm("Sign out? You can sign back in anytime.")
        : await new Promise<boolean>((resolve) =>
            Alert.alert("Sign out?", "You can sign back in anytime.", [
              { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
              { text: "Sign out", style: "destructive", onPress: () => resolve(true) },
            ]),
          );
    if (!confirmed) return;
    try {
      await signOut();
    } catch {}
    await resetOnboarding();
    router.replace("/(onboarding)/welcome");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        <Text variant="h1" style={{ marginBottom: spacing.lg }}>
          Profile
        </Text>

        <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
          <View style={{ width: 56, height: 56, borderRadius: radius.full, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="person" size={26} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">{email ?? "Guest"}</Text>
            <Text variant="caption" color={colors.textMuted}>
              {email ? "Signed in" : "Not signed in"}
            </Text>
          </View>
        </Card>

        <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.md }}>
          <Card style={{ flex: 1, alignItems: "center" }}>
            <Text variant="h1" color={colors.gold}>
              {streak}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              Day streak
            </Text>
          </Card>
          <Card style={{ flex: 1, alignItems: "center" }}>
            <Text variant="h1" color={colors.gold}>
              {bookmarkCount}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              Bookmarks
            </Text>
          </Card>
        </View>

        <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
          {ROWS.map((row) => (
            <Pressable
              key={row.label}
              onPress={() => router.push(row.route as any)}
              style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}
            >
              <Ionicons name={row.icon} size={22} color={colors.emeraldSoft} />
              <Text variant="body" style={{ flex: 1 }}>
                {row.label}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </Pressable>
          ))}
        </View>

        <Button label="Sign out" variant="secondary" onPress={handleSignOut} style={{ marginTop: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}
