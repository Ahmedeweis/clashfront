import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";

// In dev, /api goes to the backend on the VPS by default, so no Clash of Clans API key or
// IP whitelisting is needed locally. To work on clashback itself, run it locally and start
// the front with:  API_TARGET=http://localhost:5000 npm run dev
// (On Vercel, vercel.json does the same forwarding.)
const API_TARGET = process.env.API_TARGET || "http://187.126.17.246";
// Admin pages' API (league log, bonuses) only, e.g. a local clashback while the game data still
// comes from the VPS:  ADMIN_API_TARGET=http://localhost:5000 npm run dev
const ADMIN_API_TARGET = process.env.ADMIN_API_TARGET || API_TARGET;

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    proxy: {
      // Listed before /api so it wins for /api/admin
      "/api/admin": { target: ADMIN_API_TARGET, changeOrigin: true },
      "/api": { target: API_TARGET, changeOrigin: true },
      // Serein kill switch on the VPS (same paths vercel.json forwards in production)
      "/killswitch": { target: "https://187-126-17-246.sslip.io", changeOrigin: true },
    },
  },
});
