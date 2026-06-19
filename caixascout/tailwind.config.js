/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // paleta tipo "terminal/scanner"
        scan: {
          bg: "#0b0f14",
          panel: "#111821",
          border: "#1e2a36",
          text: "#cdd6e0",
          muted: "#7c8a99",
          green: "#2ecc71",
          yellow: "#f1c40f",
          red: "#e74c3c",
          accent: "#3aa0ff",
        },
      },
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
