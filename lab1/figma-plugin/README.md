# LR1: Skillforge (Online IT Courses Catalog) — Figma builder

## Запуск (потрібен Figma Desktop app)
1. Відкрий свій файл у Figma Desktop.
2. Меню: **Plugins → Development → Import plugin from manifest…** → обери `manifest.json` з цієї папки.
3. **Plugins → Development → LR1 Skillforge Builder**.
4. Результат: 3 сторінки файлу — `Design System`, `Desktop 1280`, `Mobile 360`.
5. Share → Anyone with the link → **Can view** → скопіюй посилання для здачі.

## Що створюється
- Color styles + Variables (collection `Colors`), Text styles (H1–H3, Body, Small, Button).
- Layout grid: desktop 12 col / margin 80 / gutter 24; mobile 4 col / margin 16 / gutter 16.
- Components з variants: Button (Primary/Secondary × Normal/Hover/Disabled), Input (Normal/Focus/Error), Course card (Default/Hover).
- 4 сторінки × 2 розкладки: Home, Courses, Course details, Enrollment.

## Шпаргалка до захисту
- **Палітра:** фон #F8FAFC, текст #0F172A, primary #4F46E5 (контраст на білому ≈ 6.3:1, AA), accent #F59E0B, + нейтралі/стани. Індиго = довіра/навчання, амбер — для акцентів.
- **Типографіка:** заголовки Poppins SemiBold (H1 48/56, mobile 32/40), текст Inter 16/24. Висота рядка ≈ 1.5 для тексту, ≈ 1.17–1.25 для заголовків.
- **Сітка:** 12 колонок на ≥1280 (3 картки по 4 колонки), 4 колонки на 360 (картки на всю ширину). Поля 80 → 16, gutter 24 → 16.
- **Адаптив:** hero в рядок → в колонку; сітки 3→1 колонка; навігація → burger; сайдбар (enroll/summary) під контентом.
