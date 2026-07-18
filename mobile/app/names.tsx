import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header, IslamicPattern, StarField } from "@/components";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { NAMES } from "@/features/islamic/names";

function dayIndex(len: number) {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86400000) % len;
}

export default function Names() {
  const nameOfDay = NAMES[dayIndex(NAMES.length)];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="99 Names" subtitle="Asma ul-Husna" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Name of the day */}
        <LinearGradient colors={gradients.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, overflow: "hidden", padding: spacing.xl, alignItems: "center", marginBottom: spacing.xl }}>
          <StarField count={18} />
          <IslamicPattern color={colors.gold} opacity={0.09} tile={46} />
          <Text variant="caption" color={colors.goldSoft}>
            NAME OF THE DAY
          </Text>
          <Text style={{ fontFamily: "Amiri", fontSize: 52, lineHeight: 84 }} color={colors.gold} center>
            {nameOfDay.ar}
          </Text>
          <Text variant="h2" color={colors.text}>
            {nameOfDay.tr}
          </Text>
          <Text variant="body" color={colors.goldSoft}>
            {nameOfDay.meaning}
          </Text>
        </LinearGradient>

        {/* Grid of names */}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.md }}>
          {NAMES.map((name, i) => (
            <Animated.View key={name.n} entering={FadeInDown.delay(Math.min(i, 12) * 25).duration(300)} style={{ width: "47%" }}>
              <View style={{ padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, minHeight: 118, justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text variant="caption" color={colors.textFaint}>
                    {name.n}
                  </Text>
                  <Text style={{ fontFamily: "Amiri", fontSize: 26 }} color={colors.gold}>
                    {name.ar}
                  </Text>
                </View>
                <View>
                  <Text variant="bodyStrong" style={{ fontSize: 14 }}>
                    {name.tr}
                  </Text>
                  <Text variant="caption" color={colors.textMuted} style={{ fontSize: 11 }}>
                    {name.meaning}
                  </Text>
                </View>
              </View>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
