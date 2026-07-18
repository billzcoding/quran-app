import { useEffect } from "react";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

/**
 * A soft diagonal light sweep that periodically glides across its parent.
 * Place inside an overflow:"hidden" container. Adds life to hero cards.
 */
export function Shine({ delay = 1200 }: { delay?: number }) {
  const x = useSharedValue(-160);

  useEffect(() => {
    x.value = withDelay(
      delay,
      withRepeat(
        withTiming(520, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        -1,
        false,
      ),
    );
  }, []);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { rotate: "18deg" }] }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: "absolute", top: -40, bottom: -40, width: 90 },
        style,
      ]}
    >
      <LinearGradient
        colors={["rgba(255,255,255,0)", "rgba(255,255,255,0.14)", "rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ flex: 1 }}
      />
    </Animated.View>
  );
}
