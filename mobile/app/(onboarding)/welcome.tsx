import { useEffect, useState } from "react";
import { View, Pressable, ScrollView, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, {
  FadeIn,
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Text, Button, IslamicPattern, MosqueSilhouette, Crescent, StarField } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { STATS, DISCOVER, LESSONS } from "@/features/content/landing";
import { VIDEOS, thumb } from "@/features/videos/data";

const FEATURES = [
  { icon: "sparkles" as const, title: "Ask anything", desc: "Grounded answers that cite the exact verses.", g: gradients.royal },
  { icon: "book" as const, title: "Read & listen", desc: "The full Qur'an with translation & recitation.", g: gradients.emerald },
  { icon: "compass" as const, title: "Prayer & Qibla", desc: "Accurate times and a compass to the Ka'bah.", g: gradients.aurora },
  { icon: "play-circle" as const, title: "Watch & learn", desc: "Short English talks on faith and life.", g: gradients.goldGlow },
];

const REVIEWS = [
  { name: "Amina", text: "It finally feels like I can ask my questions and get real answers from the Qur'an." },
  { name: "Yusuf", text: "The prayer times and qibla are spot on, and the design is beautiful." },
  { name: "Sara", text: "I open it every morning for the ayah of the day. It's become a habit." },
];

const FAQ = [
  { q: "Is it free?", a: "Yes — the core experience is free: chat, the full Qur'an with audio, prayer times and more." },
  { q: "Are the answers authentic?", a: "Answers are grounded in the Qur'an and cite their verses. It stays non-sectarian and never issues rulings — for those, it points you to a qualified scholar." },
  { q: "Which translations are included?", a: "Sahih International by default, with more translations and reciters you can choose in onboarding." },
  { q: "Who is it for?", a: "Every Muslim — whether you're exploring, learning, or deepening a lifelong practice." },
];

export default function Welcome() {
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );
  }, []);
  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* ============ HERO ============ */}
        <View style={{ overflow: "hidden" }}>
          <LinearGradient colors={["#04120D", "#0A3E30", "#12775C"]} start={{ x: 0.2, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ paddingHorizontal: spacing.xl, paddingTop: 76, paddingBottom: 104, alignItems: "center" }}>
            <StarField count={30} color={colors.goldSoft} />
            <IslamicPattern color={colors.gold} opacity={0.09} tile={54} />

            {/* wordmark */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginBottom: spacing.lg }}>
              <Ionicons name="moon" size={16} color={colors.goldSoft} />
              <Text variant="caption" color={colors.goldSoft} style={{ letterSpacing: 2 }}>
                QUR'AN CHAT
              </Text>
            </View>

            <Animated.View style={floatStyle}>
              <View style={{ position: "absolute", top: -10, left: -14, width: 110, height: 110, borderRadius: 55, backgroundColor: colors.mint, opacity: 0.2, shadowColor: colors.mint, shadowOpacity: 0.9, shadowRadius: 44 }} />
              <Crescent size={78} color={colors.goldSoft} />
            </Animated.View>

            <Animated.View entering={FadeIn.duration(700)}>
              <Text style={{ fontFamily: "Amiri", fontSize: 62, lineHeight: 92 }} color={colors.gold} center>
                ٱقْرَأْ
              </Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(150).duration(650)}>
              <Text style={{ fontSize: 40, lineHeight: 46, fontWeight: "800", letterSpacing: -0.8, textAlign: "center" }} color={colors.text}>
                The Qur'an,{"\n"}made personal.
              </Text>
              <Text variant="body" color={colors.goldSoft} center style={{ marginTop: spacing.md, fontSize: 17, lineHeight: 25, opacity: 0.95 }}>
                Ask anything and receive clear answers grounded in the Qur'an — every one backed by the verses it comes from.
              </Text>

              {/* CTA lives inside the hero (above the skyline) so it never blocks scrolling */}
              <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
                <Button label="Get started — it's free" onPress={() => router.push("/(onboarding)/quiz")} />
                <Pressable onPress={() => router.push("/(onboarding)/auth")} style={{ alignItems: "center", paddingVertical: spacing.sm }}>
                  <Text variant="bodyStrong" color={colors.goldSoft}>
                    I already have an account
                  </Text>
                </Pressable>
              </View>
            </Animated.View>
          </LinearGradient>
          <MosqueSilhouette color={colors.bg} height={84} />
        </View>

        {/* Stats band */}
        <Animated.View entering={FadeInDown.delay(200).duration(500)} style={{ flexDirection: "row", justifyContent: "space-around", marginTop: spacing.sm, paddingHorizontal: spacing.lg }}>
          {STATS.map((s) => (
            <View key={s.label} style={{ alignItems: "center" }}>
              <Text style={{ fontSize: 26, fontWeight: "800" }} color={colors.gold}>
                {s.value}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                {s.label}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Discover menu — the "pages" a logged-out user can browse */}
        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.xl }}>
          <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
            EXPLORE BEFORE YOU SIGN UP
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {DISCOVER.map((d) => (
              <Pressable
                key={d.label}
                onPress={() => router.push(d.route as any)}
                style={{ width: "31.5%", alignItems: "center", gap: 6, paddingVertical: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}
              >
                <Ionicons name={d.icon} size={22} color={colors.gold} />
                <Text variant="bodyStrong" style={{ fontSize: 13 }}>
                  {d.label}
                </Text>
                <Text variant="caption" color={colors.textFaint} style={{ fontSize: 10.5 }}>
                  {d.desc}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ============ FEATURES ============ */}
        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing["2xl"] }}>
          <Text variant="caption" color={colors.gold}>
            WHY QUR'AN CHAT
          </Text>
          <Text style={{ fontSize: 28, fontWeight: "800", letterSpacing: -0.3 }} color={colors.text}>
            Everything in one place
          </Text>
          <View style={{ gap: spacing.md, marginTop: spacing.lg }}>
            {FEATURES.map((f, i) => (
              <Animated.View key={f.title} entering={FadeInDown.delay(i * 70).duration(450)}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
                  <LinearGradient colors={f.g} style={{ width: 52, height: 52, borderRadius: radius.md, alignItems: "center", justifyContent: "center" }}>
                    <Ionicons name={f.icon} size={24} color={colors.text} />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text variant="h2" style={{ fontSize: 17 }}>
                      {f.title}
                    </Text>
                    <Text variant="caption" color={colors.textMuted} style={{ fontSize: 12.5 }}>
                      {f.desc}
                    </Text>
                  </View>
                </View>
              </Animated.View>
            ))}
          </View>
        </View>

        {/* ============ LESSONS preview ============ */}
        <View style={{ marginTop: spacing["2xl"] }}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
            <View>
              <Text variant="caption" color={colors.gold}>
                LEARN
              </Text>
              <Text style={{ fontSize: 26, fontWeight: "800" }} color={colors.text}>
                Qur'an lessons
              </Text>
            </View>
            <Pressable onPress={() => router.push("/lessons")}>
              <Text variant="bodyStrong" color={colors.gold} style={{ fontSize: 14 }}>
                See all
              </Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
            {LESSONS.map((l) => (
              <Pressable key={l.id} onPress={() => router.push(`/lesson/${l.id}`)} style={{ width: 240, borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: colors.line }}>
                <LinearGradient colors={l.gradient} style={{ height: 110, padding: spacing.md, justifyContent: "flex-end" }}>
                  <IslamicPattern color={colors.text} opacity={0.08} tile={40} />
                  <Text variant="caption" color={colors.goldSoft}>
                    {l.category.toUpperCase()}
                  </Text>
                </LinearGradient>
                <View style={{ padding: spacing.md, backgroundColor: colors.bgElevated }}>
                  <Text variant="bodyStrong" numberOfLines={2}>
                    {l.title}
                  </Text>
                  <Text variant="caption" color={colors.textMuted} numberOfLines={2} style={{ marginTop: 4 }}>
                    {l.excerpt}
                  </Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* ============ WATCH preview ============ */}
        <View style={{ marginTop: spacing["2xl"] }}>
          <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: spacing.lg, marginBottom: spacing.md }}>
            <View>
              <Text variant="caption" color={colors.gold}>
                WATCH
              </Text>
              <Text style={{ fontSize: 26, fontWeight: "800" }} color={colors.text}>
                Talks worth your time
              </Text>
            </View>
            <Pressable onPress={() => router.push("/videos")}>
              <Text variant="bodyStrong" color={colors.gold} style={{ fontSize: 14 }}>
                See all
              </Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
            {VIDEOS.slice(0, 5).map((v) => (
              <Pressable key={v.id} onPress={() => router.push("/videos")} style={{ width: 200 }}>
                <View style={{ borderRadius: radius.md, overflow: "hidden", borderWidth: 1, borderColor: colors.line }}>
                  <Image source={{ uri: thumb(v.id) }} style={{ width: 200, height: 116 }} resizeMode="cover" />
                </View>
                <Text variant="bodyStrong" numberOfLines={2} style={{ marginTop: spacing.sm, fontSize: 14 }}>
                  {v.title}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {v.speaker}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* ============ TESTIMONIALS ============ */}
        <Text variant="caption" color={colors.gold} style={{ paddingHorizontal: spacing.lg, marginTop: spacing["2xl"] }}>
          LOVED BY THE COMMUNITY
        </Text>
        <Text style={{ fontSize: 26, fontWeight: "800", paddingHorizontal: spacing.lg, marginBottom: spacing.md }} color={colors.text}>
          Real people, real growth
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}>
          {REVIEWS.map((r) => (
            <View key={r.name} style={{ width: 270, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
              <View style={{ flexDirection: "row", gap: 2, marginBottom: spacing.sm }}>
                {[0, 1, 2, 3, 4].map((s) => (
                  <Ionicons key={s} name="star" size={13} color={colors.gold} />
                ))}
              </View>
              <Text variant="body" style={{ opacity: 0.92 }}>
                "{r.text}"
              </Text>
              <Text variant="caption" color={colors.gold} style={{ marginTop: spacing.md }}>
                — {r.name}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* ============ FAQ ============ */}
        <Text variant="caption" color={colors.gold} style={{ paddingHorizontal: spacing.lg, marginTop: spacing["2xl"], marginBottom: spacing.sm }}>
          COMMON QUESTIONS
        </Text>
        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}>
          {FAQ.map((item) => (
            <FaqRow key={item.q} q={item.q} a={item.a} />
          ))}
        </View>

        {/* ============ FOOTER ============ */}
        <View style={{ marginTop: spacing["3xl"], paddingHorizontal: spacing.lg, paddingTop: spacing.xl, borderTopWidth: 1, borderTopColor: colors.line }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Crescent size={26} color={colors.gold} />
            <Text variant="h2">Qur'an Chat</Text>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.lg, marginTop: spacing.lg }}>
            {DISCOVER.map((d) => (
              <Pressable key={d.label} onPress={() => router.push(d.route as any)}>
                <Text variant="body" color={colors.textMuted}>
                  {d.label}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text variant="caption" color={colors.textFaint} style={{ marginTop: spacing.xl }}>
            No ads. No pressure. Just the Word of Allah, made accessible.
          </Text>
          {/* Bottom CTA (in-flow, at the end of the page) */}
          <Button label="Get started — it's free" onPress={() => router.push("/(onboarding)/quiz")} style={{ marginTop: spacing.xl }} />
          <Pressable onPress={() => router.push("/(onboarding)/auth")} style={{ alignItems: "center", paddingVertical: spacing.md }}>
            <Text variant="bodyStrong" color={colors.gold}>
              I already have an account
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Pressable onPress={() => setOpen((o) => !o)} style={{ padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md }}>
        <Text variant="bodyStrong" style={{ flex: 1 }}>
          {q}
        </Text>
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={18} color={colors.textFaint} />
      </View>
      {open && (
        <Animated.View entering={FadeIn.duration(200)}>
          <Text variant="body" color={colors.textMuted} style={{ marginTop: spacing.sm }}>
            {a}
          </Text>
        </Animated.View>
      )}
    </Pressable>
  );
}
