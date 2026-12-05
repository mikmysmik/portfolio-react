
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(
          new URL("./index.html", import.meta.url)
        ),
        personalAccount: fileURLToPath(
          new URL("./personal-account.html", import.meta.url)
        ),
      },
    },
  },
});

