import type { Config } from "tailwindcss";

// Token names are kept from the earlier build so the account/order pages keep working;
// the values are the dark fintech palette.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#07070D",   // page background
        panel: "#0F1019",   // card surface
        panel2: "#181A2B",  // raised surface
        line: "#222438",    // hairlines
        snow: "#F3F4FA",    // primary text
        mute: "#8D92AB",    // secondary text
        blurple: "#6C79FF", // brand accent
        blurple2: "#5461F0",
        ok: "#2BD98A",
        brick: "#FF6B6B",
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
