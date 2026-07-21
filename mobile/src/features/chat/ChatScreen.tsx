import { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  TextInput,
  Pressable,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Speech from "expo-speech";
import { router } from "expo-router";
import Animated, { FadeInUp } from "react-native-reanimated";
import { Text } from "@/components/Text";
import { Markdown } from "@/components/Markdown";
import { IslamicPattern } from "@/components/decor";
import { colors, spacing, radius, gradients } from "@/theme/tokens";
import { streamChat } from "@/lib/api";
import { extractCitations } from "@/lib/citations";
import { supabase } from "@/lib/supabase";
import { useVoiceInput } from "@/features/voice/useVoiceInput";

/** Remove markdown so the spoken answer sounds natural. */
const forSpeech = (t: string) =>
  t
    .replace(/[#*>`_~]/g, "")
    .replace(/\(([^)]*\d+:\d+[^)]*)\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const uid = () => Math.random().toString(36).slice(2);

/**
 * The core RAG chat surface. Streams answers from the Vercel /api/chat endpoint
 * and renders tappable Surah:Ayah citations that jump into the reader.
 */
export function ChatScreen({ initialPrompt }: { initialPrompt?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const listRef = useRef<FlatList>(null);
  const chatIdRef = useRef<string | null>(null);

  // Speak (or stop) a message aloud.
  const speak = useCallback((id: string, content: string) => {
    if (speakingId === id) {
      Speech.stop();
      setSpeakingId(null);
      return;
    }
    Speech.stop();
    setSpeakingId(id);
    Speech.speak(forSpeech(content), {
      language: "en-US",
      onDone: () => setSpeakingId(null),
      onStopped: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  }, [speakingId]);

  // Voice input (dictation).
  const voice = useVoiceInput({
    onInterim: (t) => setInput(t),
    onFinal: (t) => setInput(t),
  });

  useEffect(() => () => Speech.stop(), []);

  const scrollToEnd = () =>
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;
      setInput("");
      setBusy(true);

      const userMsg: Message = { id: uid(), role: "user", content: trimmed };
      const assistantMsg: Message = { id: uid(), role: "assistant", content: "" };
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      scrollToEnd();

      try {
        let acc = "";
        for await (const chunk of streamChat(trimmed, history)) {
          acc += chunk;
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsg.id ? { ...m, content: acc } : m)),
          );
          scrollToEnd();
        }
        if (!acc) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id
                ? { ...m, content: "I couldn't generate a response. Please try again." }
                : m,
            ),
          );
        }
        persist(chatIdRef, trimmed, acc).catch(() => {});
        if (acc && autoSpeak) speak(assistantMsg.id, acc);
      } catch (e: any) {
        const detail =
          e?.message === "Failed to fetch"
            ? "Couldn't reach the API server. Is it running at the EXPO_PUBLIC_API_URL address? (Open that URL + /api/health in a browser to check.)"
            : e?.message ?? "Unknown error";
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsg.id ? { ...m, content: `⚠️ ${detail}` } : m,
          ),
        );
      } finally {
        setBusy(false);
        scrollToEnd();
      }
    },
    [busy, messages, autoSpeak, speak],
  );

  useEffect(() => {
    if (initialPrompt) send(initialPrompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl }}
        renderItem={({ item }) => (
          <Bubble message={item} speaking={speakingId === item.id} onSpeak={() => speak(item.id, item.content)} />
        )}
        ListEmptyComponent={<Empty onPick={send} />}
      />

      {voice.listening && (
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingVertical: spacing.sm, backgroundColor: colors.bgElevated }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger }} />
          <Text variant="caption" color={colors.textMuted}>
            Listening… speak your question
          </Text>
        </View>
      )}

      <View
        style={{
          flexDirection: "row",
          alignItems: "flex-end",
          gap: spacing.sm,
          padding: spacing.md,
          borderTopWidth: 1,
          borderTopColor: colors.line,
          backgroundColor: colors.bgElevated,
        }}
      >
        {/* Auto-speak toggle */}
        <Pressable
          onPress={() => {
            if (autoSpeak) Speech.stop();
            setAutoSpeak((v) => !v);
          }}
          style={{ width: 46, height: 46, borderRadius: radius.full, alignItems: "center", justifyContent: "center", backgroundColor: autoSpeak ? colors.surface : colors.bg, borderWidth: 1, borderColor: autoSpeak ? colors.gold : colors.line }}
        >
          <Ionicons name={autoSpeak ? "volume-high" : "volume-mute"} size={20} color={autoSpeak ? colors.gold : colors.textMuted} />
        </Pressable>

        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder={voice.listening ? "Listening…" : "Ask about the Qur'an…"}
          placeholderTextColor={colors.textFaint}
          multiline
          style={{
            flex: 1,
            maxHeight: 120,
            minHeight: 46,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: voice.listening ? colors.emerald : colors.line,
            backgroundColor: colors.bg,
            paddingHorizontal: spacing.lg,
            paddingTop: 12,
            color: colors.text,
            fontSize: 16,
          }}
          onSubmitEditing={() => send(input)}
        />

        {/* Mic (voice input) — shown when supported (web) */}
        {voice.supported && (
          <Pressable
            onPress={voice.toggle}
            style={{ width: 46, height: 46, borderRadius: radius.full, alignItems: "center", justifyContent: "center", backgroundColor: voice.listening ? colors.danger : colors.surface, borderWidth: 1, borderColor: voice.listening ? colors.danger : colors.line }}
          >
            <Ionicons name={voice.listening ? "stop" : "mic"} size={20} color={voice.listening ? colors.bg : colors.gold} />
          </Pressable>
        )}

        <Pressable
          onPress={() => send(input)}
          disabled={busy || !input.trim()}
          style={{
            width: 46,
            height: 46,
            borderRadius: radius.full,
            backgroundColor: busy || !input.trim() ? colors.surface : colors.emerald,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {busy ? (
            <ActivityIndicator color={colors.bg} size="small" />
          ) : (
            <Ionicons name="arrow-up" size={22} color={colors.bg} />
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ message, speaking, onSpeak }: { message: Message; speaking: boolean; onSpeak: () => void }) {
  const isUser = message.role === "user";
  const citations = isUser ? [] : extractCitations(message.content);
  const canSpeak = !isUser && !!message.content && message.content !== "…";

  return (
    <Animated.View
      entering={FadeInUp.duration(250)}
      style={{
        alignSelf: isUser ? "flex-end" : "flex-start",
        maxWidth: "88%",
        marginBottom: spacing.md,
      }}
    >
      <View
        style={{
          backgroundColor: isUser ? colors.emeraldDeep : colors.bgElevated,
          borderWidth: isUser ? 0 : 1,
          borderColor: colors.line,
          borderRadius: radius.lg,
          padding: spacing.lg,
        }}
      >
        {isUser ? (
          <Text variant="body" color={colors.text}>
            {message.content}
          </Text>
        ) : (
          <Markdown text={message.content || "…"} />
        )}

        {canSpeak && (
          <Pressable onPress={onSpeak} hitSlop={8} style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: spacing.md, alignSelf: "flex-start" }}>
            <Ionicons name={speaking ? "stop-circle" : "volume-high-outline"} size={16} color={colors.gold} />
            <Text variant="caption" color={colors.gold}>
              {speaking ? "Stop" : "Listen"}
            </Text>
          </Pressable>
        )}
      </View>

      {citations.length > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginTop: spacing.sm }}>
          {citations.map((c) => (
            <Pressable
              key={c.label}
              onPress={() => router.push(`/surah/${c.surah}?ayah=${c.ayah}`)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: spacing.md,
                paddingVertical: 6,
                borderRadius: radius.full,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.line,
              }}
            >
              <Ionicons name="book-outline" size={13} color={colors.gold} />
              <Text variant="caption" color={colors.gold}>
                {c.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </Animated.View>
  );
}

const SUGGESTED = [
  "What does the Qur'an say about anxiety?",
  "Explain the meaning of Surah Al-Fatiha",
  "How do I make sincere repentance?",
  "What is the story of Prophet Yusuf?",
];

function Empty({ onPick }: { onPick: (q: string) => void }) {
  return (
    <View style={{ paddingTop: spacing.xl }}>
      <View
        style={{
          borderRadius: radius.xl,
          overflow: "hidden",
          borderWidth: 1,
          borderColor: colors.glassBorder,
          marginBottom: spacing.xl,
        }}
      >
        <LinearGradient colors={gradients.royal} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: spacing.xl, alignItems: "center" }}>
          <IslamicPattern color={colors.gold} opacity={0.08} tile={44} />
          <View
            style={{
              width: 66,
              height: 66,
              borderRadius: radius.full,
              backgroundColor: colors.glassStrong,
              borderWidth: 1,
              borderColor: colors.glassBorder,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="sparkles" size={28} color={colors.gold} />
          </View>
          <Text variant="h2" center color={colors.text} style={{ marginTop: spacing.md }}>
            Ask anything about the Qur'an
          </Text>
          <Text variant="body" color={colors.goldSoft} center style={{ marginTop: spacing.xs, opacity: 0.95 }}>
            Every answer is grounded in the Qur'an and cites the verses it draws from.
          </Text>
        </LinearGradient>
      </View>

      <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
        TRY ASKING
      </Text>
      {SUGGESTED.map((q) => (
        <Pressable
          key={q}
          onPress={() => onPick(q)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.md,
            padding: spacing.lg,
            marginBottom: spacing.sm,
            borderRadius: radius.lg,
            backgroundColor: colors.bgElevated,
            borderWidth: 1,
            borderColor: colors.line,
          }}
        >
          <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.emeraldSoft} />
          <Text variant="body" style={{ flex: 1 }}>
            {q}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Best-effort persistence of the exchange (skips silently if not signed in). */
async function persist(
  chatIdRef: { current: string | null },
  userText: string,
  assistantText: string,
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  if (!chatIdRef.current) {
    const { data } = await supabase
      .from("chats")
      .insert({ user_id: user.id, title: userText.slice(0, 60) })
      .select("id")
      .single();
    chatIdRef.current = data?.id ?? null;
  }
  if (!chatIdRef.current) return;

  await supabase.from("messages").insert([
    { chat_id: chatIdRef.current, role: "user", content: userText },
    { chat_id: chatIdRef.current, role: "assistant", content: assistantText },
  ]);
}
