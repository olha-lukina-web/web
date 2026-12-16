import { h } from "../core/dom.js";
import { picture, coverName } from "../core/images.js";

/** One course card (same BEM markup as the static LR3 card). */
export function courseCard(course) {
  const href = `courses.html#/item/${course.id}`;
  return h("li", { class: "card-list__item" },
    h("article", { class: "course-card" },
      h("figure", { class: "course-card__media" },
        picture({
          name: coverName(course.id), widths: [400, 800], width: 400, height: 225,
          alt: `Cover of the course ${course.title}`,
          sizes: "(min-width: 1280px) 357px, (min-width: 768px) 33vw, 100vw",
          cls: "course-card__picture"
        })),
      h("div", { class: "course-card__body" },
        h("p", { class: "course-card__category" }, course.category?.name),
        h("h3", { class: "course-card__title" }, h("a", { class: "course-card__link", href }, course.title)),
        h("p", { class: "course-card__author" }, `by ${course.instructor?.name ?? "Unknown"}`),
        h("p", { class: "course-card__meta" },
          h("span", { class: "course-card__rating" },
            h("span", { class: "star", "aria-hidden": "true" }, "★"), " ",
            h("span", { class: "visually-hidden" }, "Rating:"), ` ${course.rating}`,
            h("span", { class: "visually-hidden" }, " out of 5")),
          h("span", { class: "course-card__duration" },
            h("span", { class: "visually-hidden" }, "Duration:"), ` ${course.durationHours} h`),
          h("span", { class: "course-card__likes" },
            h("span", { "aria-hidden": "true" }, "♥"), " ",
            h("span", { class: "visually-hidden" }, "Likes:"), ` ${course.likes ?? 0}`)),
        h("div", { class: "course-card__footer" },
          h("p", { class: "course-card__price" },
            h("span", { class: "visually-hidden" }, "Price:"), " ", h("data", { value: course.price }, `$${course.price}`)),
          h("a", { class: "button button--secondary", href, "aria-label": `View course: ${course.title}` }, "View course")))));
}
