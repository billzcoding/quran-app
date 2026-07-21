import { useEffect, useRef, useState } from "react";
import { View, FlatList, TextInput, Pressable, KeyboardAvoidingView, Platform, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import Animated, { FadeInUp } from "react-native-reanimated";
import { Text } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { getThread, sendMessage, sendAudioMessage, sendImageMessage, markRead, subscribeIncoming, editMessage, deleteMessage, DM } from "@/features/community/api";
import { uploadMedia } from "@/features/social/api";
import { useVoiceRecorder, fmtElapsed } from "@/features/community/useVoiceRecorder";
import { supabase } from "@/lib/supabase";

const timeOf = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const y = new Date();
  y.setDate(today.getDate() - 1);
  const key = (x: Date) => `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`;
  if (key(d) === key(today)) return "Today";
  if (key(d) === key(y)) return "Yesterday";
  return d.toLocaleDateString(undefined, { month: "long", day: "numeric" });
}

export default function DirectMessage() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const otherId = String(id);
  const [meId, setMeId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DM[]>([]);
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<DM | null>(null);
  const [other, setOther] = useState<{ name: string; role: string; avatar_url?: string | null }>({ name: typeof name === "string" ? name : "Member", role: "learner" });
  const [sendingVoice, setSendingVoice] = useState(false);
  const recorder = useVoiceRecorder();
  const listRef = useRef<FlatList>(null);

  const scrollEnd = () => setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 60);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMeId(data.user?.id ?? null));
    supabase
      .from("profiles")
      .select("display_name, role, avatar_url")
      .eq("id", otherId)
      .single()
      .then(({ data }) => {
        if (data) setOther({ name: (data as any).display_name || (typeof name === "string" ? name : "Member"), role: (data as any).role || "learner", avatar_url: (data as any).avatar_url });
      });
    getThread(otherId).then((m) => {
      setMessages(m);
      scrollEnd();
    });
    markRead(otherId);
    const unsub = subscribeIncoming((m) => {
      if (m.sender_id === otherId) {
        setMessages((prev) => [...prev, m]);
        markRead(otherId);
        scrollEnd();
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otherId]);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    // Editing an existing message?
    if (editingId) {
      const id = editingId;
      setEditingId(null);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, content: text, edited: true } : m)));
      editMessage(id, text).catch(() => {});
      return;
    }
    try {
      const m = await sendMessage(otherId, text);
      if (m) {
        setMessages((prev) => [...prev, m]);
        scrollEnd();
      }
    } catch {
      /* ignore */
    }
  };

  const del = async (m: DM) => {
    setActionMsg(null);
    setMessages((prev) => prev.filter((x) => x.id !== m.id));
    deleteMessage(m.id).catch(() => {});
  };
  const startEdit = (m: DM) => {
    setActionMsg(null);
    setEditingId(m.id);
    setInput(m.content);
  };

  const startVoice = async () => {
    const ok = await recorder.start();
    if (!ok) {
      /* mic permission denied or unsupported */
    }
  };
  const sendPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, quality: 0.7 });
    if (res.canceled || !res.assets[0]) return;
    try {
      const url = await uploadMedia(res.assets[0].uri, "image");
      const m = await sendImageMessage(otherId, url);
      if (m) {
        setMessages((prev) => [...prev, m]);
        scrollEnd();
      }
    } catch {
      /* ignore */
    }
  };

  const sendVoice = async () => {
    setSendingVoice(true);
    const uri = await recorder.stop();
    if (uri) {
      try {
        const url = await uploadMedia(uri, "audio");
        const m = await sendAudioMessage(otherId, url);
        if (m) {
          setMessages((prev) => [...prev, m]);
          scrollEnd();
        }
      } catch {
        /* ignore */
      }
    }
    setSendingVoice(false);
  };

  const roleColor = other.role === "scholar" ? colors.gold : other.role === "student" ? colors.emeraldSoft : colors.textMuted;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      {/* Custom header with avatar */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderBottomWidth: 1, borderBottomColor: colors.line }}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color={colors.gold} />
        </Pressable>
        <Pressable
          onPress={() => router.push(`/user/${otherId}?name=${encodeURIComponent(other.name)}`)}
          style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.md }}
        >
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: roleColor, overflow: "hidden" }}>
            {other.avatar_url ? (
              <Image source={{ uri: other.avatar_url }} style={{ width: 40, height: 40 }} resizeMode="cover" />
            ) : (
              <Text variant="bodyStrong" color={roleColor}>
                {other.name[0]?.toUpperCase()}
              </Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong" numberOfLines={1}>
              {other.name}
            </Text>
            <Text variant="caption" color={roleColor} style={{ fontSize: 11 }}>
              {other.role === "scholar" ? "Scholar" : other.role === "student" ? "Student" : "Learner"}
            </Text>
          </View>
        </Pressable>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: spacing.lg }}
          ListEmptyComponent={
            <View style={{ alignItems: "center", marginTop: spacing["3xl"] }}>
              <Ionicons name="chatbubbles-outline" size={44} color={colors.textFaint} />
              <Text variant="body" color={colors.textMuted} center style={{ marginTop: spacing.md }}>
                Say salaam and start the conversation.
              </Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const mine = item.sender_id === meId;
            const prev = messages[index - 1];
            const showDay = !prev || dayLabel(prev.created_at) !== dayLabel(item.created_at);
            return (
              <>
                {showDay && (
                  <View style={{ alignItems: "center", marginVertical: spacing.md }}>
                    <View style={{ paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: radius.full, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line }}>
                      <Text variant="caption" color={colors.textFaint} style={{ fontSize: 11 }}>
                        {dayLabel(item.created_at)}
                      </Text>
                    </View>
                  </View>
                )}
                <Animated.View entering={FadeInUp.duration(180)} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "80%", marginBottom: spacing.sm }}>
                  <Pressable
                    onLongPress={() => mine && setActionMsg(item)}
                    delayLongPress={300}
                    style={{
                      backgroundColor: mine ? colors.emerald : colors.bgElevated,
                      borderWidth: mine ? 0 : 1,
                      borderColor: colors.line,
                      borderRadius: radius.lg,
                      borderBottomRightRadius: mine ? 6 : radius.lg,
                      borderBottomLeftRadius: mine ? radius.lg : 6,
                      paddingHorizontal: spacing.lg,
                      paddingVertical: spacing.md,
                    }}
                  >
                    {item.type === "image" && item.media_url ? (
                      <Image source={{ uri: item.media_url }} style={{ width: 210, height: 210, borderRadius: radius.md }} resizeMode="cover" />
                    ) : item.type === "audio" && item.media_url ? (
                      <AudioBubble uri={item.media_url} mine={mine} />
                    ) : (
                      <Text variant="body" color={mine ? colors.bg : colors.text}>
                        {item.content}
                      </Text>
                    )}
                  </Pressable>
                  <Text variant="caption" color={colors.textFaint} style={{ fontSize: 10, marginTop: 3, alignSelf: mine ? "flex-end" : "flex-start" }}>
                    {timeOf(item.created_at)}
                    {item.edited ? " · edited" : ""}
                    {mine ? "  ·  hold to edit" : ""}
                  </Text>
                </Animated.View>
              </>
            );
          }}
        />

        {editingId && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line }}>
            <Ionicons name="create-outline" size={16} color={colors.gold} />
            <Text variant="caption" color={colors.gold} style={{ flex: 1 }}>
              Editing message
            </Text>
            <Pressable onPress={() => { setEditingId(null); setInput(""); }} hitSlop={8}>
              <Text variant="caption" color={colors.textMuted}>
                Cancel
              </Text>
            </Pressable>
          </View>
        )}

        {recorder.recording ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bgElevated }}>
            <Pressable onPress={() => recorder.cancel()} hitSlop={10} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </Pressable>
            <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.danger }} />
              <Text variant="bodyStrong" color={colors.text}>
                Recording {fmtElapsed(recorder.elapsed)}
              </Text>
            </View>
            <Pressable onPress={sendVoice} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.emerald, alignItems: "center", justifyContent: "center" }}>
              {sendingVoice ? <Ionicons name="hourglass-outline" size={20} color={colors.bg} /> : <Ionicons name="send" size={20} color={colors.bg} />}
            </Pressable>
          </View>
        ) : (
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: spacing.sm, padding: spacing.md, borderTopWidth: editingId ? 0 : 1, borderTopColor: colors.line, backgroundColor: colors.bgElevated }}>
            <Pressable onPress={sendPhoto} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name="image-outline" size={22} color={colors.emeraldSoft} />
            </Pressable>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Message…"
              placeholderTextColor={colors.textFaint}
              multiline
              onSubmitEditing={send}
              style={{ flex: 1, maxHeight: 120, minHeight: 46, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bg, paddingHorizontal: spacing.lg, paddingTop: 12, color: colors.text, fontSize: 16 }}
            />
            {input.trim() ? (
              <Pressable onPress={send} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.emerald, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="arrow-up" size={22} color={colors.bg} />
              </Pressable>
            ) : (
              <Pressable onPress={startVoice} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" }}>
                <Ionicons name="mic" size={22} color={colors.gold} />
              </Pressable>
            )}
          </View>
        )}
      </KeyboardAvoidingView>

      {/* Long-press action sheet for own messages */}
      {actionMsg && (
        <Pressable onPress={() => setActionMsg(null)} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: colors.bgElevated, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg, gap: spacing.sm, borderTopWidth: 1, borderColor: colors.line }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, alignSelf: "center", marginBottom: spacing.sm }} />
            <Pressable onPress={() => startEdit(actionMsg)} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surface }}>
              <Ionicons name="create-outline" size={22} color={colors.gold} />
              <Text variant="bodyStrong">Edit message</Text>
            </Pressable>
            <Pressable onPress={() => del(actionMsg)} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surface }}>
              <Ionicons name="trash-outline" size={22} color={colors.danger} />
              <Text variant="bodyStrong" color={colors.danger}>
                Delete message
              </Text>
            </Pressable>
            <Pressable onPress={() => setActionMsg(null)} style={{ alignItems: "center", padding: spacing.lg }}>
              <Text variant="bodyStrong" color={colors.textMuted}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </Pressable>
      )}
    </SafeAreaView>
  );
}

