import { useEffect, useState } from "react";
import { View, Alert, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text, Card, Button, Screen } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";
import { signOut } from "@/lib/auth";
import { useAppStore } from "@/store/useAppStore";

/**
 * Profile — account, streak, bookmarks, settings.
 * Streak/bookmark counts come from Supabase once seeded & used.
 */
export default function Profile() {
  const [email, setEmail] = useState<string | null>(null);
  const resetOnboarding = useAppStore((s) => s.resetOnboarding);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  const handleSignOut = async () => {
    // Cross-platform confirm: Alert.alert is a no-op on react-native-web, so use
    // window.confirm on web and Alert on native.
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
    } catch {
      /* ignore — may be a guest session */
    }
    await resetOnboarding();
    router.replace("/(onboarding)/welcome");
  };

  return (
    <Screen scroll padded>
      <View style={{ paddingTop: spacing.lg, marginBottom: spacing.lg }}>
        <Text variant="h1">Profile</Text>
      </View>

      <Card style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: radius.full,
            backgroundColor: colors.surface,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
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
            0
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            Day streak
          </Text>
        </Card>
        <Card style={{ flex: 1, alignItems: "center" }}>
          <Text variant="h1" color={colors.gold}>
            0
          </Text>
          <Text variant="caption" color={colors.textMuted}>
            Bookmarks
          </Text>
        </Card>
      </View>

      {[
        { icon: "bookmark-outline", label: "My bookmarks" },
        { icon: "journal-outline", label: "Journal & du'as" },
        { icon: "language-outline", label: "Translation & reciter" },
        { icon: "notifications-outline", label: "Reminders" },
        { icon: "information-circle-outline", label: "About" },
      ].map((row) => (
        <Card
          key={row.label}
          style={{ marginTop: spacing.sm, flexDirection: "row", alignItems: "center", gap: spacing.md }}
        >
          <Ionicons name={row.icon as any} size={22} color={colors.emeraldSoft} />
          <Text variant="body" style={{ flex: 1 }}>
            {row.label}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
        </Card>
      ))}

      <Button
        label="Sign out"
        variant="secondary"
        onPress={handleSignOut}
        style={{ marginTop: spacing.xl }}
      />
    </Screen>
  );
}
