import { useState } from "react";
import { View, TextInput, Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { router } from "expo-router";
import { Text, Button, Screen, IslamicPattern, Crescent } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { signInWithApple, signInWithEmail, signUpWithEmail } from "@/lib/auth";
import { useAppStore } from "@/store/useAppStore";
import { supabase } from "@/lib/supabase";

/**
 * Auth screen — Sign in with Apple (one tap) + email fallback.
 * On success we mark onboarding complete and enter the app.
 * NOTE: works only in a dev-client / real build (Apple auth is native).
 */
export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const draft = useAppStore((s) => s.draftProfile);

  const finish = async () => {
    // Persist the onboarding answers to the user's profile (only possible when
    // signed in; guests keep the choices locally via the store).
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("profiles").upsert({
          id: user.id,
          language: draft.language ?? "en",
          translation_id: draft.translationId ?? "en.sahih",
          reciter_id: draft.reciterId ?? "alafasy",
          goals: draft.goals ?? [],
          life_moment: draft.lifeMoment ?? null,
        });
      }
    } catch {
      /* non-blocking — don't trap the user in onboarding on a write error */
    }
    await completeOnboarding();
    router.replace("/(tabs)");
  };

  const handleApple = async () => {
    try {
      setLoading(true);
      setError(null);
      await signInWithApple();
      await finish();
    } catch (e: any) {
      if (e?.code !== "ERR_REQUEST_CANCELED") {
        setError(e?.message ?? "Sign in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmail = async () => {
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }
    try {
      setLoading(true);
      setError(null);
      if (mode === "signup") {
        const data = await signUpWithEmail(email, password);
        // If email confirmation is ON in Supabase, signUp returns no session.
        if (!data.session) {
          setError(
            "Account created, but this project requires email confirmation. Turn it off in Supabase (Authentication → Providers → Email → 'Confirm email' OFF) to sign in instantly, or confirm via the email link.",
          );
          return;
        }
      } else {
        await signInWithEmail(email, password);
      }
      await finish();
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <IslamicPattern color={colors.gold} opacity={0.05} tile={54} />
      <View style={{ flex: 1, justifyContent: "center", gap: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.sm }}>
          <Crescent size={34} color={colors.goldSoft} />
          <Text variant="caption" color={colors.goldSoft}>
            QUR'AN CHAT
          </Text>
        </View>
        <Text variant="h1">{mode === "signup" ? "Create your account" : "Welcome back"}</Text>
        <Text variant="body" color={colors.textMuted} style={{ marginBottom: spacing.lg }}>
          Save your bookmarks, chat history, and daily streak.
        </Text>

        {Platform.OS === "ios" && (
          <AppleAuthentication.AppleAuthenticationButton
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
            buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
            cornerRadius={radius.full}
            style={{ height: 54, width: "100%" }}
            onPress={handleApple}
          />
        )}

        <Text variant="caption" color={colors.textFaint} center style={{ marginVertical: spacing.sm }}>
          or use email
        </Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.textFaint}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={inputStyle}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={colors.textFaint}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={inputStyle}
        />

        {error && (
          <View
            style={{
              backgroundColor: "rgba(224,108,108,0.12)",
              borderWidth: 1,
              borderColor: colors.danger,
              borderRadius: radius.md,
              padding: spacing.md,
            }}
          >
            <Text variant="caption" color={colors.danger}>
              {error}
            </Text>
          </View>
        )}

        <Button
          label={mode === "signup" ? "Sign up" : "Sign in"}
          loading={loading}
          onPress={handleEmail}
          style={{ marginTop: spacing.sm }}
        />
        <Button
          label={mode === "signup" ? "I already have an account" : "Create an account"}
          variant="ghost"
          onPress={() => setMode(mode === "signup" ? "signin" : "signup")}
        />

        <Button
          label="Skip for now"
          variant="ghost"
          onPress={finish}
          style={{ marginTop: spacing.lg }}
        />
      </View>
    </Screen>
  );
}

const inputStyle = {
  height: 52,
  borderRadius: radius.md,
  borderWidth: 1,
  borderColor: colors.line,
  backgroundColor: colors.bgElevated,
  paddingHorizontal: spacing.lg,
  color: colors.text,
  fontSize: 16,
} as const;
