import { View, ViewProps, Pressable } from "react-native";
import { colors, radius, spacing, shadow } from "@/theme/tokens";

interface Props extends ViewProps {
  onPress?: () => void;
  padded?: boolean;
  elevated?: boolean;
}

/**
 * Base surface for content. Rounded, subtly bordered, optional shadow.
 * When `onPress` is set, the Pressable itself carries the box + layout styles
 * so that width/flex from `style` applies to the actual flex item (fixes cards
 * collapsing to a narrow column inside a wrapping row).
 */
export function Card({
  children,
  onPress,
  padded = true,
  elevated = false,
  style,
  ...rest
}: Props) {
  const boxStyle = [
    {
      backgroundColor: colors.bgElevated,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      padding: padded ? spacing.lg : 0,
    },
    elevated && shadow.card,
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [...boxStyle, { opacity: pressed ? 0.85 : 1 }]}
        {...rest}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={boxStyle} {...rest}>
      {children}
    </View>
  );
}
