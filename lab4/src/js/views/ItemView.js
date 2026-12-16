import dayjs from "dayjs";
import { h } from "../core/dom.js";
import { picture, coverName } from "../core/images.js";
import { LikeButton } from "../components/LikeButton.js";
import { loadingState, errorState, breadcrumbs } from "../components/states.js";
import { courseService, reviewService } from "../services/ItemService.js";

const LEARN = ["Core concepts from scratch", "Hands-on exercises in every module", "A portfolio-ready final project", "Best practices used in real teams"];
const MODULES = [
  ["Basics", 6],
  ["Core techniques", 8],
  ["Working with data and APIs", 7],
  ["Final project", 9]
];

const star = () => h("span", { class: "star", "aria-hidden": "true" }, "★");

/** Course details page: #/item/:id */
export class ItemView {
  constructor(root) {
    this.root = root;
  }

  async mount({ args }) {
    const id = Number(args[0]);
    this.root.replaceChildren(loadingState("Loading course…"));
    try {
      const [course, reviews] = await Promise.all([
        courseService.details(id),
        reviewService.list({ courseId: id, _sort: "date", _order: "desc" })
      ]);
      this.render(course, reviews.items);
      document.title = `${course.title} | Skillforge`;
    } catch (error) {
      const notFound = error.status === 404;
      this.root.replaceChildren(
        breadcrumbs([{ label: "Home", href: "index.html" }, { label: "Courses", href: "courses.html#/list" }, { label: "Course" }]),
        errorState(notFound ? "This course does not exist." : error.message, notFound ? null : () => this.mount({ args })),
        notFound && h("a", { class: "button button--secondary", href: "courses.html#/list" }, "Back to all courses")
      );
    }
    return this;
  }

