import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import { visualizer } from 'rollup-plugin-visualizer';
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: Number(process.env.FRONTEND_PORT) || 8081,
    hmr: mode === 'test' ? false : undefined,
    // Vite 5 still creates the WS server when hmr=false; node tests do not need it.
    ws: mode === 'test' ? false : undefined,
  },
  plugins: (() => {
    const p: any[] = [react()];
    if (process.env.ANALYZE === 'true') {
      // Write reports outside of `dist/` so they are not accidentally deployed.
      p.push(visualizer({ filename: 'reports/bundle-report.html', open: false, gzipSize: true }));
    }
    return p;
  })(),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    manifest: true,
    chunkSizeWarningLimit: 700
  }
}));
