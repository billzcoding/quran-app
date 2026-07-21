import "../global.css";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useAppStore } from "@/store/useAppStore";
import { colors } from "@/theme/tokens";

// To enable the authentic Amiri mushaf font:
//   1. Run `npm run fonts` (downloads Amiri into assets/fonts)
//   2. Uncomment the useFonts block below and gate rendering on it.
// Until then the app falls back to the system serif — Arabic still renders.
// import { useFonts } from "expo-font";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

export default function RootLayout() {
  const hydrate = useAppStore((s) => s.hydrate);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (hydrated) SplashScreen.hideAsync();
  }, [hydrated]);

  if (!hydrated) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.bg }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              animation: "fade",
            }}
          >
            <Stack.Screen name="index" />
            <Stack.Screen name="(onboarding)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="surah/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="prayer" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="finder" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="trivia" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="prophets" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="videos" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="about" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="lessons" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="lesson/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="top-questions" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="verses" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="offers" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="tasbih" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="names" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="duas" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="hijri" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="mosques" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="bookmarks" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="journal" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="settings" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="reminders" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="hifz" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="hifz-test" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="learn" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="topics" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="guidance" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="study" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="community" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="community-profile" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="messages" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="dm/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="feed" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="user/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="post/[id]" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="notifications" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="guidelines" options={{ animation: "slide_from_right" }} />
            <Stack.Screen name="player/[id]" options={{ animation: "slide_from_bottom" }} />
            <Stack.Screen name="share" options={{ animation: "slide_from_bottom", presentation: "modal" }} />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
