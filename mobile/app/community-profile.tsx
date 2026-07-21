import { useEffect, useState } from "react";
import { View, ScrollView, TextInput, Pressable, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { Text, Header, Button } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";
import { getMyProfile, updateMyProfile, Role } from "@/features/community/api";
import { uploadMedia } from "@/features/social/api";

const ROLES: { value: Role; label: string; desc: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "learner", label: "Learner", desc: "Learning for myself", icon: "book-outline" },
  { value: "student", label: "Student", desc: "Studying with teachers", icon: "school-outline" },
  { value: "scholar", label: "Scholar / Teacher", desc: "I teach others", icon: "ribbon-outline" },
];

export default function CommunityProfile() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [role, setRole] = useState<Role>("learner");
  const [name, setName] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null); // existing url OR a freshly-picked local uri
  const [avatarChanged, setAvatarChanged] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyProfile().then((p) => {
      if (p) {
        setRole(p.role ?? "learner");
        setName(p.display_name ?? "");
        setCountry(p.country ?? "");
        setCity(p.city ?? "");
        setHeadline(p.headline ?? "");
        setBio(p.bio ?? "");
        setSpecialties((p.specialties ?? []).join(", "));
        setIsPublic(p.is_public ?? false);
        setIsPrivate(p.is_private ?? false);
        setAvatar(p.avatar_url ?? null);
      }
      setLoading(false);
    });
  }, []);

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets?.[0]?.uri) {
      setAvatar(res.assets[0].uri);
      setAvatarChanged(true);
    }
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      let avatarUrl = avatar;
      if (avatarChanged && avatar) {
        avatarUrl = await uploadMedia(avatar, "image"); // upload the picked file → public URL
      }
      await updateMyProfile({
        role,
        display_name: name.trim() || null,
        country: country.trim() || null,
        city: city.trim() || null,
        headline: headline.trim() || null,
        bio: bio.trim() || null,
        specialties: specialties.trim()
          ? specialties.split(",").map((s) => s.trim()).filter(Boolean)
          : null,
        is_public: isPublic,
        is_private: isPrivate,
        avatar_url: avatarUrl,
      });
      router.back();
    } catch (e: any) {
      setError(e?.message ?? "Couldn't save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
        <Header title="Community Profile" />
        <ActivityIndicator color={colors.gold} style={{ marginTop: spacing["3xl"] }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Community Profile" subtitle="How others will see you" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: 40 }}>
        {/* Profile picture */}
        <View style={{ alignItems: "center", marginBottom: spacing.xl }}>
          <Pressable onPress={pickAvatar} style={{ alignItems: "center" }}>
            <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: colors.bgElevated, borderWidth: 2, borderColor: colors.gold, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={{ width: 96, height: 96 }} resizeMode="cover" />
              ) : (
                <Ionicons name="person" size={40} color={colors.textFaint} />
              )}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 5, marginTop: spacing.sm }}>
              <Ionicons name="camera-outline" size={15} color={colors.mint} />
              <Text variant="caption" color={colors.mint}>
                {avatar ? "Change photo" : "Add profile photo"}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Role */}
        <Text variant="caption" color={colors.textMuted} style={{ marginBottom: spacing.sm }}>
          I AM A…
        </Text>
        <View style={{ gap: spacing.sm, marginBottom: spacing.xl }}>
          {ROLES.map((r) => {
            const active = role === r.value;
            return (
              <Pressable key={r.value} onPress={() => setRole(r.value)} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1.5, borderColor: active ? colors.gold : colors.line, backgroundColor: active ? colors.surface : colors.bgElevated }}>
                <Ionicons name={r.icon} size={22} color={active ? colors.gold : colors.emeraldSoft} />
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong" color={active ? colors.gold : colors.text}>
                    {r.label}
                  </Text>
                  <Text variant="caption" color={colors.textMuted}>
                    {r.desc}
                  </Text>
                </View>
                <Ionicons name={active ? "radio-button-on" : "radio-button-off"} size={20} color={active ? colors.gold : colors.textFaint} />
              </Pressable>
            );
          })}
        </View>

        <Field label="Display name" value={name} onChange={setName} placeholder="Your name" />
        <Field label="Headline" value={headline} onChange={setHeadline} placeholder={role === "scholar" ? "e.g. Teacher of Tafsir & Arabic" : "e.g. Studying Qur'an & Tajweed"} />
        <View style={{ flexDirection: "row", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Field label="Country" value={country} onChange={setCountry} placeholder="Country" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="City" value={city} onChange={setCity} placeholder="City" />
          </View>
        </View>
        <Field label="About you" value={bio} onChange={setBio} placeholder="A short bio" multiline />
        {role === "scholar" && (
          <Field
            label="Specialties (comma-separated)"
            value={specialties}
            onChange={setSpecialties}
            placeholder="e.g. Tafsir, Tajweed, Arabic, Fiqh"
          />
        )}

        {/* Public toggle */}
        <Pressable onPress={() => setIsPublic((v) => !v)} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, marginTop: spacing.md }}>
          <Ionicons name="globe-outline" size={22} color={colors.gold} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">Show me in the directory</Text>
            <Text variant="caption" color={colors.textMuted}>
              Let scholars and students find and message you
            </Text>
          </View>
          <View style={{ width: 46, height: 28, borderRadius: 14, padding: 3, backgroundColor: isPublic ? colors.emerald : colors.surface }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: isPublic ? colors.bg : colors.textFaint, alignSelf: isPublic ? "flex-end" : "flex-start" }} />
          </View>
        </Pressable>

        {/* Private account toggle */}
        <Pressable onPress={() => setIsPrivate((v) => !v)} style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.line, marginTop: spacing.sm }}>
          <Ionicons name={isPrivate ? "lock-closed" : "lock-open-outline"} size={22} color={colors.gold} />
          <View style={{ flex: 1 }}>
            <Text variant="bodyStrong">Private account</Text>
            <Text variant="caption" color={colors.textMuted}>
              {isPrivate ? "People must request to follow you and to see your posts" : "Anyone can follow you and see your posts"}
            </Text>
          </View>
          <View style={{ width: 46, height: 28, borderRadius: 14, padding: 3, backgroundColor: isPrivate ? colors.emerald : colors.surface }}>
            <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: isPrivate ? colors.bg : colors.textFaint, alignSelf: isPrivate ? "flex-end" : "flex-start" }} />
          </View>
        </Pressable>

        {error && (
          <Text variant="caption" color={colors.danger} center style={{ marginTop: spacing.lg }}>
            {error}
          </Text>
        )}
        <Button label="Save profile" loading={saving} onPress={save} style={{ marginTop: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, value, onChange, placeholder, multiline }: { label: string; value: string; onChange: (t: string) => void; placeholder: string; multiline?: boolean }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text variant="caption" color={colors.textMuted} style={{ marginBottom: 4 }}>
        {label.toUpperCase()}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        multiline={multiline}
        style={{ minHeight: multiline ? 80 : 50, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.bgElevated, paddingHorizontal: spacing.lg, paddingTop: multiline ? 12 : 0, color: colors.text, fontSize: 16, textAlignVertical: multiline ? "top" : "center" }}
      />
    </View>
  );
}
