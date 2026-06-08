import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        field: "#f4f7f2",
        grass: "#2f7d4f",
        mint: "#d7f2df",
        coral: "#ff6b4a",
        sun: "#f5c542"
      },
      boxShadow: {
        soft: "0 12px 36px rgba(23, 32, 38, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
