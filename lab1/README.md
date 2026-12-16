# LR1: Figma design, Web and Mobile (Skillforge, Online IT Courses Catalog)

**Figma file (view):** https://www.figma.com/design/MRnw2Grz9ultmNM8bq6dFI/Untitled
(Pages: `Design System`, `Desktop 1280`, `Mobile 360`.)

## Design system
- **Colors (Figma Styles + Variables):** background `#F8FAFC`, text `#0F172A`, primary `#4F46E5` (hover `#4338CA`), accent `#F59E0B`, plus neutrals: surface, border, soft, error.
- **Typography (Text styles):** headings Poppins SemiBold (H1 48/56, mobile 32/40; H2 32/40; H3 20/28), body Inter 16/24, small 14/20.
- **Components with variants:** Button (Primary / Secondary / Accent x Normal / Hover / Disabled), Input (Normal / Focus / Error), Course card (Default / Hover).
- **Grid:** desktop 12 columns (margin 80, gutter 24), mobile 4 columns (margin 16, gutter 16).

## Pages (desktop 1280 and mobile 360)
Home, Courses, Course details, Enrollment.

## How the file was built
`figma-plugin/` contains the Figma plugin that generated styles, variables, components and all 8 layouts
(Plugins > Development > Import plugin from manifest > `figma-plugin/manifest.json`).
Requires Figma Desktop. See `figma-plugin/README.md`.
