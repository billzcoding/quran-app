import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { DUAS } from "@/features/islamic/duas";

export default function Duas() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Du'as" subtitle="Supplications for every moment" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {DUAS.map((cat, ci) => (
          <View key={cat.category} style={{ marginBottom: spacing.xl }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: spacing.md }}>
              <Ionicons name={cat.icon as any} size={18} color={colors.gold} />
              <Text variant="h2" style={{ fontSize: 18 }}>
                {cat.category}
              </Text>
            </View>

            {cat.items.map((d, i) => (
              <Animated.View
                key={d.title}
                entering={FadeInDown.delay(i * 40).duration(350)}
                style={{ padding: spacing.lg, marginBottom: spacing.md, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}
              >
                <Text variant="caption" color={colors.gold} style={{ marginBottom: spacing.sm }}>
                  {d.title.toUpperCase()}
                </Text>
                <Text style={{ fontFamily: "Amiri", fontSize: 26, lineHeight: 50, textAlign: "right" }} color={colors.text}>
                  {d.ar}
                </Text>
                <Text variant="body" color={colors.textMuted} style={{ marginTop: spacing.sm }}>
                  {d.en}
                </Text>
                {d.ref && (
                  <Text variant="caption" color={colors.emeraldSoft} style={{ marginTop: spacing.xs }}>
                    {d.ref}
                  </Text>
                )}
              </Animated.View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
