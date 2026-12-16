# DEVLOG

Keep short weekly notes:
- What did you build this week?
- Problems faced (and how you solved them)
- A small code snippet you're proud of
- Plans for next week

## Week 1
-

## Week 2 (LR2: HTML and semantics)
- Built 4 static pages with EJS partials (header, footer, breadcrumbs, picture, course card).
- Added responsive images (picture + webp/jpg srcset) and schema.org Course microdata.
- Problem: the template lint script failed on ESLint 9 (eslintrc no longer read). Fixed by migrating to eslint.config.js.
- Problem: Vite inlined small images as base64 into srcset. Fixed with build.assetsInlineLimit = 0.
- Next: SCSS 7-1 styling following the Figma design (LR3).

## Week 3 (LR3: SCSS and responsive)
- Rebuilt styles as SCSS 7-1 with tokens from Figma, mixins/functions, custom row/col grid, utilities, print and animations.
- Problem: `.button` display overrode the header CTA hiding on mobile. Fixed with the `u-hidden-below-md` utility.
- Problem: Sass deprecation warnings (global `nth`, `map-get`, `if()`). Fixed with `sass:list`/`sass:map` and the modern compiler API.

## Week 4
-
