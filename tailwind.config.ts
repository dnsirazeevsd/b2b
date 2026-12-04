import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{md,mdx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    // Replace the default color palette entirely — only Halyard's tokens exist.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      graphite: "#0E0F0E",
      surface: "#181A18",
      hairline: "#2C2F2B",
      text: "#F4F4F0",
      muted: "#9A9E93",
      acid: "#E8FF47",
      fallback: "#FF6B3D",
    },
    // Radius capped at 4px, and `rounded-full` is neutered so pills can't appear.
    borderRadius: {
      none: "0px",
      sm: "2px",
      DEFAULT: "2px",
      md: "4px",
      lg: "4px",
      xl: "4px",
      "2xl": "4px",
      "3xl": "4px",
      full: "4px",
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        display: [
          "clamp(3.25rem, 7vw, 6.5rem)",
          { lineHeight: "0.95", letterSpacing: "-0.03em", fontWeight: "600" },
        ],
        h1: [
          "clamp(2.5rem, 4.5vw, 3.5rem)",
          { lineHeight: "1.0", letterSpacing: "-0.02em" },
        ],
        h2: [
          "clamp(1.75rem, 3vw, 2.25rem)",
          { lineHeight: "1.05", letterSpacing: "-0.015em" },
        ],
        h3: [
          "clamp(1.25rem, 2vw, 1.5rem)",
          { lineHeight: "1.15", letterSpacing: "-0.01em" },
        ],
        body: ["1.0625rem", { lineHeight: "1.5" }],
        label: ["0.75rem", { lineHeight: "1.2", letterSpacing: "0.08em" }],
        metric: [
          "clamp(1.75rem, 3.5vw, 3.5rem)",
          { lineHeight: "1.0", letterSpacing: "-0.01em" },
        ],
      },
      maxWidth: {
        prose: "68ch",
      },
      transitionTimingFunction: {
        instrument: "cubic-bezier(.2,.8,.2,1)",
      },
      transitionDuration: {
        "160": "160ms",
        "200": "200ms",
      },
    },
  },
  plugins: [],
};

export default config;
