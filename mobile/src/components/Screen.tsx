import { View, ScrollView, ViewStyle } from "react-native";
import { SafeAreaView, Edge } from "react-native-safe-area-context";
import { colors, spacing } from "@/theme/tokens";

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: Edge[];
  style?: ViewStyle;
}

/**
 * Consistent page wrapper: dark background + safe area + optional scroll.
 */
export function Screen({
  children,
  scroll = false,
  padded = true,
  edges = ["top"],
  style,
}: Props) {
  const inner = padded ? { paddingHorizontal: spacing.lg } : {};

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[{ paddingBottom: spacing["3xl"] }, inner, style]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
