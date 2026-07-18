import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { Text, Button } from "@/components";
import { colors, spacing, gradients } from "@/theme/tokens";

/**
 * First screen a new user sees. Emotional, Arabic-first hero.
 * Full personalization quiz (language → translation → reciter → goals →
 * life moment) is Phase 4; this establishes the funnel + visual identity.
 */
export default function Welcome() {
  return (
    <LinearGradient colors={gradients.night} style={{ flex: 1 }}>
      <View
        style={{
          flex: 1,
          justifyContent: "space-between",
          paddingHorizontal: spacing.xl,
          paddingTop: spacing["3xl"] * 1.6,
          paddingBottom: spacing["2xl"],
        }}
      >
        <Animated.View entering={FadeIn.duration(700)}>
          <Text
            style={{ fontFamily: "Amiri", fontSize: 56, lineHeight: 80 }}
            color={colors.gold}
            center
          >
            ٱقْرَأْ
          </Text>
          <Text variant="caption" color={colors.textMuted} center style={{ marginTop: spacing.sm }}>
            "Read." — the first word revealed
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(700)}>
          <Text variant="display" center>
            Understand the Qur'an,{"\n"}one question at a time.
          </Text>
          <Text
            variant="body"
            color={colors.textMuted}
            center
            style={{ marginTop: spacing.lg }}
          >
            Ask anything and get clear answers grounded in the Qur'an — with the
            verses that back them up.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(400).duration(700)}>
          <Button label="Get started" onPress={() => router.push("/(onboarding)/quiz")} />
          <Button
            label="I already have an account"
            variant="ghost"
            onPress={() => router.push("/(onboarding)/auth")}
            style={{ marginTop: spacing.sm }}
          />
        </Animated.View>
      </View>
    </LinearGradient>
  );
}
