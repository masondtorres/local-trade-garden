import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "var(--color-oat)",
        card: "var(--color-card)",
        garden: "var(--color-garden)",
        deep: "var(--color-deep-garden)",
        sunflower: "var(--color-copper)",
        softyellow: "#F3F5F8",
        tomato: "#9B2C2C",
        basil: "var(--color-garden)",
        soil: "#64748B",
        linen: "var(--color-linen)",
        charcoal: "var(--color-charcoal)",
        muted: "var(--color-muted)",
        borderwarm: "var(--color-border)",
        warning: "#9B2C2C",
      },
      boxShadow: {
        soft: "0 10px 24px rgba(32, 39, 51, 0.10)",
        card: "0 4px 14px rgba(32, 39, 51, 0.08)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
