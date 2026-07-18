/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class", // <-- Added to allow manual dark mode toggling on web
  theme: {
    extend: {
      colors: {
        // Calm, spiritual identity: deep emerald + warm gold on near-black.
        ink: {
          900: "#0B1F1A", // app background (dark)
          800: "#0F2A22",
          700: "#143A2F",
          600: "#1C4F40",
        },
        emerald: {
          DEFAULT: "#1FA37A",
          soft: "#2FBF93",
          deep: "#0E5C45",
        },
        gold: {
          DEFAULT: "#E7C27D",
          soft: "#F3D9A6",
          deep: "#C79A4B",
        },
        cream: "#F6F1E7",
        muted: "#8AA69B",
        line: "#1E3A31",
      },
      fontFamily: {
        arabic: ["Amiri", "serif"],
        arabicBold: ["Amiri-Bold", "serif"],
      },
      borderRadius: {
        xl2: "20px",
        xl3: "28px",
      },
    },
  },
  plugins: [],
};