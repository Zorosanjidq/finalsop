import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        // Professional color palette - high contrast, clean, print-friendly
        primary: {
          50: "#eff6ff",
          100: "#dbeafe", 
          600: "#2563eb",
          700: "#1d4ed8",
        },
        secondary: {
          50: "#f0fdf4",
          100: "#dcfce7",
          600: "#16a34a",
          700: "#15803d",
        },
        accent: {
          50: "#fefce8",
          100: "#fef3c7",
          500: "#eab308",
          600: "#ca8a04",
        },
        danger: {
          50: "#fef2f2",
          100: "#fee2e2",
          600: "#dc2626",
          700: "#b91c1c",
        },
        // Keep legacy colors for backward compatibility during transition
        lamaSky: "#2563eb",
        lamaSkyLight: "#dbeafe",
        lamaPurple: "#7c3aed",
        lamaPurpleLight: "#ede9fe",
        lamaYellow: "#eab308",
        lamaYellowLight: "#fef3c7",
      },
    },
  },
  plugins: [],
};
export default config;
