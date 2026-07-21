import { useEffect, useState, useRef } from "react";
import { View, ScrollView, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { getPost, listComments, addComment, FeedPost, Comment } from "@/features/social/api";
import { PostCard } from "@/features/social/PostCard";

const roleColor = (r?: string) => (r === "scholar" ? colors.gold : r === "student" ? colors.emeraldSoft : colors.textMuted);
const timeAgo = (iso: string) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
};

export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [post, setPost] = useState<FeedPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    Promise.all([getPost(String(id)), listComments(String(id))]).then(([p, c]) => {
      setPost(p);
      setComments(c);
      setLoading(false);
    });
  }, [id]);

  const submit = async () => {
    if (!text.trim() || !post) return;
    const content = text.trim();
    setText("");
    const c = await addComment(post, content);
    if (c) setComments((prev) => [...prev, c]);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 80);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Post" subtitle={`${comments.length} comment${comments.length === 1 ? "" : "s"}`} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["2xl"] }} />
        ) : (
          <ScrollView ref={scrollRef} contentContainerStyle={{ padding: spacing.lg }}>
            {post && <PostCard post={post} />}

            <Text variant="caption" color={colors.textMuted} style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>
              COMMENTS
            </Text>
            {comments.length === 0 ? (
              <Text variant="body" color={colors.textMuted} center style={{ marginVertical: spacing.lg }}>
                No comments yet. Be the first to reflect.
              </Text>
            ) : (
              comments.map((c) => {
                const name = c.author?.display_name || "Member";
                return (
                  <View key={c.id} style={{ flexDirection: "row", gap: spacing.md, marginBottom: spacing.md }}>
                    <Pressable onPress={() => router.push(`/user/${c.user_id}?name=${encodeURIComponent(name)}`)} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: roleColor(c.author?.role) }}>
                      <Text variant="bodyStrong" color={roleColor(c.author?.role)} style={{ fontSize: 14 }}>
                        {name[0]?.toUpperCase()}
                      </Text>
                    </Pressable>
                    <View style={{ flex: 1, backgroundColor: colors.bgElevated, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: spacing.md }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Text variant="bodyStrong" style={{ fontSize: 14 }}>
                          {name}
                        </Text>
                        <Text variant="caption" color={colors.textFaint}>
                          {timeAgo(c.created_at)}
                        </Text>
                      </View>
                      <Text variant="body" color={colors.text} style={{ marginTop: 2 }}>
                        {c.content}
                      </Text>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        )}

        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: spacing.sm, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bgElevated }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Add a comment…"
            placeholderTextColor={colors.textFaint}
            multiline
            onSubmitEditing={submit}
            style={{ flex: 1, maxHeight: 100, minHeight: 44, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg, paddingHorizontal: spacing.lg, paddingTop: 11, color: colors.text, fontSize: 16 }}
          />
          <Pressable onPress={submit} disabled={!text.trim()} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: text.trim() ? colors.emerald : colors.surface, alignItems: "center", justifyContent: "center" }}>
            <Ionicons name="arrow-up" size={20} color={colors.bg} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
