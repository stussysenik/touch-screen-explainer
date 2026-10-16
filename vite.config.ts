import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        index: "index.html",
        touch: "touch/index.html",
        eink: "eink/index.html",
      },
    },
  },
});
