import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  // REQUIRED for Firebase Hosting (fixes MIME issue)
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },

  // REQUIRED for Firebase rewrites
  server: {
    historyApiFallback: true,
  },
});