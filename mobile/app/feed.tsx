import { useEffect, useState, useCallback } from "react";
import { View, ScrollView, TextInput, Pressable, Image, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Video, ResizeMode } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { listFeed, createPost, uploadMedia, unreadNotifCount, FeedPost } from "@/features/social/api";
import { PostCard } from "@/features/social/PostCard";
import { supabase } from "@/lib/supabase";

export default function Feed() {
  const [guest, setGuest] = useState(false);
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [media, setMedia] = useState<{ uri: string; type: "image" | "video" } | null>(null);
  const [posting, setPosting] = useState(false);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      setGuest(true);
      setLoading(false);
      return;
    }
    const [f, n] = await Promise.all([listFeed(), unreadNotifCount()]);
    setPosts(f);
    setUnread(n);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pick = async (type: "image" | "video") => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: type === "image" ? ImagePicker.MediaTypeOptions.Images : ImagePicker.MediaTypeOptions.Videos,
      quality: 0.7,
      videoMaxDuration: 60,
    });
    if (!res.canceled && res.assets[0]) setMedia({ uri: res.assets[0].uri, type });
  };

  const post = async () => {
    if (!text.trim() && !media) return;
    setPosting(true);
    try {
      let mediaUrl: string | undefined;
      if (media) mediaUrl = await uploadMedia(media.uri, media.type);
      await createPost({ content: text.trim() || undefined, mediaUrl, mediaType: media?.type });
      setText("");
      setMedia(null);
      await load();
    } catch {
      /* ignore */
    } finally {
      setPosting(false);
    }
  };

  if (guest) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Feed" />
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl }}>
          <Ionicons name="newspaper-outline" size={44} color={colors.textFaint} />
          <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
            Sign in to share and see posts from the community.
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header
        title="Community Feed"
        subtitle="Thoughts & verses"
        rightIcon={unread > 0 ? "notifications" : "notifications-outline"}
        onRightPress={() => router.push("/notifications")}
      />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Composer */}
        <View style={{ borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, padding: spacing.lg, marginBottom: spacing.lg }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Share a thought or reflection…"
            placeholderTextColor={colors.textFaint}
            multiline
            style={{ minHeight: 60, color: colors.text, fontSize: 16, textAlignVertical: "top" }}
          />
          {media && (
            <View style={{ marginTop: spacing.md, borderRadius: radius.md, overflow: "hidden" }}>
              {media.type === "image" ? (
                <Image source={{ uri: media.uri }} style={{ width: "100%", height: 180 }} resizeMode="cover" />
              ) : (
                <Video source={{ uri: media.uri }} style={{ width: "100%", height: 200 }} useNativeControls resizeMode={ResizeMode.CONTAIN} />
              )}
              <Pressable onPress={() => setMedia(null)} style={{ position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="close" size={16} color={colors.text} />
              </Pressable>
            </View>
          )}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: spacing.md }}>
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <Pressable onPress={() => pick("image")} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surface }}>
                <Ionicons name="image-outline" size={18} color={colors.emeraldSoft} />
                <Text variant="caption" color={colors.emeraldSoft}>
                  Photo
                </Text>
              </Pressable>
              <Pressable onPress={() => pick("video")} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.full, backgroundColor: colors.surface }}>
                <Ionicons name="videocam-outline" size={18} color={colors.gold} />
                <Text variant="caption" color={colors.gold}>
                  Video
                </Text>
              </Pressable>
            </View>
            <Pressable onPress={post} disabled={posting || (!text.trim() && !media)} style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: spacing.xl, paddingVertical: 9, borderRadius: radius.full, backgroundColor: text.trim() || media ? colors.emerald : colors.surface }}>
              {posting ? <ActivityIndicator size="small" color={colors.bg} /> : <Ionicons name="send" size={16} color={colors.bg} />}
              <Text variant="bodyStrong" color={colors.bg} style={{ fontSize: 14 }}>
                Post
              </Text>
            </Pressable>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: spacing.xl }} />
        ) : posts.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: spacing.xl }}>
            <Ionicons name="newspaper-outline" size={40} color={colors.textFaint} />
            <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
              No posts yet. Share the first reflection, or follow people to fill your feed.
            </Text>
            <Pressable onPress={() => router.push("/community")} style={{ marginTop: spacing.lg }}>
              <Text variant="bodyStrong" color={colors.gold}>
                Find people to follow →
              </Text>
            </Pressable>
          </View>
        ) : (
          posts.map((p) => <PostCard key={p.id} post={p} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
