import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
  },
  resolve: {
    dedupe: ["zod"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@stemmotion/project-schema": path.resolve(
        __dirname,
        "../../packages/project-schema/src/index.ts"
      ),
      // Ensure zod resolves from web app's node_modules
      zod: path.resolve(__dirname, "./node_modules/zod"),
    },
  },
});
