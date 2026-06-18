import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Modern baseline — smaller output, no legacy transpilation overhead.
    target: "es2020",
    cssCodeSplit: true,
    // esbuild minification is on by default; drop debug noise from prod builds.
    minify: "esbuild",
    reportCompressedSize: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Split heavy, rarely-changing vendor code into long-lived cacheable
        // chunks so app updates don't force users to re-download React/charts.
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom"],
          "query-vendor": ["@tanstack/react-query"],
          "chart-vendor": ["recharts"],
          "form-vendor": ["react-hook-form", "@hookform/resolvers", "zod"],
        },
      },
    },
  },
  esbuild: {
    // Strip console/debugger from production bundles only.
    drop: process.env.NODE_ENV === "production" ? ["console", "debugger"] : [],
  },
});
