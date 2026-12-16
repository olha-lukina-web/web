import { h, qs } from "../core/dom.js";
import { courseCard } from "../components/CourseCard.js";
import { loadingState, errorState } from "../components/states.js";
import { courseService, categoryService, ItemService } from "../services/ItemService.js";

const instructorService = new ItemService("instructors");
const reviewService = new ItemService("reviews");

const stat = (value, label) =>
  h("li", { class: "stats__item" }, h("p", { class: "stats__value" }, String(value)), h("p", { class: "stats__label" }, label));

async function fill(container, label, load) {
  container.setAttribute("aria-busy", "true");
  container.replaceChildren(loadingState(label));
  try {
    container.replaceChildren(...(await load()));
  } catch (error) {
    container.replaceChildren(errorState(error.message, () => fill(container, label, load)));
  } finally {
    container.removeAttribute("aria-busy");
  }
}

/** Home page: numbers, category tiles and the top courses all come from the API. */
export function initHomePage() {
  fill(qs("#stats-slot"), "Loading numbers…", async () => {
    const [courses, instructors, reviews] = await Promise.all([
      courseService.list({ _limit: 1 }), instructorService.list({ _limit: 1 }), reviewService.list({ _limit: 1 })
    ]);
    return [h("ul", { class: "stats__list" },
      stat(courses.total, "Courses"), stat(instructors.total, "Instructors"), stat(reviews.total, "Student reviews"))];
  });

  fill(qs("#categories-slot"), "Loading categories…", async () => {
    const { items } = await categoryService.list({ _embed: "courses" });
    return [h("ul", { class: "categories__list" }, items.map((category) => h("li", { class: "categories__item" },
      h("a", { class: "category-tile", href: `courses.html#/list?category=${category.id}` },
        h("span", { class: "category-tile__name" }, category.name),
        h("span", { class: "category-tile__count" }, `${category.courses.length} ${category.courses.length === 1 ? "course" : "courses"}`)))))];
  });

  fill(qs("#popular-slot"), "Loading courses…", async () => {
    const { items } = await courseService.list({ _sort: "rating", _order: "desc", _limit: 3, _expand: ["category", "instructor"] });
    return [h("ul", { class: "card-list" }, items.map(courseCard))];
  });
}
