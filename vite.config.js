import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    // In dev, forward /api to the local backend (on Vercel, vercel.json does this)
    proxy: {
      "/api": "http://localhost:5000",
      // Serein kill switch on the VPS (same paths vercel.json forwards in production)
      "/killswitch": { target: "https://187-126-17-246.sslip.io", changeOrigin: true },
    },
  },
});
