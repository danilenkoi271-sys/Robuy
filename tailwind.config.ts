import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#1A1B1E",
        panel: "#2B2D31",
        panel2: "#313338",
        line: "#3F4147",
        snow: "#F2F3F5",
        mute: "#B5BAC1",
        blurple: "#5865F2",
        blurple2: "#4752C4",
        ok: "#23A55A",
        brick: "#E2231A",
        gold: "#F5CD30",
        sky: "#0D69AC",
      },
      fontFamily: {
        display: ["Rubik", "system-ui", "sans-serif"],
        sans: ['"Nunito Sans"', "system-ui", "sans-serif"],
        mono: ["Rubik", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
