# Лаба 2. HTML-розмітка

Чотири сторінки без стилів: Home, Courses, Course details, Enrollment.

Що тут є:
- семантичні теги: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, а ще таблиця і форми з `label`;
- картинки через `picture` та `srcset` (webp і jpg), у всіх є `alt`;
- навігація між сторінками відносними посиланнями;
- шапка, підвал, картка курсу та інші повторювані блоки зроблені шаблонами EJS (папка `src/partials`);
- мікророзмітка schema.org для курсу (`Course`) на сторінці `course.html`.

Дані для шаблонів беруться з `api/db.json`.

Запуск:

```bash
npm install
npm run dev
```

Перевірка (лінтер, збірка, валідація HTML, биті посилання):

```bash
npm run verify
```
