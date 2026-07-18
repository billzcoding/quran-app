import { Pressable, ActivityIndicator, View, ViewStyle, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Text } from "./Text";
import { colors, radius, gradients } from "@/theme/tokens";

type Variant = "primary" | "secondary" | "ghost";

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const AView = Animated.createAnimatedComponent(View);

/**
 * Primary CTA of the app. Springy press feedback + haptics = perceived quality.
 */
export function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  style,
  fullWidth = true,
}: Props) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const isDisabled = disabled || loading;

  const inner = (
    <AView
      style={[
        {
          height: 54,
          borderRadius: radius.full,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 24,
          width: fullWidth ? "100%" : undefined,
          opacity: isDisabled ? 0.6 : 1,
          borderWidth: variant === "secondary" ? 1 : 0,
          borderColor: colors.line,
          backgroundColor:
            variant === "secondary"
              ? colors.surface
              : variant === "ghost"
              ? "transparent"
              : undefined,
        },
        aStyle,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "primary" ? colors.bg : colors.gold} />
      ) : (
        <Text
          variant="bodyStrong"
          color={variant === "primary" ? colors.bg : colors.gold}
        >
          {label}
        </Text>
      )}
    </AView>
  );

  return (
    <Pressable
      disabled={isDisabled}
      onPressIn={() => (scale.value = withSpring(0.96, { damping: 15 }))}
      onPressOut={() => (scale.value = withSpring(1, { damping: 15 }))}
      onPress={() => {
        // Haptics are native-only; expo-haptics throws on web.
        if (Platform.OS !== "web") {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
        onPress?.();
      }}
      style={[{ width: fullWidth ? "100%" : undefined }, style]}
    >
      {variant === "primary" ? (
        <LinearGradient
          colors={gradients.emerald}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: radius.full }}
        >
          {inner}
        </LinearGradient>
      ) : (
        inner
      )}
    </Pressable>
  );
}
