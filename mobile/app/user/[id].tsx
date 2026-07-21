import { useEffect, useState, useCallback } from "react";
import { View, ScrollView, Pressable, ActivityIndicator, Image, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { listUserPosts, getRelationship, followUser, unfollowUser, FeedPost, Relationship } from "@/features/social/api";
import { supabase } from "@/lib/supabase";

const roleColor = (r?: string) => (r === "scholar" ? colors.gold : r === "student" ? colors.emeraldSoft : colors.textMuted);
const roleLabel = (r?: string) => (r === "scholar" ? "Scholar" : r === "student" ? "Student" : "Learner");

type Tab = "posts" | "videos" | "tagged";

export default function UserProfile() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const userId = String(id);
  const [prof, setProf] = useState<any>(null);
  const [rel, setRel] = useState<Relationship | null>(null);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("posts");

  const load = useCallback(async () => {
    const [{ data: p }, r, ps] = await Promise.all([
      supabase.from("profiles").select("id, display_name, role, headline, bio, country, city, is_private, avatar_url").eq("id", userId).single(),
      getRelationship(userId),
      listUserPosts(userId),
    ]);
    setProf(p);
    setRel(r);
    setPosts(ps);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const displayName = prof?.display_name || (typeof name === "string" ? name : "Member");
  const handle = displayName.toLowerCase().replace(/\s+/g, "_");
  const canMessage = rel && (!rel.isPrivate || rel.state === "accepted");
  const locked = prof?.is_private && rel?.state !== "accepted";

  const onFollow = async () => {
    if (!rel) return;
    setBusy(true);
    try {
      if (rel.state === "accepted" || rel.state === "pending") await unfollowUser(userId);
      else await followUser(userId);
      setRel(await getRelationship(userId));
    } finally {
      setBusy(false);
    }
  };

  const followLabel =
    rel?.state === "accepted" ? "Following" : rel?.state === "pending" ? "Requested" : rel?.isPrivate ? "Connect" : "Follow";
  const following = rel?.state === "accepted";

  const win = Math.min(Dimensions.get("window").width, 640);
  const gap = 3;
  const tileSize = (win - gap * 2) / 3;

  const videos = posts.filter((p) => p.media_type === "video");
  const gridData = tab === "posts" ? posts : tab === "videos" ? videos : [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title={handle} />
      {loading ? (
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["3xl"] }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40, alignItems: "center" }}>
          <View style={{ width: win }}>
            {/* Top: avatar + stats */}
            <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.lg, paddingTop: spacing.lg, gap: spacing.lg }}>
              <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.bgElevated, alignItems: "center", justifyContent: "center", borderWidth: 2, borderColor: roleColor(prof?.role), overflow: "hidden" }}>
                {prof?.avatar_url ? (
                  <Image source={{ uri: prof.avatar_url }} style={{ width: 84, height: 84 }} resizeMode="cover" />
                ) : (
                  <Text style={{ fontSize: 32, fontWeight: "800" }} color={roleColor(prof?.role)}>
                    {displayName[0]?.toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={{ flex: 1, flexDirection: "row", justifyContent: "space-around" }}>
                <Stat value={posts.length} label="Posts" />
                <Stat value={rel?.followers ?? 0} label="Followers" />
                <Stat value={rel?.following ?? 0} label="Following" />
              </View>
            </View>

            {/* Name + role + bio */}
            <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text variant="bodyStrong" color={colors.text}>
                  {displayName}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.full, backgroundColor: colors.bgElevated }}>
                  {prof?.role === "scholar" && <Ionicons name="ribbon" size={10} color={colors.gold} />}
                  <Text variant="caption" color={roleColor(prof?.role)} style={{ fontSize: 10 }}>
                    {roleLabel(prof?.role)}
                  </Text>
                </View>
                {prof?.is_private && <Ionicons name="lock-closed" size={12} color={colors.goldSoft} />}
              </View>
              {prof?.headline ? (
                <Text variant="body" color={colors.textMuted} style={{ marginTop: 3 }}>
                  {prof.headline}
                </Text>
              ) : null}
              {prof?.bio ? (
                <Text variant="body" color={colors.text} style={{ marginTop: 3, lineHeight: 21 }}>
                  {prof.bio}
                </Text>
              ) : null}
              {(prof?.city || prof?.country) && (
                <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginTop: 4 }}>
                  <Ionicons name="location-outline" size={12} color={colors.textFaint} />
                  <Text variant="caption" color={colors.textMuted}>
                    {[prof.city, prof.country].filter(Boolean).join(", ")}
                  </Text>
                </View>
              )}
            </View>

            {/* Action buttons */}
            <View style={{ flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.lg, paddingTop: spacing.lg }}>
              <Pressable onPress={onFollow} disabled={busy} style={{ flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: radius.md, backgroundColor: following ? colors.bgElevated : colors.emerald, borderWidth: 1, borderColor: following ? colors.line : colors.emerald }}>
                <Text variant="bodyStrong" color={following ? colors.text : colors.bg} style={{ fontSize: 14 }}>
                  {followLabel}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => canMessage && router.push(`/dm/${userId}?name=${encodeURIComponent(displayName)}`)}
                style={{ flex: 1, alignItems: "center", paddingVertical: 9, borderRadius: radius.md, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, opacity: canMessage ? 1 : 0.5 }}
              >
                <Text variant="bodyStrong" color={colors.text} style={{ fontSize: 14 }}>
                  {canMessage ? "Message" : "Connect to chat"}
                </Text>
              </Pressable>
            </View>

            {/* Tabs */}
            <View style={{ flexDirection: "row", marginTop: spacing.lg, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line }}>
              {(["posts", "videos", "tagged"] as Tab[]).map((t) => (
                <Pressable key={t} onPress={() => setTab(t)} style={{ flex: 1, alignItems: "center", paddingVertical: spacing.md, borderBottomWidth: 2, borderBottomColor: tab === t ? colors.gold : "transparent" }}>
                  <Ionicons
                    name={t === "posts" ? "grid-outline" : t === "videos" ? "film-outline" : "person-outline"}
                    size={20}
                    color={tab === t ? colors.gold : colors.textMuted}
                  />
                </Pressable>
              ))}
            </View>

            {/* Grid / states */}
            {locked ? (
              <View style={{ alignItems: "center", padding: spacing["2xl"] }}>
                <Ionicons name="lock-closed-outline" size={34} color={colors.textFaint} />
                <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.sm }}>
                  This account is private. Connect to see their posts.
                </Text>
              </View>
            ) : tab === "tagged" ? (
              <EmptyTab icon="person-outline" text="No tagged posts yet." />
            ) : gridData.length === 0 ? (
              <EmptyTab icon={tab === "videos" ? "film-outline" : "images-outline"} text={tab === "videos" ? "No videos yet." : "No posts yet."} />
            ) : (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap, paddingTop: gap }}>
                {gridData.map((p) => (
                  <GridTile key={p.id} post={p} size={tileSize} onPress={() => router.push(`/post/${p.id}`)} />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={{ alignItems: "center" }}>
      <Text variant="h2" color={colors.text}>
        {value}
      </Text>
      <Text variant="caption" color={colors.textMuted} style={{ fontSize: 12 }}>
        {label}
      </Text>
    </View>
  );
}

function EmptyTab({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={{ alignItems: "center", padding: spacing["2xl"] }}>
      <Ionicons name={icon} size={34} color={colors.textFaint} />
      <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.sm }}>
        {text}
      </Text>
    </View>
  );
}

/** One square tile in the profile grid — image, video, or a text card. */
function GridTile({ post, size, onPress }: { post: FeedPost; size: number; onPress: () => void }) {
  const isImage = post.media_url && post.media_type === "image";
  const isVideo = post.media_url && post.media_type === "video";
  return (
    <Pressable onPress={onPress} style={{ width: size, height: size }}>
      {isImage ? (
        <Image source={{ uri: post.media_url! }} style={{ width: size, height: size }} resizeMode="cover" />
      ) : isVideo ? (
        <View style={{ width: size, height: size, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
          <Image source={{ uri: post.media_url! }} style={{ position: "absolute", width: size, height: size, opacity: 0.6 }} resizeMode="cover" />
          <Ionicons name="play-circle" size={30} color={colors.text} />
        </View>
      ) : (
        <View style={{ width: size, height: size, backgroundColor: colors.bgElevated, borderWidth: 0.5, borderColor: colors.line, padding: spacing.sm, justifyContent: "center" }}>
          <Text variant="caption" color={colors.textMuted} numberOfLines={5} style={{ fontSize: 11, lineHeight: 15 }}>
            {post.verse_text || post.content || "…"}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
