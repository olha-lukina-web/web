import { defineConfig } from "vite";
import { ViteEjsPlugin } from "vite-plugin-ejs";
import { resolve } from "node:path";

// EJS only renders the static shell (header, footer, head). Course data comes from the API at runtime.
const siteData = {
  site: { name: "Skillforge", email: "hello@skillforge.example", year: 2026 }
};

export default defineConfig({
  base: "./",
  // json-server rewrites api/db.json on every POST/PATCH; do not reload the page for that
  server: { port: 5173, open: true, watch: { ignored: ["**/api/**"] } },
  preview: { port: 4173 },
  root: ".",
  plugins: [ViteEjsPlugin(siteData)],
  css: { preprocessorOptions: { scss: { api: "modern-compiler" } } },
  build: {
    outDir: "dist",
    sourcemap: true,
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        index: resolve("index.html"),
        courses: resolve("courses.html"),
        enrollment: resolve("enrollment.html")
      }
    }
  }
});
