import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./content/**/*.md",
  ],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        canvas: "#0A0A0C",
        surface: "#121216",
        raised: "#16161B",
        ink: "#F5F5F7",
        body: "#9A9AA2",
        faint: "#868690",
        line: "rgba(255,255,255,0.08)",
        "line-strong": "rgba(255,255,255,0.14)",
        accent: {
          DEFAULT: "#10B981",
          bright: "#34D399",
          soft: "rgba(16,185,129,0.10)",
          ink: "#04140E",
        },
        danger: "#F87171",
      },
      fontFamily: {
        sans: [
          "var(--font-landing)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "var(--font-code)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      maxWidth: {
        site: "1280px",
      },
      borderRadius: {
        btn: "8px",
        card: "14px",
      },
    },
  },
  plugins: [],
};

export default config;