function AudioBubble({ uri, mine }: { uri: string; mine: boolean }) {
  const [playing, setPlaying] = useState(false);
  const soundRef = useRef<Audio.Sound | null>(null);
  const fg = mine ? colors.bg : colors.gold;

  useEffect(() => {
    return () => {
      soundRef.current?.unloadAsync();
    };
  }, []);

  const toggle = async () => {
    try {
      if (playing) {
        await soundRef.current?.pauseAsync();
        setPlaying(false);
        return;
      }
      if (soundRef.current) {
        await soundRef.current.playAsync();
        setPlaying(true);
        return;
      }
      const { sound } = await Audio.Sound.createAsync({ uri }, { shouldPlay: true });
      soundRef.current = sound;
      setPlaying(true);
      sound.setOnPlaybackStatusUpdate((s: any) => {
        if (s.isLoaded && s.didJustFinish) {
          setPlaying(false);
          sound.setPositionAsync(0);
        }
      });
    } catch {
      setPlaying(false);
    }
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, minWidth: 160 }}>
      <Pressable onPress={toggle}>
        <Ionicons name={playing ? "pause-circle" : "play-circle"} size={30} color={fg} />
      </Pressable>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 3, flex: 1 }}>
        {[6, 12, 8, 16, 10, 14, 7, 12, 9].map((h, i) => (
          <View key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: fg, opacity: 0.7 }} />
        ))}
      </View>
      <Ionicons name="mic" size={14} color={fg} />
    </View>
  );
}
