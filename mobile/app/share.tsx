import { useRef, useState } from "react";
import { View, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Text, Button, Header } from "@/components";
import { colors, spacing } from "@/theme/tokens";
import { ShareCard } from "@/features/share/ShareCard";

/**
 * Verse share screen — renders the exportable card and saves/shares it as a PNG.
 * Web: triggers a download. Native: opens the share sheet (expo-sharing).
 */
export default function ShareScreen() {
  const params = useLocalSearchParams<{ arabic?: string; translation?: string; reference?: string }>();
  const cardRef = useRef<View>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const onShare = async () => {
    try {
      setBusy(true);
      setNote(null);
      if (Platform.OS === "web") {
        const uri = await captureRef(cardRef, { format: "png", quality: 1, result: "data-uri" });
        const a = document.createElement("a");
        a.href = uri as string;
        a.download = "quran-ayah.png";
        a.click();
        setNote("Image downloaded ✓");
      } else {
        const uri = await captureRef(cardRef, { format: "png", quality: 1 });
        if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri);
      }
    } catch (e: any) {
      setNote("Couldn't create the image. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Share verse" subtitle="A beautiful card to share" />

      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg }}>
        <Animated.View entering={ZoomIn.duration(350)} ref={cardRef} collapsable={false}>
          <ShareCard
            arabic={params.arabic ?? ""}
            translation={params.translation || undefined}
            reference={params.reference || undefined}
          />
        </Animated.View>

        {note && (
          <Text variant="caption" color={colors.emeraldSoft} style={{ marginTop: spacing.lg }}>
            {note}
          </Text>
        )}
      </View>

      <View style={{ padding: spacing.lg }}>
        <Button
          label={Platform.OS === "web" ? "Download image" : "Share verse"}
          loading={busy}
          onPress={onShare}
        />
      </View>
    </SafeAreaView>
  );
}
