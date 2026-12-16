# LR2: HTML markup and semantics (Skillforge, Online IT Courses Catalog)

Unstyled skeleton of 4 pages: Home, Courses, Course details, Enrollment.

- Semantic tags: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, plus a `table` and `form`s with labels.
- Responsive images: `<picture>` with webp/jpg `srcset` and `sizes`; meaningful `alt`, `aria-label`, `aria-current`.
- Relative navigation between pages; skip link and breadcrumbs.
- **EJS templates** (`src/partials/`): head, header, footer, breadcrumbs, picture, course card.
- **schema.org microdata** for one entity type: `Course` (`course.html`).
- No inline styles; BEM class names (styled in LR3).

```bash
npm install
npm run dev        # http://localhost:5173
npm run verify     # lint + build + html-validate + link check
```
Data for templates: `api/db.json` (`t5_*`), joined in `vite.config.js`.
