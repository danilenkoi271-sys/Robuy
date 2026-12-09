import type { Config } from "tailwindcss";

// Token names are kept from the earlier build so the account/order pages keep working;
// the values are the light, fintech palette.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#FFFFFF",   // page background
        panel: "#F5F6F9",   // soft surface
        panel2: "#ECEEF3",  // hover surface
        line: "#E4E6EC",    // hairlines
        snow: "#0D0E1A",    // primary text
        mute: "#667085",    // secondary text
        blurple: "#5865F2", // brand accent
        blurple2: "#4350D8",
        ok: "#12A150",
        brick: "#D92D20",
        gold: "#F5B800",
        sky: "#0D69AC",
      },
      fontFamily: {
        display: ["Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
