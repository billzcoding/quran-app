import { useState, useEffect } from "react";
import { View, Image, Pressable, Share, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Video, ResizeMode } from "expo-av";
import { router } from "expo-router";
import { Text } from "@/components/Text";
import { colors, spacing, radius } from "@/theme/tokens";
import { FeedPost, toggleLike, repostPost, followUser } from "@/features/social/api";
import { supabase } from "@/lib/supabase";

const roleColor = (r?: string) => (r === "scholar" ? colors.gold : r === "student" ? colors.emeraldSoft : colors.textMuted);
const timeAgo = (iso: string) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
};

async function sharePost(post: FeedPost) {
  const body = post.content || post.verse_text || "A reflection worth sharing";
  const text = `${body}\n\n— shared via Qur'an Chat`;
  try {
    if (Platform.OS === "web" && typeof navigator !== "undefined" && (navigator as any).share) {
      await (navigator as any).share({ text });
    } else if (Platform.OS === "web") {
      await navigator.clipboard?.writeText(text);
    } else {
      await Share.share({ message: text });
    }
  } catch {
    /* cancelled */
  }
}

/** Compact body of a post (used both standalone and embedded inside a repost). */
function PostBody({ post, embedded }: { post: FeedPost; embedded?: boolean }) {
  const name = post.author?.display_name || "Member";
  return (
    <View style={embedded ? { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface, overflow: "hidden" } : undefined}>
      <Pressable
        onPress={() => router.push(`/user/${post.author_id}?name=${encodeURIComponent(name)}`)}
        style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md }}
      >
        <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: roleColor(post.author?.role), overflow: "hidden" }}>
          {post.author?.avatar_url ? (
            <Image source={{ uri: post.author.avatar_url }} style={{ width: 38, height: 38 }} resizeMode="cover" />
          ) : (
            <Text variant="bodyStrong" color={roleColor(post.author?.role)}>
              {name[0]?.toUpperCase()}
            </Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
            <Text variant="bodyStrong">{name}</Text>
            {post.author?.role === "scholar" && <Ionicons name="ribbon" size={11} color={colors.gold} />}
          </View>
          <Text variant="caption" color={colors.textMuted}>
            {post.author?.headline || "Community member"} · {timeAgo(post.created_at)}
          </Text>
        </View>
      </Pressable>

      {post.content ? (
        <Text variant="body" color={colors.text} style={{ paddingHorizontal: spacing.md, paddingBottom: spacing.md, lineHeight: 23 }}>
          {post.content}
        </Text>
      ) : null}

      {post.verse_text ? (
        <View style={{ marginHorizontal: spacing.md, marginBottom: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.bgElevated, borderLeftWidth: 3, borderLeftColor: colors.gold }}>
          <Text variant="body" color={colors.text} style={{ fontStyle: "italic" }}>
            "{post.verse_text}"
          </Text>
          {post.verse_ref ? (
            <Text variant="caption" color={colors.gold} style={{ marginTop: 4 }}>
              {post.verse_ref}
            </Text>
          ) : null}
        </View>
      ) : null}

      {post.media_url && post.media_type === "image" ? (
        <Image source={{ uri: post.media_url }} style={{ width: "100%", height: embedded ? 180 : 260 }} resizeMode="cover" />
      ) : post.media_url && post.media_type === "video" ? (
        <Video source={{ uri: post.media_url }} style={{ width: "100%", height: embedded ? 200 : 280 }} useNativeControls resizeMode={ResizeMode.CONTAIN} />
      ) : null}
    </View>
  );
}

export function PostCard({ post }: { post: FeedPost }) {
  const [liked, setLiked] = useState(post.liked);
  const [count, setCount] = useState(post.likeCount);
  const [reposted, setReposted] = useState(false);
  const [meId, setMeId] = useState<string | null>(null);
  const [followed, setFollowed] = useState(false);

  // Whose post is this (the original author, if it's a repost)?
  const target = post.original ?? post;

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMeId(data.user?.id ?? null));
  }, []);

  const doFollow = () => {
    setFollowed(true);
    followUser(target.author_id).catch(() => setFollowed(false));
  };

  const like = () => {
    const next = !liked;
    setLiked(next);
    setCount((c) => c + (next ? 1 : -1));
    toggleLike({ ...post, liked }).catch(() => {});
  };
  const repost = () => {
    if (reposted) return;
    setReposted(true);
    repostPost(post.original ?? post).catch(() => setReposted(false));
  };

  const isRepost = !!post.repost_of;

  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, marginBottom: spacing.md, overflow: "hidden" }}>
      {/* Follow this author, right from the post */}
      {meId && target.author_id !== meId && (
        <Pressable
          onPress={followed ? undefined : doFollow}
          style={{ position: "absolute", top: 12, right: 12, zIndex: 5, flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full, backgroundColor: followed ? colors.surface : colors.emerald, borderWidth: 1, borderColor: followed ? colors.line : colors.emerald }}
        >
          {!followed && <Ionicons name="add" size={13} color={colors.bg} />}
          <Text variant="caption" color={followed ? colors.textMuted : colors.bg} style={{ fontSize: 11 }}>
            {followed ? "Following" : "Follow"}
          </Text>
        </Pressable>
      )}

      {isRepost && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <Ionicons name="repeat" size={14} color={colors.emeraldSoft} />
          <Text variant="caption" color={colors.textMuted}>
            {post.author?.display_name || "Someone"} reposted
          </Text>
        </View>
      )}

      {isRepost && post.content ? (
        <Text variant="body" color={colors.text} style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, lineHeight: 23 }}>
          {post.content}
        </Text>
      ) : null}

      <View style={{ padding: isRepost ? spacing.lg : 0, paddingTop: isRepost ? spacing.md : 0 }}>
        {isRepost && post.original ? (
          <PostBody post={post.original} embedded />
        ) : isRepost && !post.original ? (
          <Text variant="caption" color={colors.textFaint} style={{ padding: spacing.lg }}>
            (original post unavailable)
          </Text>
        ) : (
          <PostBody post={post} />
        )}
      </View>

      {/* actions */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.xl, paddingHorizontal: spacing.lg, paddingVertical: spacing.md }}>
        <Pressable onPress={like} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name={liked ? "heart" : "heart-outline"} size={22} color={liked ? colors.danger : colors.textMuted} />
          <Text variant="caption" color={colors.textMuted}>
            {count}
          </Text>
        </Pressable>
        <Pressable onPress={() => router.push(`/post/${target.id}`)} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textMuted} />
          <Text variant="caption" color={colors.textMuted}>
            {post.commentCount ?? 0}
          </Text>
        </Pressable>
        <Pressable onPress={repost} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name="repeat" size={20} color={reposted ? colors.emeraldSoft : colors.textMuted} />
          <Text variant="caption" color={reposted ? colors.emeraldSoft : colors.textMuted}>
            {reposted ? "Reposted" : "Repost"}
          </Text>
        </Pressable>
        <Pressable onPress={() => sharePost(post)} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Ionicons name="share-social-outline" size={20} color={colors.textMuted} />
          <Text variant="caption" color={colors.textMuted}>
            Share
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
