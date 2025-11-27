import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(async () => {
  // Try to include visualizer only when ANALYZE is set and the dep is available
  const plugins: any[] = [react()];
  if (process.env.ANALYZE) {
    try {
      const mod = await import('rollup-plugin-visualizer');
      if (mod?.visualizer) plugins.push(mod.visualizer({ open: true, gzipSize: true, brotliSize: true }));
    } catch {
      // visualizer not installed; ignore silently
    }
  }

  return {
    base: './',  // Use relative paths for Electron
    server: {
      host: "::",
      port: 8080,
      headers: {
        'X-Frame-Options': 'DENY',
        'X-Content-Type-Options': 'nosniff',
        'X-XSS-Protection': '1; mode=block',
      },
    },
    plugins,
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/test/setup.ts"],
      restoreMocks: true,
      clearMocks: true,
      include: ["src/**/*.{test,spec}.{ts,tsx}"],
      exclude: ["tests/**", "runner/**", "dist/**", "node_modules/**"],
    },
  };
});
