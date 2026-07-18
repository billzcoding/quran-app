import { useEffect } from "react";
import { ViewStyle } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { colors, radius } from "@/theme/tokens";

/**
 * A pulsing placeholder block. Use instead of spinners while content loads —
 * it makes the app feel dramatically faster and more polished.
 */
export function Skeleton({
  height = 16,
  width = "100%",
  style,
  round = radius.md,
}: {
  height?: number;
  width?: ViewStyle["width"];
  style?: ViewStyle;
  round?: number;
}) {
  const o = useSharedValue(0.4);
  useEffect(() => {
    o.value = withRepeat(withTiming(0.85, { duration: 800, easing: Easing.inOut(Easing.ease) }), -1, true);
  }, []);
  const aStyle = useAnimatedStyle(() => ({ opacity: o.value }));

  return (
    <Animated.View
      style={[
        { height, width, borderRadius: round, backgroundColor: colors.surface },
        aStyle,
        style,
      ]}
    />
  );
}
