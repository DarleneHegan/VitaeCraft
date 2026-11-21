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
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        cv: ["Arial", "Helvetica", "Calibri", "sans-serif"],
      },
      colors: {
        gdg: {
          blue: "#1A73E8",
          blueBright: "#4285F4",
          blueSoft: "#E8F0FE",
          blueText: "#174EA6",
          green: "#137333",
          greenBright: "#34A853",
          greenSoft: "#E6F4EA",
          yellow: "#B06000",
          yellowBright: "#FBBC04",
          yellowSoft: "#FEF7E0",
          red: "#C5221F",
          redBright: "#EA4335",
          redSoft: "#FCE8E6",
          bg: "#F8F9FA",
          surface: "#FFFFFF",
          hairline: "#DADCE0",
          outline: "#747775",
          textPrimary: "#202124",
          textSecondary: "#5F6368",
        },
      },
    },
  },
  plugins: [],
};
export default config;
