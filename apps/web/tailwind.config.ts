import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#0b0b0d",
          "1": "#111114",
          "2": "#18181c",
          "3": "#222228",
        },
        border: {
          DEFAULT: "#29292e",
          subtle: "#1e1e23",
        },
        accent: {
          DEFAULT: "#7c6af7",
          hover: "#9b8dff",
          muted: "#3d3566",
        },
        stems: {
          vocals: "#f472b6",
          drums: "#fb923c",
          bass: "#34d399",
          other: "#60a5fa",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
