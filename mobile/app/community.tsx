import { useEffect, useState, useCallback } from "react";
import { View, ScrollView, Pressable, TextInput, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern, StarField } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { listDirectory, getMyProfile, CommunityProfile, Role } from "@/features/community/api";
import { supabase } from "@/lib/supabase";

const roleBadge = (r: Role) =>
  r === "scholar" ? { label: "Scholar", color: colors.gold } : r === "student" ? { label: "Student", color: colors.emeraldSoft } : { label: "Learner", color: colors.textMuted };

export default function Community() {
  const [me, setMe] = useState<CommunityProfile | null>(null);
  const [guest, setGuest] = useState(false);
  const [tab, setTab] = useState<"all" | "scholar" | "student">("all");
  const [country, setCountry] = useState("");
  const [people, setPeople] = useState<CommunityProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setGuest(true);
      setLoading(false);
      return;
    }
    setMe(await getMyProfile());
    setLoading(true);
    const list = await listDirectory({ role: tab === "all" ? undefined : tab, country: country || undefined });
    setPeople(list);
    setLoading(false);
  }, [tab, country]);

  useEffect(() => {
    load();
  }, [load]);

  if (guest) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Community" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl }}>
          <Ionicons name="people-outline" size={44} color={colors.textFaint} />
          <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
            Sign in to connect with scholars and students around the world.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Community" subtitle="Learn together" rightIcon="chatbubbles-outline" onRightPress={() => router.push("/messages")} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Your profile / join card */}
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <Pressable onPress={() => router.push("/community-profile")} style={{ borderRadius: radius.xl, overflow: "hidden", borderWidth: 1, borderColor: colors.glassBorder }}>
            <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: spacing.lg }}>
              <StarField count={12} />
              <IslamicPattern color={colors.gold} opacity={0.08} tile={44} />
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.glassStrong, alignItems: "center", justifyContent: "center" }}>
                  <Ionicons name={me?.is_public ? "person" : "person-add"} size={22} color={colors.gold} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong" color={colors.text}>
                    {me?.is_public ? "Your community profile" : "Join the community"}
                  </Text>
                  <Text variant="caption" color={colors.goldSoft}>
                    {me?.is_public ? `${roleBadge(me.role).label}${me.country ? ` · ${me.country}` : ""} · tap to edit` : "Set your role & country to be discoverable"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.text} />
              </View>
            </LinearGradient>
          </Pressable>
        </View>

        {/* Tabs */}
        <View style={{ flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
          {(["all", "scholar", "student"] as const).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.full, backgroundColor: tab === t ? colors.emerald : colors.bgElevated, borderWidth: 1, borderColor: tab === t ? colors.emerald : colors.line }}>
              <Text variant="caption" color={tab === t ? colors.bg : colors.textMuted}>
                {t === "all" ? "Everyone" : t === "scholar" ? "Scholars" : "Students"}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Country filter */}
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.bgElevated, borderRadius: radius.full, borderWidth: 1, borderColor: colors.line, paddingHorizontal: spacing.lg }}>
            <Ionicons name="globe-outline" size={18} color={colors.textMuted} />
            <TextInput
              value={country}
              onChangeText={setCountry}
              placeholder="Filter by country…"
              placeholderTextColor={colors.textFaint}
              style={{ flex: 1, height: 44, color: colors.text, fontSize: 15 }}
            />
          </View>
        </View>

        {/* Directory */}
        <View style={{ padding: spacing.lg }}>
          {loading ? (
            <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xl }} />
          ) : people.length === 0 ? (
            <View style={{ alignItems: "center", marginTop: spacing.xl }}>
              <Ionicons name="people-outline" size={40} color={colors.textFaint} />
              <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
                No one here yet. Be the first — set your profile to public, and invite others!
              </Text>
            </View>
          ) : (
            people.map((p, i) => {
              const badge = roleBadge(p.role);
              const name = p.display_name || "Member";
              const place = [p.city, p.country].filter(Boolean).join(", ");
              const message = () => router.push(`/dm/${p.id}?name=${encodeURIComponent(name)}`);
              return (
                <Animated.View key={p.id} entering={FadeInDown.delay(i * 40).duration(300)}>
                  <Pressable onPress={() => router.push(`/user/${p.id}?name=${encodeURIComponent(name)}`)} style={{ padding: spacing.lg, marginBottom: spacing.md, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: p.role === "scholar" ? colors.line : colors.line }}>
                    {/* top row */}
                    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
                      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: badge.color, overflow: "hidden" }}>
                        {p.avatar_url ? (
                          <Image source={{ uri: p.avatar_url }} style={{ width: 52, height: 52 }} resizeMode="cover" />
                        ) : (
                          <Text variant="h2" color={badge.color}>
                            {name[0]?.toUpperCase()}
                          </Text>
                        )}
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                          <Text variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>
                            {name}
                          </Text>
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.surface }}>
                            {p.role === "scholar" && <Ionicons name="ribbon" size={10} color={badge.color} />}
                            <Text variant="caption" color={badge.color} style={{ fontSize: 10 }}>
                              {badge.label}
                            </Text>
                          </View>
                        </View>
                        {place ? (
                          <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 2 }}>
                            <Ionicons name="location-outline" size={12} color={colors.textFaint} />
                            <Text variant="caption" color={colors.textMuted}>
                              {place}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </View>

                    {/* headline / bio */}
                    {(p.headline || p.bio) && (
                      <Text variant="body" color={colors.textMuted} numberOfLines={2} style={{ marginTop: spacing.md, fontSize: 14, lineHeight: 20 }}>
                        {p.headline || p.bio}
                      </Text>
                    )}

                    {/* specialties chips */}
                    {p.specialties && p.specialties.length > 0 && (
                      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: spacing.md }}>
                        {p.specialties.slice(0, 4).map((s) => (
                          <View key={s} style={{ paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: radius.full, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line }}>
                            <Text variant="caption" color={colors.emeraldSoft} style={{ fontSize: 11 }}>
                              {s}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* Message CTA */}
                    <Pressable
                      onPress={message}
                      style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginTop: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.full, backgroundColor: colors.emerald }}
                    >
                      <Ionicons name="chatbubble-ellipses" size={16} color={colors.bg} />
                      <Text variant="bodyStrong" color={colors.bg} style={{ fontSize: 14 }}>
                        {p.role === "scholar" ? "Message this scholar" : "Message"}
                      </Text>
                    </Pressable>
                  </Pressable>
                </Animated.View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
