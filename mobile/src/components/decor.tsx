import { useId, useMemo } from "react";
import { View, ViewStyle } from "react-native";
import Svg, { Defs, Pattern, Path, Rect, G, Circle } from "react-native-svg";
import { colors } from "@/theme/tokens";

const seeded = (i: number) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

/** A field of faint stars (deterministic positions). Great behind night heroes. */
export function StarField({
  count = 28,
  color = colors.goldSoft,
  style,
}: {
  count?: number;
  color?: string;
  style?: ViewStyle;
}) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: `${(seeded(i) * 100).toFixed(2)}%`,
        top: `${(seeded(i + 50) * 100).toFixed(2)}%`,
        size: 1.4 + seeded(i + 9) * 2.6,
        op: 0.2 + seeded(i + 3) * 0.6,
      })),
    [count],
  );
  return (
    <View style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }, style]} pointerEvents="none">
      {stars.map((s, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: s.left as any,
            top: s.top as any,
            width: s.size,
            height: s.size,
            borderRadius: s.size / 2,
            backgroundColor: color,
            opacity: s.op,
          }}
        />
      ))}
    </View>
  );
}

/**
 * Decorative vector art — authentic, crisp, and asset-free.
 * These layer behind content to give the app a premium, on-brand feel:
 *  - IslamicPattern: a tiling 8-pointed-star (Rub el Hizb) lattice
 *  - MosqueSilhouette: a skyline of domes + minarets
 *  - Crescent: a glowing crescent moon
 */

export function IslamicPattern({
  color = colors.gold,
  opacity = 0.08,
  tile = 54,
  style,
}: {
  color?: string;
  opacity?: number;
  tile?: number;
  style?: ViewStyle;
}) {
  const id = useId().replace(/:/g, "");
  const c = tile / 2;
  const d = c * 0.8; // diamond reach
  const s = c * 0.52; // square reach

  return (
    <View style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }, style]} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id={`p${id}`} width={tile} height={tile} patternUnits="userSpaceOnUse">
            <G stroke={color} strokeOpacity={opacity} strokeWidth={1} fill="none">
              {/* rotated square (diamond) */}
              <Path d={`M${c} ${c - d} L${c + d} ${c} L${c} ${c + d} L${c - d} ${c} Z`} />
              {/* upright square → together they form an 8-point star */}
              <Path d={`M${c - s} ${c - s} L${c + s} ${c - s} L${c + s} ${c + s} L${c - s} ${c + s} Z`} />
            </G>
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#p${id})`} />
      </Svg>
    </View>
  );
}

export function MosqueSilhouette({
  color = colors.bg,
  height = 76,
  opacity = 1,
  style,
}: {
  color?: string;
  height?: number;
  opacity?: number;
  style?: ViewStyle;
}) {
  // A stylized skyline: two minarets + three domes on a 400×80 canvas.
  const d = [
    "M0 80 L0 60 L40 60 L40 30",
    "A6 6 0 0 1 52 30 L52 60",
    "L85 60 A36 40 0 0 1 155 60",
    "L165 60 A56 62 0 0 1 275 60",
    "L285 60 A36 40 0 0 1 355 60",
    "L360 60 L360 30 A6 6 0 0 1 372 30 L372 60",
    "L400 60 L400 80 Z",
  ].join(" ");

  return (
    <View style={[{ position: "absolute", left: 0, right: 0, bottom: 0, height }, style]} pointerEvents="none">
      <Svg width="100%" height={height} viewBox="0 0 400 80" preserveAspectRatio="none">
        {/* finials */}
        <G fill={color} opacity={opacity}>
          <Circle cx="220" cy="8" r="3" />
          <Circle cx="46" cy="24" r="2.5" />
          <Circle cx="366" cy="24" r="2.5" />
          <Path d={d} />
        </G>
      </Svg>
    </View>
  );
}

export function Crescent({
  size = 84,
  color = colors.goldSoft,
  style,
}: {
  size?: number;
  color?: string;
  style?: ViewStyle;
}) {
  return (
    <View style={style} pointerEvents="none">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Path
          d="M72 50 A30 30 0 1 1 46 20 A24 24 0 1 0 72 50 Z"
          fill={color}
        />
      </Svg>
    </View>
  );
}
