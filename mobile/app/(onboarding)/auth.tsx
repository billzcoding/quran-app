import { useState } from "react";
import { View, TextInput, Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { Ionicons } from "@expo/vector-icons";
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
  const [awaitingConfirm, setAwaitingConfirm] = useState<string | null>(null);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const draft = useAppStore((s) => s.draftProfile);

  const finish = async () => {
    // Save onboarding answers WITHOUT clobbering an existing profile.
    // Only fields the user actually chose this session are written — so a
    // returning user (empty draft) never has their saved role/prefs reset.
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const patch: Record<string, any> = {};
        if (draft.role) patch.role = draft.role;
        if (draft.language) patch.language = draft.language;
        if (draft.translationId) patch.translation_id = draft.translationId;
        if (draft.reciterId) patch.reciter_id = draft.reciterId;
        if (draft.goals && draft.goals.length) patch.goals = draft.goals;
        if (draft.lifeMoment) patch.life_moment = draft.lifeMoment;
        if (Object.keys(patch).length) {
          await supabase.from("profiles").update(patch).eq("id", user.id);
        }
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
          setAwaitingConfirm(email);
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

  if (awaitingConfirm) {
    return (
      <Screen>
        <IslamicPattern color={colors.gold} opacity={0.05} tile={54} />
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.md }}>
          <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line }}>
            <Ionicons name="mail-open-outline" size={38} color={colors.gold} />
          </View>
          <Text variant="h1" center style={{ marginTop: spacing.md }}>
            Check your inbox
          </Text>
          <Text variant="body" color={colors.textMuted} center>
            We've sent a confirmation link to
          </Text>
          <Text variant="bodyStrong" color={colors.gold} center>
            {awaitingConfirm}
          </Text>
          <Text variant="caption" color={colors.textFaint} center style={{ marginTop: spacing.xs, maxWidth: 300 }}>
            Tap the link in that email, then come back and sign in. Don't forget to check spam.
          </Text>

          <View style={{ height: spacing.lg }} />
          <Button
            label="I've confirmed — Sign in"
            onPress={() => {
              setMode("signin");
              setAwaitingConfirm(null);
            }}
          />
          <Button label="Use a different email" variant="ghost" onPress={() => setAwaitingConfirm(null)} />
        </View>
      </Screen>
    );
  }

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
