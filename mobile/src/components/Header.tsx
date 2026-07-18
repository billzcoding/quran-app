import { View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Text } from "./Text";
import { colors, spacing } from "@/theme/tokens";

interface Props {
  title: string;
  subtitle?: string;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  onBack?: () => void;
}

/**
 * Consistent screen header with a back button. Used across all detail screens
 * so navigation feels uniform.
 */
export function Header({ title, subtitle, rightIcon, onRightPress, onBack }: Props) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.line,
      }}
    >
      <Pressable onPress={onBack ?? (() => router.back())} hitSlop={12}>
        <Ionicons name="chevron-back" size={26} color={colors.gold} />
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text variant="h2">{title}</Text>
        {subtitle ? (
          <Text variant="caption" color={colors.textMuted}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {rightIcon && (
        <Pressable onPress={onRightPress} hitSlop={12}>
          <Ionicons name={rightIcon} size={22} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}
