import { Redirect } from "expo-router";
import { useAppStore } from "@/store/useAppStore";

/**
 * Entry gate: send first-time users into onboarding, everyone else to the app.
 */
export default function Index() {
  const onboardingComplete = useAppStore((s) => s.onboardingComplete);
  return (
    <Redirect href={onboardingComplete ? "/(tabs)" : "/(onboarding)/welcome"} />
  );
}
