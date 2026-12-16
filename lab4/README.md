# Лаба 4. JavaScript і API

Та сама верстка з лаби 3, але тепер дані приходять з API (json-server), а сторінки живі: пошук, фільтри, сортування, пагінація, форма, лайки.

## Як запустити

```bash
cd lab4
npm install
npm run dev
```

Команда запускає одразу json-server (http://localhost:5174) і сайт (http://localhost:5173). Окремо: `npm run api` і `npm run web`.

Дані лежать у `api/db.json`: `courses`, `instructors`, `categories`, `reviews`, `enrollments`.

**Онлайн-версія без json-server.** На GitHub Pages сервера немає. Якщо API недоступний, застосунок бере копію `db.json` і працює з нею, а зміни (лайки, записи на курс) зберігає в `localStorage`. Зверху тоді показується жовта плашка «Demo mode». Локально з `npm run dev` плашки немає, все йде через справжній json-server.

## Що де лежить

```
src/js/
  api/http.js              HttpClient: axios, кеш GET-запитів, помилки
  api/mock.js              запасний варіант, коли json-server не запущений
  services/ItemService.js  ItemService (CRUD для однієї колекції) і CourseService
  core/Router.js           hash-роутер
  core/dom.js, images.js   маленькі DOM-хелпери, картинки webp/srcset
  components/              Paginator, LikeButton, CourseCard, стани loading/error/empty
  views/ListView.js        список курсів
  views/ItemView.js        сторінка курсу
  pages/                   home, courses, enrollment
```

## Що реалізовано

**Обов'язкова частина**
- Дані з json-server через axios, ніде не захардкожені. Класи `ItemService`, `ListView`, `Paginator`, базовий клієнт у `api/http.js`.
- Пошук (`q`), фільтри за категорією і рівнем, сортування (рейтинг, ціна, тривалість, лайки). Усе робить сервер через `q`, `categoryId`, `level`, `_sort`, `_order`.
- Пагінація по 6 курсів (`_page`, `_limit`, кількість береться із заголовка `X-Total-Count`). Стан усіх фільтрів і сторінки живе в URL.
- Форма запису на курс (`enrollment.html`) з валідацією: `required`, `pattern` (ім'я, телефон), `min`/`max` (вік 16-99), `minlength`, `maxlength`. Помилки показуються під полями. Дані йдуть POST у `/enrollments` і дублюються в `localStorage`.

**Додаткова частина**
- Кеш GET-запитів у пам'яті на 60 секунд, скидається після будь-якого запису. У лічильнику списку видно позначку `(cached)`.
- Індикатори завантаження (spinner) і помилок з кнопкою «Try again», порожній стан «No courses match».
- Hash-роутер без бібліотек: `courses.html#/list?q=react&page=2` і `courses.html#/item/3`. Кнопки «назад/вперед» працюють, посилання можна копіювати.

**Бонус**
- Лайк на сторінці курсу з оптимістичним оновленням: лічильник міняється одразу, PATCH іде у фоні. Якщо запит не вдався, значення повертається назад і з'являється повідомлення.

## Як перевірити лайк з відкатом

Відкрий курс, зупини json-server і натисни «Like». Лічильник спочатку збільшиться, а потім повернеться і покаже помилку.

## Перевірка

```bash
npm run verify    # eslint, збірка, html-validate, перевірка посилань
```
