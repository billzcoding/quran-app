import { Text as RNText, TextProps } from "react-native";
import { typography, colors } from "@/theme/tokens";

type Variant = keyof typeof typography;

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  center?: boolean;
}

/**
 * Typed typography component. Prefer this over raw <Text> so text styling
 * stays consistent with the design tokens.
 */
export function Text({
  variant = "body",
  color = colors.text,
  center,
  style,
  ...rest
}: Props) {
  return (
    <RNText
      style={[
        typography[variant],
        { color },
        center && { textAlign: "center" },
        style,
      ]}
      {...rest}
    />
  );
}
