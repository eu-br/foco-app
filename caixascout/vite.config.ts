/// <reference types="vitest" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Em GitHub Pages o site e' servido sob /<repo>/ (projeto), entao precisamos de
// base="/foco-app/". Localmente e na Vercel a base e' "/".
const base = process.env.GITHUB_PAGES === "1" ? "/foco-app/" : "/";

export default defineConfig({
  base,
  plugins: [react()],
  test: {
    globals: true,
    environment: "node",
    include: ["test/**/*.test.ts"],
  },
});
