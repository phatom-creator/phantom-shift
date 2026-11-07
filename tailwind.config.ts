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
        phantom: {
          bg: "#FAF7F2",
          border: "#E9E1D3",
          gold: "#C2A878",
          charcoal: "#2A2A2A",
          black: "#0F0F0F",
          surface: "#FFFFFF",
          inset: "#F4EFEA",
          hover: "#F0EAE1",
          muted: "#6B6861",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Plus Jakarta Sans", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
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
