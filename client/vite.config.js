import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// El proxy hace que las llamadas del frontend a "/api/..." se reenvíen
// al backend en el puerto 3001, así no hay líos de CORS ni URLs absolutas.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
