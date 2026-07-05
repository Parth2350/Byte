import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        // Dark Bento — neutral charcoal base + refined emerald/teal accents
        background: "#0c0d10",
        surface: "#131419",
        card: "#15171d",
        border: "rgba(255, 255, 255, 0.08)",
        neon: {
          blue: "#2dd4bf", // teal
          cyan: "#34d399", // emerald (primary accent)
          purple: "#a3e635", // lime
          violet: "#10b981", // emerald deep (secondary)
          pink: "#5eead4", // teal-300
        },
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        // restrained, modern — soft drop instead of heavy neon bloom
        neon: "0 14px 40px -18px rgba(16, 185, 129, 0.45)",
        "neon-sm": "0 8px 22px -10px rgba(16, 185, 129, 0.5)",
        glass: "0 24px 50px -28px rgba(0, 0, 0, 0.8)",
        bento: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 20px 44px -30px rgba(0,0,0,0.85)",
      },
      backgroundImage: {
        "grid-cyber":
          "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(16,185,129,0.18), transparent 55%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        glow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        float: "float 7s ease-in-out infinite",
        glow: "glow 3s ease-in-out infinite",
        "gradient-x": "gradient-x 6s ease infinite",
        marquee: "marquee 32s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
