import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#05060a",
          surface: "#0b0d16",
          raised: "#11131f",
        },
        accent: {
          blue: "#4f8dfd",
          purple: "#8b5cf6",
        },
        border: {
          subtle: "#1e2030",
        },
      },
      backgroundImage: {
        "glow-purple":
          "radial-gradient(ellipse at top, rgba(139,92,246,0.18), transparent 60%)",
        "glow-blue":
          "radial-gradient(ellipse at bottom right, rgba(79,141,253,0.15), transparent 60%)",
      },
    },
  },
  plugins: [],
};

export default config;
