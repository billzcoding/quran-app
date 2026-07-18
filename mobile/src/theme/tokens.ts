/**
 * Design tokens — the single source of truth for the app's look.
 * Keep every color/spacing/type decision here so screens stay consistent.
 * Mirrors tailwind.config.js so we can use either NativeWind classes or raw tokens.
 */

export const colors = {
  // Backgrounds (dark-first)
  bg: "#0B1F1A",
  bgElevated: "#0F2A22",
  surface: "#143A2F",
  surfaceAlt: "#1C4F40",
  line: "#1E3A31",

  // Brand
  emerald: "#1FA37A",
  emeraldSoft: "#2FBF93",
  emeraldDeep: "#0E5C45",
  gold: "#E7C27D",
  goldSoft: "#F3D9A6",
  goldDeep: "#C79A4B",

  // Text
  text: "#F6F1E7", // cream
  textMuted: "#8AA69B",
  textFaint: "#5E7A6F",

  // Status
  success: "#2FBF93",
  danger: "#E06C6C",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  "2xl": 32,
  "3xl": 48,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: "700" as const },
  h1: { fontSize: 26, lineHeight: 32, fontWeight: "700" as const },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: "600" as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" as const },
  bodyStrong: { fontSize: 16, lineHeight: 24, fontWeight: "600" as const },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: "500" as const },
  // Arabic uses the Amiri mushaf font and larger line height for legibility.
  arabic: { fontFamily: "Amiri", fontSize: 30, lineHeight: 56 },
  arabicLg: { fontFamily: "Amiri", fontSize: 34, lineHeight: 64 },
} as const;

export const shadow = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;

// Gradient presets used across hero surfaces.
export const gradients = {
  emerald: ["#0E5C45", "#1FA37A"] as const,
  night: ["#0B1F1A", "#143A2F"] as const,
  gold: ["#C79A4B", "#E7C27D"] as const,
};
