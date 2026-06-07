import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        court: "#1f8a4c",
        courtdark: "#13633a",
        clay: "#c5663a",
        baseline: "#0b1f17",
        chalk: "#f4f7f2",
        accent: "#d7ff3e",
      },
      fontFamily: {
        sans: ["system-ui", "Avenir", "Helvetica", "Arial", "sans-serif"],
      },
      keyframes: {
        bouncey: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        blink: {
          "0%, 90%, 100%": { transform: "scaleY(1)" },
          "95%": { transform: "scaleY(0.1)" },
        },
        pop: {
          "0%": { transform: "scale(0.8)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        bouncey: "bouncey 2s ease-in-out infinite",
        blink: "blink 4s infinite",
        pop: "pop 0.3s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
