import { defineConfig } from "vite";
import { ViteEjsPlugin } from "vite-plugin-ejs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const db = JSON.parse(readFileSync(resolve("api/db.json"), "utf-8"));

// Join relational data once so EJS templates stay simple.
const categories = db.t5_categories;
const instructors = db.t5_instructors;
const courses = db.t5_courses.map((course) => ({
  ...course,
  category: categories.find((c) => c.id === course.categoryId),
  instructor: instructors.find((i) => i.id === course.instructorId)
}));
const categoriesWithCount = categories.map((category) => ({
  ...category,
  count: courses.filter((c) => c.categoryId === category.id).length
}));

const siteData = {
  site: { name: "Skillforge", email: "hello@skillforge.example", year: 2026 },
  courses,
  categories: categoriesWithCount,
  instructors,
  reviews: db.t5_reviews
};

export default defineConfig({
  base: "./",
  server: { port: 5173, open: true },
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
        course: resolve("course.html"),
        enrollment: resolve("enrollment.html")
      }
    }
  }
});
