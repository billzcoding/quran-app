import { useState } from "react";
import { View, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";
import { Text, Header } from "@/components";
import { colors, spacing, radius } from "@/theme/tokens";

interface Figure {
  name: string;
  arabic: string;
  title: string;
  story: string;
  lesson: string;
  ref?: { surah: number; ayah: number; label: string };
}

const FIGURES: Figure[] = [
  {
    name: "Adam",
    arabic: "آدم",
    title: "The first human & prophet",
    story:
      "Created by Allah and honoured above the angels, Adam ﷺ and his wife lived in the Garden until they erred — then turned back to Allah in sincere repentance and were forgiven.",
    lesson: "To err is human; to turn back in repentance is the way back to Allah.",
    ref: { surah: 2, ayah: 37, label: "Al-Baqarah 2:37" },
  },
  {
    name: "Nuh (Noah)",
    arabic: "نوح",
    title: "The patient caller",
    story:
      "Nuh ﷺ called his people to Allah for centuries with little response. Commanded to build the ark, he was saved with the believers while the flood came.",
    lesson: "Steadfastness in truth matters more than the size of the response.",
    ref: { surah: 71, ayah: 1, label: "Nuh 71:1" },
  },
  {
    name: "Ibrahim (Abraham)",
    arabic: "إبراهيم",
    title: "The friend of Allah",
    story:
      "Ibrahim ﷺ broke his people's idols, was thrown into a fire that Allah made cool, and was tested with the command to sacrifice his son — passing with total submission.",
    lesson: "True faith means trusting Allah even when the test is hardest.",
    ref: { surah: 2, ayah: 124, label: "Al-Baqarah 2:124" },
  },
  {
    name: "Yusuf (Joseph)",
    arabic: "يوسف",
    title: "Patience through betrayal",
    story:
      "Betrayed by his brothers, sold into slavery, and imprisoned unjustly, Yusuf ﷺ rose to authority in Egypt and forgave those who wronged him.",
    lesson: "Patience and forgiveness turn hardship into honour.",
    ref: { surah: 12, ayah: 4, label: "Yusuf 12:4" },
  },
  {
    name: "Musa (Moses)",
    arabic: "موسى",
    title: "The one who spoke with Allah",
    story:
      "Raised in Pharaoh's palace, Musa ﷺ was sent to free the Children of Israel. Allah parted the sea for them and gave Musa the Torah.",
    lesson: "Allah's help arrives even when the odds seem impossible.",
    ref: { surah: 20, ayah: 9, label: "Ta-Ha 20:9" },
  },
  {
    name: "Maryam (Mary)",
    arabic: "مريم",
    title: "The chosen woman",
    story:
      "Maryam, devoted to worship, was chosen above the women of the worlds and miraculously given her son Isa ﷺ, defending her honour through faith.",
    lesson: "Purity and trust in Allah are honoured, whatever people may say.",
    ref: { surah: 19, ayah: 16, label: "Maryam 19:16" },
  },
  {
    name: "Isa (Jesus)",
    arabic: "عيسى",
    title: "A word from Allah",
    story:
      "Isa ﷺ was born miraculously, spoke as an infant, healed by Allah's leave, and called his people to worship the One God.",
    lesson: "The prophets share one message: worship Allah alone.",
    ref: { surah: 19, ayah: 30, label: "Maryam 19:30" },
  },
  {
    name: "Muhammad ﷺ",
    arabic: "محمد",
    title: "The final messenger",
    story:
      "The Prophet Muhammad ﷺ received the Qur'an over 23 years, transformed a society through mercy and justice, and completed the message of all prophets before him.",
    lesson: "His life is the living example of the Qur'an's teachings.",
    ref: { surah: 33, ayah: 21, label: "Al-Ahzab 33:21" },
  },
];

/** Prophets & figures of the Qur'an — stories and lessons, with links to read. */
export default function Prophets() {
  const [open, setOpen] = useState<string | null>(FIGURES[0].name);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={["top"]}>
      <Header title="Prophets" subtitle="Stories & lessons from the Qur'an" />

      <ScrollView
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing["3xl"] }}
        showsVerticalScrollIndicator={false}
      >
        {FIGURES.map((f) => {
          const expanded = open === f.name;
          return (
            <View
              key={f.name}
              style={{
                marginBottom: spacing.md,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: expanded ? colors.gold : colors.line,
                backgroundColor: colors.bgElevated,
                overflow: "hidden",
              }}
            >
              <Pressable
                onPress={() => setOpen(expanded ? null : f.name)}
                style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: radius.full,
                    backgroundColor: colors.surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontFamily: "Amiri", fontSize: 20 }} color={colors.gold}>
                    {f.arabic}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">{f.name}</Text>
                  <Text variant="caption" color={colors.textMuted}>
                    {f.title}
                  </Text>
                </View>
                <Ionicons
                  name={expanded ? "chevron-up" : "chevron-down"}
                  size={20}
                  color={colors.textFaint}
                />
              </Pressable>

              {expanded && (
                <Animated.View entering={FadeIn.duration(200)} style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.lg }}>
                  <Text variant="body" color={colors.textMuted}>
                    {f.story}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      gap: spacing.sm,
                      marginTop: spacing.md,
                      padding: spacing.md,
                      borderRadius: radius.md,
                      backgroundColor: colors.surface,
                    }}
                  >
                    <Ionicons name="bulb-outline" size={18} color={colors.gold} />
                    <Text variant="caption" color={colors.text} style={{ flex: 1 }}>
                      {f.lesson}
                    </Text>
                  </View>
                  {f.ref && (
                    <Pressable
                      onPress={() => router.push(`/surah/${f.ref!.surah}?ayah=${f.ref!.ayah}`)}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        marginTop: spacing.md,
                        alignSelf: "flex-start",
                        paddingHorizontal: spacing.md,
                        paddingVertical: spacing.sm,
                        borderRadius: radius.full,
                        borderWidth: 1,
                        borderColor: colors.line,
                      }}
                    >
                      <Ionicons name="book-outline" size={14} color={colors.gold} />
                      <Text variant="caption" color={colors.gold}>
                        Read {f.ref.label}
                      </Text>
                    </Pressable>
                  )}
                </Animated.View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
