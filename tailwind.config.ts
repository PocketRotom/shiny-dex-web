import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        pokemon: {
          bug: "#92BC2C",
          dark: "#595761",
          dragon: "#0C69C8",
          electric: "#F2D94E",
          fairy: "#EE90E6",
          fighting: "#D3425F",
          fire: "#FBA54C",
          flying: "#A1BBEC",
          ghost: "#5F6DBC",
          grass: "#5FBD58",
          ground: "#DA7C4D",
          ice: "#75D0C1",
          normal: "#A0A29F",
          poison: "#B763CF",
          psychic: "#FA7179",
          rock: "#C9BB8A",
          steel: "#5695A3",
          stellar: "#4382A8",
          water: "#539DDF",
        },
        status: {
          good: {
            light: "#86efac", // green-300
            DEFAULT: "#22c55e", // green-500
            dark: "#14532d", // green-900
            badge: "#16a34a",
          },
          meh: {
            light: "#fde047", // yellow-300
            DEFAULT: "#eab308", // yellow-500
            dark: "#713f12", // yellow-900
            badge: "#ca8a04",
          },
          notMine: {
            light: "#fdba74", // orange-300
            DEFAULT: "#f97316", // orange-500
            dark: "#7c2d12", // orange-900
            badge: "#ea580c",
          },
          event: {
            light: "#93c5fd", // blue-300
            DEFAULT: "#3b82f6", // blue-500
            dark: "#1e3a8a", // blue-900
            badge: "#2563eb",
          },
          locked: {
            light: "#9ca3af", // gray-400
            DEFAULT: "#6b7280", // gray-500
            dark: "#374151", // gray-700
            badge: "#4b5563",
          },
          missing: {
            light: "#f3f4f6",
            DEFAULT: "#e5e7eb",
            dark: "#1f2937",
          }
        },
      },
    },
  },
  plugins: [],
};

export default config;
