import { useEffect, useState, useCallback } from "react";
import { View, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { listNotifications, markNotificationsRead, acceptRequest, Notif } from "@/features/social/api";

const ACTION: Record<string, { text: string; icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  follow: { text: "started following you", icon: "person-add", color: colors.emeraldSoft },
  request: { text: "wants to connect with you", icon: "person-add", color: colors.gold },
  accept: { text: "accepted your request", icon: "checkmark-circle", color: colors.success },
  like: { text: "liked your post", icon: "heart", color: colors.danger },
  message: { text: "sent you a message", icon: "chatbubble", color: colors.emeraldSoft },
};

const timeAgo = (iso: string) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
};

export default function Notifications() {
  const [items, setItems] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setItems(await listNotifications());
    setLoading(false);
    markNotificationsRead();
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const accept = async (actorId: string) => {
    await acceptRequest(actorId);
    load();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Notifications" />
      <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {loading ? (
          <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["2xl"] }} />
        ) : items.length === 0 ? (
          <View style={{ alignItems: "center", marginTop: spacing["2xl"] }}>
            <Ionicons name="notifications-outline" size={44} color={colors.textFaint} />
            <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
              You're all caught up.
            </Text>
          </View>
        ) : (
          items.map((n, i) => {
            const meta = ACTION[n.type] ?? { text: n.type, icon: "ellipse", color: colors.textMuted };
            const name = n.actor?.display_name || "Someone";
            return (
              <Animated.View key={n.id} entering={FadeInDown.delay(i * 30).duration(300)}>
                <Pressable
                  onPress={() => n.actor_id && router.push(`/user/${n.actor_id}?name=${encodeURIComponent(name)}`)}
                  style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, marginBottom: spacing.sm, borderRadius: radius.lg, backgroundColor: n.read ? colors.bgElevated : colors.surface, borderWidth: 1, borderColor: n.read ? colors.line : colors.gold }}
                >
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={meta.icon} size={18} color={meta.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text variant="body" color={colors.text}>
                      <Text variant="bodyStrong">{name}</Text> {meta.text}
                    </Text>
                    <Text variant="caption" color={colors.textFaint}>
                      {timeAgo(n.created_at)}
                    </Text>
                  </View>
                  {n.type === "request" && n.actor_id && (
                    <Pressable onPress={() => accept(n.actor_id!)} style={{ paddingHorizontal: spacing.md, paddingVertical: 7, borderRadius: radius.full, backgroundColor: colors.gold }}>
                      <Text variant="caption" color={colors.bg}>
                        Accept
                      </Text>
                    </Pressable>
                  )}
                </Pressable>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