  render(course, reviews) {
    const like = new LikeButton(course);
    const article = h("article", { class: "course", itemscope: true, itemtype: "https://schema.org/Course" },
      h("header", { class: "course__header" },
        h("p", { class: "badge" }, h("span", { itemprop: "about" }, course.category.name)),
        h("h1", { class: "course__title", itemprop: "name" }, course.title),
        h("p", { class: "course__meta" },
          h("span", {}, "by ",
            h("span", { itemprop: "author", itemscope: true, itemtype: "https://schema.org/Person" },
              h("span", { itemprop: "name" }, course.instructor.name))),
          h("span", { itemprop: "aggregateRating", itemscope: true, itemtype: "https://schema.org/AggregateRating" },
            star(), h("span", { class: "visually-hidden" }, "Rated"), " ",
            h("span", { itemprop: "ratingValue" }, String(course.rating)),
            h("span", { class: "visually-hidden" }, " out of 5 based on"),
            " (", h("span", { itemprop: "reviewCount" }, String(course.reviewsCount)), " reviews)",
            h("meta", { itemprop: "bestRating", content: "5" })),
          h("span", {}, h("meta", { itemprop: "timeRequired", content: `PT${course.durationHours}H` }), `${course.durationHours} h`),
          h("span", { itemprop: "educationalLevel" }, course.level),
          h("meta", { itemprop: "inLanguage", content: "en" })),
        h("span", { itemprop: "provider", itemscope: true, itemtype: "https://schema.org/Organization" },
          h("meta", { itemprop: "name", content: "Skillforge" })),
        like.root),

      h("figure", { class: "course__media" },
        picture({
          name: coverName(course.id), widths: [400, 800], width: 800, height: 450,
          alt: `Preview of the course ${course.title}`, sizes: "(min-width: 1280px) 640px, 100vw",
          cls: "course__picture", lazy: false
        })),

      h("section", { class: "course__section", "aria-labelledby": "about-title" },
        h("h2", { class: "section-title", id: "about-title" }, "About this course"),
        h("p", { itemprop: "description" }, course.summary)),

      h("section", { class: "course__section", "aria-labelledby": "learn-title" },
        h("h2", { class: "section-title", id: "learn-title" }, "What you will learn"),
        h("ul", { class: "checklist" }, LEARN.map((item) => h("li", { class: "checklist__item", itemprop: "teaches" }, item)))),

      h("section", { class: "course__section", "aria-labelledby": "curriculum-title" },
        h("h2", { class: "section-title", id: "curriculum-title" }, "Curriculum"),
        h("ol", { class: "curriculum" }, MODULES.map(([title, lessons], index) => h("li", { class: "curriculum__item" },
          h("h3", { class: "curriculum__title" }, `Module ${index + 1}: ${title}`),
          h("p", { class: "curriculum__meta" }, `${lessons} lessons`))))),

      h("section", { class: "course__section instructor", "aria-labelledby": "instructor-title" },
        h("h2", { class: "section-title", id: "instructor-title" }, "Instructor"),
        h("div", { class: "instructor__card" },
          h("figure", { class: "instructor__media" },
            picture({
              name: "instructor", widths: [96, 192], width: 96, height: 96,
              alt: `Portrait of ${course.instructor.name}`, sizes: "96px", cls: "instructor__picture"
            })),
          h("div", { class: "instructor__info" },
            h("h3", { class: "instructor__name" }, course.instructor.name),
            h("p", { class: "instructor__role" }, course.instructor.title),
            h("p", { class: "instructor__bio" }, course.instructor.bio)))),

      h("section", { class: "course__section reviews", "aria-labelledby": "reviews-title" },
        h("h2", { class: "section-title", id: "reviews-title" }, `Reviews (${reviews.length})`),
        reviews.length === 0
          ? h("p", {}, "No reviews yet.")
          : h("ul", { class: "reviews__list" }, reviews.map((review) => h("li", { class: "reviews__item" },
            h("article", { class: "review", itemprop: "review", itemscope: true, itemtype: "https://schema.org/Review" },
              h("header", { class: "review__header" },
                h("p", { class: "review__author", itemprop: "author", itemscope: true, itemtype: "https://schema.org/Person" },
                  h("span", { itemprop: "name" }, review.author)),
                h("p", { class: "review__rating", itemprop: "reviewRating", itemscope: true, itemtype: "https://schema.org/Rating" },
                  star(), " ", h("span", { class: "visually-hidden" }, "Rating:"), " ",
                  h("span", { itemprop: "ratingValue" }, String(review.rating)),
                  h("span", { class: "visually-hidden" }, " out of 5"),
                  h("meta", { itemprop: "bestRating", content: "5" })),
                h("p", { class: "review__date" },
                  h("time", { datetime: review.date, itemprop: "datePublished" }, dayjs(review.date).format("MMM D, YYYY")))),
              h("blockquote", { class: "review__text", itemprop: "reviewBody" }, h("p", {}, review.text))))))),

      h("div", { itemprop: "offers", itemscope: true, itemtype: "https://schema.org/Offer", hidden: true },
        h("meta", { itemprop: "price", content: String(course.price) }),
        h("meta", { itemprop: "priceCurrency", content: "USD" }),
        h("link", { itemprop: "availability", href: "https://schema.org/InStock" })));

    const aside = h("aside", { class: "enroll-card", "aria-labelledby": "enroll-title" },
      h("h2", { class: "enroll-card__title", id: "enroll-title" }, "Enroll in this course"),
      h("p", { class: "enroll-card__price" }, h("span", { class: "visually-hidden" }, "Price:"), " ", h("data", { value: course.price }, `$${course.price}`)),
      h("p", { class: "enroll-card__note" }, "Lifetime access, certificate, 30-day refund"),
      h("a", { class: "button button--accent", href: `enrollment.html?course=${course.id}` }, "Enroll now"),
      h("a", { class: "button button--secondary", href: "courses.html#/list" }, "Back to all courses"),
      h("ul", { class: "enroll-card__list" },
        h("li", {}, `${course.durationHours} hours of video`),
        h("li", {}, `${course.lessons} coding exercises`),
        h("li", {}, "Final project")));

    this.root.replaceChildren(
      breadcrumbs([{ label: "Home", href: "index.html" }, { label: "Courses", href: "courses.html#/list" }, { label: course.title }]),
      h("div", { class: "course-layout" }, article, aside)
    );
  }
}
