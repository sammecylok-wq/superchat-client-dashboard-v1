import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: "#102A56",
          blue: "#2878C8",
          dark: "#1E5FA7",
          grey: "#7B8797",
          surface: "#F5F8FC",
          border: "#DCE4EE",
          ink: "#172033",
          muted: "#5F6B7A"
        }
      },
      boxShadow: {
        card: "0 12px 34px rgba(16, 42, 86, 0.08)"
      }
    }
  },
  plugins: []
} satisfies Config;
