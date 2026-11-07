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
        background: "var(--phantom-bg)",
        foreground: "var(--phantom-charcoal)",
        phantom: {
          bg: "var(--phantom-bg)",
          border: "var(--phantom-border)",
          gold: "var(--phantom-gold)",
          charcoal: "var(--phantom-charcoal)",
          black: "var(--phantom-black)",
          surface: "var(--phantom-surface)",
          inset: "var(--phantom-inset)",
          hover: "var(--phantom-hover)",
          muted: "var(--phantom-muted)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
        brand: ["var(--font-brand)", "Outfit", "Plus Jakarta Sans", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        xs: "8px",
        sm: "12px",
        md: "18px",
        lg: "24px",
        xl: "32px",
      },
      boxShadow: {
        sm: "0 2px 8px -1px rgba(42, 42, 42, 0.04)",
        card: "0 8px 30px -4px rgba(42, 42, 42, 0.05), 0 2px 6px -1px rgba(42, 42, 42, 0.02)",
        elevated: "0 16px 40px -6px rgba(42, 42, 42, 0.08), 0 4px 12px -2px rgba(42, 42, 42, 0.03)",
        dock: "0 -4px 24px rgba(15, 15, 15, 0.05), 0 -1px 2px rgba(233, 225, 211, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
