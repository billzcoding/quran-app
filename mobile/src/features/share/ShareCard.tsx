import { View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Text } from "@/components/Text";
import { colors, spacing, radius, gradients } from "@/theme/tokens";

export const SHARE_W = 340;
export const SHARE_H = 460;

/**
 * The designed, exportable verse card. Built entirely from gradients + Views
 * (no SVG) so it captures cleanly to an image on both web and native.
 */
export function ShareCard({
  arabic,
  translation,
  reference,
}: {
  arabic: string;
  translation?: string | null;
  reference?: string;
}) {
  return (
    <LinearGradient
      colors={gradients.hero}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: SHARE_W,
        height: SHARE_H,
        borderRadius: radius.xl,
        overflow: "hidden",
        padding: spacing.xl,
        justifyContent: "space-between",
      }}
    >
      {/* Decorative rotated squares (8-point star hint) + glow */}
      <View pointerEvents="none" style={{ position: "absolute", top: -60, right: -60 }}>
        <View
          style={{
            width: 200,
            height: 200,
            borderRadius: 100,
            backgroundColor: colors.mint,
            opacity: 0.14,
          }}
        />
      </View>
      {[0, 45].map((deg) => (
        <View
          key={deg}
          pointerEvents="none"
          style={{
            position: "absolute",
            top: SHARE_H / 2 - 120,
            left: SHARE_W / 2 - 120,
            width: 240,
            height: 240,
            borderRadius: 28,
            borderWidth: 1,
            borderColor: colors.gold,
            opacity: 0.08,
            transform: [{ rotate: `${deg}deg` }],
          }}
        />
      ))}

      {/* Header wordmark */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Ionicons name="moon" size={18} color={colors.goldSoft} />
        <Text variant="caption" color={colors.goldSoft}>
          QUR'AN CHAT
        </Text>
      </View>

      {/* Verse */}
      <View style={{ alignItems: "center" }}>
        <Text
          style={{ fontFamily: "Amiri", fontSize: 34, lineHeight: 62, textAlign: "center" }}
          color={colors.text}
        >
          {arabic}
        </Text>
        {translation ? (
          <Text
            variant="body"
            color={colors.text}
            center
            style={{ marginTop: spacing.lg, opacity: 0.92, fontSize: 15, lineHeight: 22 }}
          >
            "{translation}"
          </Text>
        ) : null}
      </View>

      {/* Footer */}
      <View style={{ alignItems: "center" }}>
        <View style={{ height: 1, width: 60, backgroundColor: colors.goldSoft, opacity: 0.5, marginBottom: spacing.md }} />
        {reference ? (
          <Text variant="bodyStrong" color={colors.gold}>
            {reference}
          </Text>
        ) : null}
      </View>
    </LinearGradient>
  );
}
