import { Tabs } from "expo-router";
import { TabBar } from "@/components/TabBar";

/**
 * Bottom tabs — Today · Chat · Read · Explore · Profile.
 * Uses a custom glass tab bar with a sliding active pill (see TabBar.tsx).
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <TabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Today" }} />
      <Tabs.Screen name="chat" options={{ title: "Chat" }} />
      <Tabs.Screen name="read" options={{ title: "Read" }} />
      <Tabs.Screen name="explore" options={{ title: "Explore" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
