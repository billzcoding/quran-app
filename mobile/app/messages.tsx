import { useEffect, useState, useCallback } from "react";
import { View, ScrollView, Pressable, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { listConversations, subscribeIncoming, Conversation } from "@/features/community/api";

export default function Messages() {
  const [convos, setConvos] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setConvos(await listConversations());
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const unsub = subscribeIncoming(() => load());
    return unsub;
  }, [load]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Messages" subtitle="Your conversations" rightIcon="people-outline" onRightPress={() => router.push("/community")} />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["2xl"] }} />
        ) : convos.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: spacing["2xl"] }}>
            <Ionicons name="chatbubbles-outline" size={44} color={colors.textFaint} />
            <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
              No messages yet. Find scholars and students to connect with.
            </Text>
            <Pressable onPress={() => router.push("/community")} style={{ marginTop: spacing.lg }}>
              <Text variant="bodyStrong" color={colors.gold}>
                Browse the community →
              </Text>
            </Pressable>
          </View>
        ) : (
          convos.map((c, i) => {
            const name = c.other?.display_name || "Member";
            return (
              <Animated.View key={c.otherId} entering={FadeInDown.delay(i * 40).duration(300)}>
                <Pressable
                  onPress={() => router.push(`/dm/${c.otherId}?name=${encodeURIComponent(name)}`)}
                  style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}
                >
                  <Pressable
                    onPress={() => router.push(`/user/${c.otherId}?name=${encodeURIComponent(name)}`)}
                    style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", overflow: "hidden" }}
                  >
                    {c.other?.avatar_url ? (
                      <Image source={{ uri: c.other.avatar_url }} style={{ width: 48, height: 48 }} resizeMode="cover" />
                    ) : (
                      <Text variant="h2" color={colors.gold}>
                        {name[0]?.toUpperCase()}
                      </Text>
                    )}
                  </Pressable>
                  <View style={{ flex: 1 }}>
                    <Text variant="bodyStrong">{name}</Text>
                    <Text variant="caption" color={colors.textMuted} numberOfLines={1}>
                      {c.fromMe ? "You: " : ""}
                      {c.lastType === "audio" ? "🎤 Voice message" : c.lastMessage}
                    </Text>
                  </View>
                  <Text variant="caption" color={colors.textFaint}>
                    {new Date(c.lastAt).toLocaleDateString()}
                  </Text>
                </Pressable>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
