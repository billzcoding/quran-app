import { Fragment } from "react";
import { View } from "react-native";
import { Text } from "./Text";
import { colors, spacing, typography } from "@/theme/tokens";

/**
 * A tiny, dependency-free markdown renderer tuned for the assistant's answers.
 * Supports: #/##/### headings, blockquotes (>), bullet lists (- / *),
 * and inline **bold**, *italic*, and `code`. Anything else renders as plain text.
 * Deliberately small — we control the model's output, so we don't need a full
 * CommonMark engine, and this avoids adding a native-incompatible dependency.
 */
export function Markdown({ text, color = colors.text }: { text: string; color?: string }) {
  const lines = text.replace(/\r/g, "").split("\n");

  return (
    <View>
      {lines.map((line, i) => {
        const key = `l${i}`;
        const trimmed = line.trim();

        if (trimmed === "") return <View key={key} style={{ height: spacing.sm }} />;

        // Headings
        const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
        if (heading) {
          return (
            <Text
              key={key}
              variant="bodyStrong"
              color={colors.gold}
              style={{ marginTop: spacing.md, marginBottom: spacing.xs, fontSize: 17 }}
            >
              <Inline text={heading[2]} color={colors.gold} />
            </Text>
          );
        }

        // Blockquote (used for cited verses)
        if (trimmed.startsWith(">")) {
          return (
            <View
              key={key}
              style={{
                borderLeftWidth: 3,
                borderLeftColor: colors.emerald,
                paddingLeft: spacing.md,
                marginVertical: spacing.xs,
              }}
            >
              <Text variant="body" color={colors.textMuted} style={{ fontStyle: "italic" }}>
                <Inline text={trimmed.replace(/^>\s?/, "")} color={colors.textMuted} />
              </Text>
            </View>
          );
        }

        // Bullet list
        const bullet = /^[-*]\s+(.*)$/.exec(trimmed);
        if (bullet) {
          return (
            <View key={key} style={{ flexDirection: "row", gap: spacing.sm, marginVertical: 2 }}>
              <Text variant="body" color={colors.emeraldSoft}>
                •
              </Text>
              <Text variant="body" color={color} style={{ flex: 1 }}>
                <Inline text={bullet[1]} color={color} />
              </Text>
            </View>
          );
        }

        // Numbered list
        const numbered = /^(\d+)\.\s+(.*)$/.exec(trimmed);
        if (numbered) {
          return (
            <View key={key} style={{ flexDirection: "row", gap: spacing.sm, marginVertical: 2 }}>
              <Text variant="bodyStrong" color={colors.emeraldSoft}>
                {numbered[1]}.
              </Text>
              <Text variant="body" color={color} style={{ flex: 1 }}>
                <Inline text={numbered[2]} color={color} />
              </Text>
            </View>
          );
        }

        // Paragraph
        return (
          <Text key={key} variant="body" color={color} style={{ lineHeight: 24 }}>
            <Inline text={trimmed} color={color} />
          </Text>
        );
      })}
    </View>
  );
}

/** Inline parser for **bold**, *italic*, and `code`. */
function Inline({ text, color }: { text: string; color: string }) {
  // Tokenize on the three inline markers, keeping the delimiters.
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).filter(Boolean);

  return (
    <>
      {parts.map((part, i) => {
        if (/^\*\*[^*]+\*\*$/.test(part)) {
          return (
            <Text key={i} color={color} style={{ ...typography.bodyStrong }}>
              {part.slice(2, -2)}
            </Text>
          );
        }
        if (/^\*[^*]+\*$/.test(part)) {
          return (
            <Text key={i} color={color} style={{ fontStyle: "italic" }}>
              {part.slice(1, -1)}
            </Text>
          );
        }
        if (/^`[^`]+`$/.test(part)) {
          return (
            <Text key={i} color={colors.gold} style={{ fontFamily: "monospace" }}>
              {part.slice(1, -1)}
            </Text>
          );
        }
        return <Fragment key={i}>{part}</Fragment>;
      })}
    </>
  );
}
