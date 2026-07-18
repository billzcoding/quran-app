import { useState } from "react";
import { View, Pressable, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  withSpring,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Text } from "./Text";
import { colors, radius, spacing } from "@/theme/tokens";

const META: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap }> = {
  index: { label: "Today", icon: "sunny" },
  chat: { label: "Chat", icon: "chatbubbles" },
  read: { label: "Read", icon: "book" },
  explore: { label: "Explore", icon: "compass" },
  profile: { label: "Profile", icon: "person" },
};

/**
 * Custom floating tab bar: a translucent glass pill with a sliding active
 * indicator and springy icon feedback. Replaces the default bar for a more
 * premium, distinctive feel.
 */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const [barWidth, setBarWidth] = useState(0);
  const insets = useSafeAreaInsets();
  const pad = 6;
  const count = state.routes.length;
  const itemWidth = barWidth > 0 ? (barWidth - pad * 2) / count : 0;

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(state.index * itemWidth + pad, { damping: 16, stiffness: 140 }) }],
    width: itemWidth,
  }));

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: "transparent",
        paddingBottom: Math.max(insets.bottom, 12),
        paddingTop: 6,
      }}
    >
      <View
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={{
          flexDirection: "row",
          marginHorizontal: spacing.lg,
          borderRadius: radius.full,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.glassBorder,
          maxWidth: 480,
          width: "92%",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.35,
          shadowRadius: 20,
          elevation: 12,
        }}
      >
        <BlurView
          intensity={40}
          tint="dark"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(10,26,21,0.82)" }}
        />

        {/* Sliding active pill */}
        {itemWidth > 0 && (
          <Animated.View
            style={[
              {
                position: "absolute",
                top: pad,
                bottom: pad,
                borderRadius: radius.full,
                backgroundColor: colors.emerald,
              },
              pillStyle,
            ]}
          />
        )}

        <View style={{ flexDirection: "row", padding: pad, flex: 1 }}>
          {state.routes.map((route, i) => {
            const meta = META[route.name] ?? { label: route.name, icon: "ellipse" };
            const focused = state.index === i;
            return (
              <TabItem
                key={route.key}
                label={meta.label}
                icon={meta.icon}
                focused={focused}
                onPress={() => {
                  if (Platform.OS !== "web") {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  }
                  const event = navigation.emit({
                    type: "tabPress",
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
                }}
              />
            );
          })}
        </View>
      </View>
    </View>
  );
}

function TabItem({
  label,
  icon,
  focused,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  focused: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(focused ? 1.06 : 1, { damping: 12 }) }],
  }));

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => (scale.value = withTiming(0.9, { duration: 80 }))}
      onPressOut={() => (scale.value = withTiming(1, { duration: 80 }))}
      style={{ flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 10, gap: 2 }}
    >
      <Animated.View style={aStyle}>
        <Ionicons
          name={focused ? icon : (`${icon}-outline` as keyof typeof Ionicons.glyphMap)}
          size={22}
          color={focused ? colors.bg : colors.textMuted}
        />
      </Animated.View>
      <Text variant="caption" color={focused ? colors.bg : colors.textFaint} style={{ fontSize: 10.5 }}>
        {label}
      </Text>
    </Pressable>
  );
}
