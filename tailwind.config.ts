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
        ink: "#1e0b4b",
        cc: {
          900: "#2a0f63",
          800: "#3d1a85",
          700: "#4a2399",
          600: "#5b2bb5",
          500: "#7a45cf",
          300: "#9b58ea",
          200: "#c9a8f5",
          lilac: "#e4cdf8",
          soft: "#f3e9fd",
          paper: "#faf7fb",
        },
        gold: {
          DEFAULT: "#ffd76a",
          deep: "#ffb547",
          burn: "#c45a1f",
        },
        heat: {
          cool: "#86d4ff",
          safe: "#2fbf86",
          "safe-soft": "#d9f7ea",
          warn: "#ffd76a",
          "warn-soft": "#fff3c9",
          hot: "#ff9d4d",
          peak: "#ff4f7b",
        },
        pop: {
          pink: "#ff8ae2",
          orange: "#ff7a59",
        },
      },
      fontFamily: {
        display: ["var(--font-unbounded)", "var(--font-prompt)", "sans-serif"],
        sans: ["var(--font-prompt)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        neo: "5px 5px 0px #1e0b4b",
        "neo-sm": "3px 3px 0px #1e0b4b",
        "neo-lg": "8px 8px 0px #1e0b4b",
        "neo-btn": "0px 5px 0px #1e0b4b",
        "neo-btn-hover": "0px 7px 0px #1e0b4b",
        "neo-btn-active": "0px 1px 0px #1e0b4b",
        "neo-gold": "5px 5px 0px #c45a1f",
        sticker: "0 0 0 3px #ffffff, 0 0 0 6px #1e0b4b, 4px 4px 0 6px #1e0b4b",
      },
      borderWidth: {
        3: "3px",
        4: "4px",
      },
      borderRadius: {
        neo: "22px",
      },
      transitionTimingFunction: {
        bouncey: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
