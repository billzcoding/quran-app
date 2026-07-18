import { useState } from "react";
import { View, Pressable, ScrollView, Image, Linking } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { VIDEOS, TOPICS, thumb, watchUrl, Topic } from "@/features/videos/data";

/**
 * Watch & Learn — a hub of short English talks on the Qur'an & life, grouped by
 * topic. Real YouTube thumbnails; tapping opens the video (YouTube app on
 * device, new tab on web). This is the Islamic answer to Bible Chat's podcast.
 */
export default function Videos() {
  const [topic, setTopic] = useState<Topic | "All">("All");
  const list = topic === "All" ? VIDEOS : VIDEOS.filter((v) => v.topic === topic);
  const featured = VIDEOS[0];
  const open = (id: string) => Linking.openURL(watchUrl(id));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Watch & Learn" subtitle="Short talks on the Qur'an & life" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Featured */}
        <Animated.View entering={FadeInDown.duration(450)} style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md }}>
          <Pressable
            onPress={() => open(featured.id)}
            style={{ borderRadius: radius.xl, overflow: "hidden", borderWidth: 1, borderColor: colors.line }}
          >
            <Image source={{ uri: thumb(featured.id) }} style={{ width: "100%", height: 190 }} resizeMode="cover" />
            <LinearGradient
              colors={["transparent", "rgba(4,16,12,0.95)"]}
              style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, justifyContent: "flex-end", padding: spacing.lg }}
            >
              <Text variant="caption" color={colors.goldSoft}>
                FEATURED · {featured.topic.toUpperCase()}
              </Text>
              <Text variant="h2" color={colors.text}>
                {featured.title}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                {featured.speaker}
              </Text>
            </LinearGradient>
            <View
              style={{
                position: "absolute",
                top: 190 / 2 - 26,
                alignSelf: "center",
                width: 52,
                height: 52,
                borderRadius: 26,
                backgroundColor: "rgba(0,0,0,0.5)",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: colors.glassBorder,
              }}
            >
              <Ionicons name="play" size={24} color={colors.text} />
            </View>
          </Pressable>
        </Animated.View>

        {/* Topic filter chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm, paddingVertical: spacing.lg }}
        >
          {(["All", ...TOPICS] as (Topic | "All")[]).map((t) => {
            const active = topic === t;
            return (
              <Pressable
                key={t}
                onPress={() => setTopic(t)}
                style={{
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.full,
                  backgroundColor: active ? colors.emerald : colors.bgElevated,
                  borderWidth: 1,
                  borderColor: active ? colors.emerald : colors.line,
                }}
              >
                <Text variant="caption" color={active ? colors.bg : colors.textMuted}>
                  {t}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Video list */}
        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
          {list.map((v, i) => (
            <Animated.View key={v.id} entering={FadeInDown.delay(i * 50).duration(350)}>
              <Pressable
                onPress={() => open(v.id)}
                style={{
                  flexDirection: "row",
                  gap: spacing.md,
                  padding: spacing.sm,
                  borderRadius: radius.lg,
                  backgroundColor: colors.bgElevated,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <View style={{ borderRadius: radius.md, overflow: "hidden", width: 128, height: 76 }}>
                  <Image source={{ uri: thumb(v.id) }} style={{ width: 128, height: 76 }} resizeMode="cover" />
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "rgba(0,0,0,0.15)",
                    }}
                  >
                    <Ionicons name="play-circle" size={30} color={colors.text} />
                  </View>
                </View>
                <View style={{ flex: 1, justifyContent: "center", gap: 4 }}>
                  <Text variant="caption" color={colors.gold}>
                    {v.topic.toUpperCase()}
                  </Text>
                  <Text variant="bodyStrong" numberOfLines={2}>
                    {v.title}
                  </Text>
                  <Text variant="caption" color={colors.textMuted}>
                    {v.speaker}
                  </Text>
                </View>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
