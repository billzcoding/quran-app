import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { Text } from "@/components/Text";
import { ChatScreen } from "@/features/chat/ChatScreen";
import { colors, spacing } from "@/theme/tokens";

/**
 * Chat tab — hosts the full RAG conversation. An optional ?q= param (e.g. from
 * the Home "Ask anything" card) seeds the first question.
 */
export default function ChatTab() {
  const { q } = useLocalSearchParams<{ q?: string }>();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.sm }}>
        <Text variant="h1">Qur'an Chat</Text>
      </View>
      <ChatScreen initialPrompt={typeof q === "string" ? q : undefined} />
    </SafeAreaView>
  );
}
