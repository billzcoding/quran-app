import { useCallback, useState } from "react";
import { View, Alert, Platform, ScrollView, Pressable, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { Text, Button, IslamicPattern, StarField } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { supabase } from "@/lib/supabase";
import { signOut } from "@/lib/auth";
import { useAppStore } from "@/store/useAppStore";
import { useStreak } from "@/features/streak/useStreak";
import { getMyProfile } from "@/features/community/api";

type IconName = keyof typeof Ionicons.glyphMap;
interface Row {
  icon: IconName;
  label: string;
  route: string;
  tint: string;
}

const SECTIONS: { title: string; rows: Row[] }[] = [
  {
    title: "COMMUNITY",
    rows: [
      { icon: "newspaper-outline", label: "Feed", route: "/feed", tint: colors.gold },
      { icon: "people-outline", label: "Find people", route: "/community", tint: colors.mint },
      { icon: "chatbubbles-outline", label: "Messages", route: "/messages", tint: colors.emeraldSoft },
      { icon: "notifications-outline", label: "Notifications", route: "/notifications", tint: colors.goldSoft },
      { icon: "id-card-outline", label: "My community profile", route: "/community-profile", tint: colors.mint },
      { icon: "shield-checkmark-outline", label: "Community guidelines", route: "/guidelines", tint: colors.emeraldSoft },
    ],
  },
  {
    title: "YOUR QUR'AN",
    rows: [
      { icon: "bookmark-outline", label: "My bookmarks", route: "/bookmarks", tint: colors.gold },
      { icon: "journal-outline", label: "Journal & du'as", route: "/journal", tint: colors.emeraldSoft },
    ],
  },
  {
    title: "TOOLS & PREFERENCES",
    rows: [
      { icon: "business-outline", label: "Nearby mosques", route: "/mosques", tint: colors.mint },
      { icon: "calendar-outline", label: "Islamic calendar", route: "/hijri", tint: colors.goldSoft },
      { icon: "language-outline", label: "Translation & reciter", route: "/settings", tint: colors.emeraldSoft },
      { icon: "notifications-outline", label: "Reminders", route: "/reminders", tint: colors.gold },
      { icon: "information-circle-outline", label: "About", route: "/about", tint: colors.textMuted },
    ],
  },
];

const roleLabel = (r?: string) => (r === "scholar" ? "Scholar" : r === "student" ? "Student" : "Learner");

export default function Profile() {
  const [email, setEmail] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [role, setRole] = useState<string>("learner");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [bookmarkCount, setBookmarkCount] = useState(0);
  const resetOnboarding = useAppStore((s) => s.resetOnboarding);
  const streak = useStreak();

  // Reload every time the tab regains focus, so a role/name change saved on the
  // Community Profile screen is reflected here immediately (not just on first mount).
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      supabase.auth.getUser().then(async ({ data }) => {
        if (!alive) return;
        setEmail(data.user?.email ?? null);
        if (data.user) {
          const [{ count }, prof] = await Promise.all([
            supabase.from("bookmarks").select("*", { count: "exact", head: true }).eq("user_id", data.user.id),
            getMyProfile(),
          ]);
          if (!alive) return;
          setBookmarkCount(count ?? 0);
          if (prof) {
            setName(prof.display_name);
            setRole(prof.role ?? "learner");
            setAvatar(prof.avatar_url ?? null);
          }
        }
      });
      return () => {
        alive = false;
      };
    }, []),
  );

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

  const displayName = name || email?.split("@")[0] || "Guest";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* ===== Gradient hero ===== */}
        <View style={{ overflow: "hidden", borderBottomLeftRadius: radius["2xl"], borderBottomRightRadius: radius["2xl"] }}>
          <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl }}>
            <StarField count={16} />
            <IslamicPattern color={colors.gold} opacity={0.08} tile={48} />

            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.glassStrong, borderWidth: 1, borderColor: colors.glassBorder, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                {avatar ? (
                  <Image source={{ uri: avatar }} style={{ width: 64, height: 64 }} resizeMode="cover" />
                ) : (
                  <Text style={{ fontSize: 26, fontWeight: "800" }} color={colors.gold}>
                    {displayName[0]?.toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="h1" color={colors.text} numberOfLines={1} style={{ fontSize: 24 }}>
                  {displayName}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 2 }}>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.glassStrong }}>
                    <Text variant="caption" color={colors.goldSoft} style={{ fontSize: 10 }}>
                      {roleLabel(role)}
                    </Text>
                  </View>
                  <Text variant="caption" color={colors.goldSoft}>
                    {email ? "Signed in" : "Not signed in"}
                  </Text>
                </View>
              </View>
            </View>

            {/* stats */}
            <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.lg }}>
              <HeroStat icon="flame" value={streak} label="Day streak" />
              <HeroStat icon="bookmark" value={bookmarkCount} label="Bookmarks" />
              <HeroStat icon="ribbon" value={roleLabel(role)} label="Role" />
            </View>
          </LinearGradient>
        </View>

        {/* ===== Sections ===== */}
        <View style={{ padding: spacing.lg, gap: spacing.xl }}>
          {SECTIONS.map((sec) => (
            <View key={sec.title}>
              <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm, marginLeft: 4 }}>
                {sec.title}
              </Text>
              <View style={{ borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, overflow: "hidden" }}>
                {sec.rows.map((row, i) => (
                  <Pressable
                    key={row.label}
                    onPress={() => router.push(row.route as any)}
                    style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderTopWidth: i === 0 ? 0 : 1, borderTopColor: colors.line }}
                  >
                    <View style={{ width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
                      <Ionicons name={row.icon} size={19} color={row.tint} />
                    </View>
                    <Text variant="body" style={{ flex: 1 }}>
                      {row.label}
                    </Text>
                    <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
                  </Pressable>
                ))}
              </View>
            </View>
          ))}

          <Button label="Sign out" variant="secondary" onPress={handleSignOut} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function HeroStat({ icon, value, label }: { icon: IconName; value: number | string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", paddingVertical: spacing.md, borderRadius: radius.lg, backgroundColor: colors.glass, borderWidth: 1, borderColor: colors.glassBorder }}>
      <Ionicons name={icon} size={16} color={colors.gold} />
      <Text variant="h2" color={colors.text} style={{ marginTop: 2 }}>
        {value}
      </Text>
      <Text variant="caption" color={colors.goldSoft} style={{ fontSize: 10 }}>
        {label}
      </Text>
    </View>
  );
}
