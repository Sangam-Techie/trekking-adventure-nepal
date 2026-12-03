import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // --- Premium Himalayan Editorial Brand Tokens ---
        ivory: {
          DEFAULT: "#F7F6F0",
          surface: "#FFFFFF",
          light: "#FAF9F5",
          dark: "#ECE8DC",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          muted: "#FAF9F5",
        },
        forest: {
          DEFAULT: "#174638",
          hover: "#12372C",
          light: "#1F5B49",
          subtle: "#E7F0EA",
        },
        pine: {
          DEFAULT: "#102F2B",
          deep: "#0B221F",
          light: "#174638",
        },
        slate: {
          DEFAULT: "#243747",
          muted: "#4F6475",
          light: "#708496",
          dark: "#16232D",
        },
        stone: {
          DEFAULT: "#E4E6DF",
          light: "#F0F2EB",
          dark: "#D1D4CA",
          border: "#E4E6DF",
        },
        terracotta: {
          DEFAULT: "#B87855",
          hover: "#A36544",
          light: "#F6ECE6",
          dark: "#8D4D2C",
        },
        mint: {
          DEFAULT: "#E7F0EA",
          light: "#F3F7F4",
          dark: "#CFDFD4",
          text: "#174638",
        },

        // --- Backward Compatibility Aliases for Unredesigned Pages ---
        glacial: {
          DEFAULT: "#102F2B", // mapped to deep pine
          deep: "#0B221F",
          light: "#243747",
          surface: "#FFFFFF",
        },
        alpine: {
          DEFAULT: "#F7F6F0", // mapped to warm ivory
          50: "#FAF9F5",
          100: "#F7F6F0",
          200: "#ECE8DC",
          300: "#E4E6DF",
          400: "#D1D4CA",
        },
        rock: {
          DEFAULT: "#243747", // mapped to mountain slate
          light: "#4F6475",
          dark: "#16232D",
          border: "#E4E6DF",
        },
        ink: {
          DEFAULT: "#243747",
          dark: "#102F2B",
          light: "#4F6475",
        },
        paper: {
          DEFAULT: "#FFFFFF",
          warm: "#F7F6F0",
          limestone: "#ECE8DC",
        },
        glacier: {
          DEFAULT: "#174638", // mapped to forest green
          subtle: "#E7F0EA",
          light: "#1F5B49",
        },
        sand: {
          DEFAULT: "#E4E6DF",
          light: "#F0F2EB",
          dark: "#D1D4CA",
          subtle: "#FAF9F5",
        },
        icy: {
          DEFAULT: "#E7F0EA",
          50: "#F3F7F4",
          100: "#E7F0EA",
          200: "#CFDFD4",
          300: "#B8CFC0",
        },
        flag: {
          crimson: "#B87855", // mapped to terracotta accent
          yellow: "#B87855",
          turquoise: "#174638",
          forest: "#174638",
          moss: "#174638",
          sky: "#243747",
        },
        moss: {
          DEFAULT: "#174638",
          hover: "#12372C",
        },
        turquoise: {
          DEFAULT: "#174638",
          hover: "#12372C",
        },
        crimson: {
          DEFAULT: "#B87855",
          hover: "#A36544",
        },
      },
      fontFamily: {
        serif: ["var(--font-dm-serif)", "'DM Serif Display'", "Georgia", "serif"],
        sans: [
          "var(--font-manrope)",
          "'Manrope'",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        display: ["var(--font-dm-serif)", "'DM Serif Display'", "Georgia", "serif"],
        body: ["var(--font-manrope)", "'Manrope'", "sans-serif"],
        hanken: ["var(--font-manrope)", "'Manrope'", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.02em",
        tight: "-0.01em",
        normal: "0",
        wide: "0.025em",
        wider: "0.05em",
        widest: "0.1em",
        horizon: "0.06em",
        "horizon-wide": "0.08em",
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "4px",
        md: "6px",
        lg: "8px",
        xl: "12px",
        "2xl": "16px",
        "3xl": "16px", // normalize oversized rounded-3xl to refined 16px
      },
      boxShadow: {
        subtle: "0 1px 3px rgba(16, 47, 43, 0.04), 0 4px 12px rgba(16, 47, 43, 0.03)",
        elevated: "0 4px 20px -2px rgba(16, 47, 43, 0.06), 0 2px 6px -1px rgba(16, 47, 43, 0.04)",
        card: "0 2px 8px -1px rgba(36, 55, 71, 0.04)",
        // Aliases to gracefully replace old heavy/glowing shadows
        "horizon-sm": "0 1px 3px rgba(16, 47, 43, 0.04), 0 4px 12px rgba(16, 47, 43, 0.03)",
        horizon: "0 2px 8px -1px rgba(36, 55, 71, 0.04), 0 1px 3px rgba(36, 55, 71, 0.02)",
        "horizon-lg": "0 4px 20px -2px rgba(16, 47, 43, 0.06)",
        "horizon-glow-turquoise": "0 2px 8px rgba(23, 70, 56, 0.12)",
        "horizon-glow-crimson": "0 2px 8px rgba(184, 120, 85, 0.12)",
        "horizon-glow-yellow": "0 2px 8px rgba(184, 120, 85, 0.12)",
      },
      maxWidth: {
        content: "1240px",
        prose: "68ch",
      },
    },
  },
  plugins: [],
};

export default config;

