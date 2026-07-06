import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  base: mode === "itch" ? "./" : "/a-fantasian-chronicle/",
  build: {
    target: "es2022",
  },
  test: {
    exclude: ["tests/e2e/**", "node_modules/**", "dist/**"],
  },
}));
