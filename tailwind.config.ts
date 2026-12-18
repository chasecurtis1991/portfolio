import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "480px", md: "768px", lg: "1100px", xl: "1400px" },
    container: { center: true, padding: { DEFAULT: "1.25rem", md: "2.5rem" } },
    extend: {
      colors: {
        paper: "#f4f5f6",
        card: "#ffffff",
        mist: "#e6e9ec",
        ink: "#14171a",
        sky: { DEFAULT: "#2347f0", soft: "#dfe5ff" },
        signal: { DEFAULT: "#ff5a1f", deep: "#b93c0a", soft: "#ffe6db" },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      keyframes: {
        "scan": { "0%": { transform: "translateY(-100%)" }, "100%": { transform: "translateY(100vh)" } },
        "marquee": { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        "pulse-ring": { "0%": { transform: "scale(1)", opacity: "0" }, "12%": { opacity: "0.7" }, "100%": { transform: "scale(2.6)", opacity: "0" } },
        "flicker": {
          "0%, 100%": { opacity: "1" }, "41%": { opacity: "1" }, "42%": { opacity: "0.4" },
          "43%": { opacity: "1" }, "77%": { opacity: "1" }, "78%": { opacity: "0.6" }, "79%": { opacity: "1" },
        },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
        "sweep": { "0%": { transform: "translateX(-120%) skewX(-20deg)" }, "100%": { transform: "translateX(220%) skewX(-20deg)" } },
      },
      animation: {
        scan: "scan 7s linear infinite",
        marquee: "marquee 40s linear infinite",
        "pulse-ring": "pulse-ring 2s cubic-bezier(0.2,0.6,0.4,1) infinite",
        flicker: "flicker 5s linear infinite",
        "spin-slow": "spin-slow 40s linear infinite",
        "spin-slower": "spin-slow 90s linear infinite reverse",
        sweep: "sweep 3.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
