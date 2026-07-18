/**
 * Design tokens — the single source of truth for the app's look.
 * Bold, dark-first identity: deep emerald + warm gold with mint accents.
 */

export const colors = {
  // Backgrounds (deeper, richer dark)
  bg: "#07130F",
  bgElevated: "#0E211B",
  surface: "#143A2F",
  surfaceAlt: "#1C4F40",
  line: "#20423699", // slightly translucent hairline
  lineSolid: "#204236",

  // Glass (translucent surfaces over blur)
  glass: "rgba(255,255,255,0.05)",
  glassStrong: "rgba(255,255,255,0.08)",
  glassBorder: "rgba(255,255,255,0.10)",

  // Brand
  emerald: "#1FA37A",
  emeraldSoft: "#2FBF93",
  emeraldDeep: "#0E5C45",
  mint: "#4FE3B0", // bright accent for glows/highlights
  teal: "#0B7A6A",
  gold: "#E7C27D",
  goldSoft: "#F3D9A6",
  goldDeep: "#C79A4B",

  // Text
  text: "#F6F1E7", // cream
  cream: "#F6F1E7",
  textMuted: "#93AEA3",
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
  "2xl": 34,
  full: 999,
} as const;

export const typography = {
  display: { fontSize: 36, lineHeight: 42, fontWeight: "800" as const, letterSpacing: -0.5 },
  h1: { fontSize: 28, lineHeight: 34, fontWeight: "700" as const, letterSpacing: -0.3 },
  h2: { fontSize: 20, lineHeight: 26, fontWeight: "700" as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: "400" as const },
  bodyStrong: { fontSize: 16, lineHeight: 24, fontWeight: "600" as const },
  caption: { fontSize: 12.5, lineHeight: 18, fontWeight: "600" as const, letterSpacing: 0.4 },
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
  glow: {
    shadowColor: "#1FA37A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  gold: {
    shadowColor: "#E7C27D",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
} as const;

// Gradient presets. Multi-stop for a bolder, more premium feel.
export const gradients = {
  emerald: ["#0E5C45", "#1FA37A", "#2FBF93"] as const,
  hero: ["#0A3E30", "#12775C", "#1FA37A"] as const,
  night: ["#07130F", "#123027"] as const,
  royal: ["#062A22", "#0B7A6A", "#1FA37A"] as const,
  gold: ["#C79A4B", "#E7C27D", "#F3D9A6"] as const,
  goldGlow: ["#8A6B2E", "#E7C27D"] as const,
  aurora: ["#0E5C45", "#0B7A6A", "#C79A4B"] as const,
} as const;
