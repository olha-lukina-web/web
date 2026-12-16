import { h, debounce } from "../core/dom.js";
import { Router } from "../core/Router.js";
import { courseCard } from "../components/CourseCard.js";
import { Paginator } from "../components/Paginator.js";
import { loadingState, errorState, emptyState, breadcrumbs } from "../components/states.js";
import { courseService, categoryService, PAGE_SIZE } from "../services/ItemService.js";

const DEFAULT_SORT = "rating:desc";
const SORTS = [
  ["rating:desc", "Rating: high to low"],
  ["price:asc", "Price: low to high"],
  ["price:desc", "Price: high to low"],
  ["durationHours:asc", "Duration: shortest first"],
  ["likes:desc", "Most liked"]
];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

/** State lives in the URL: #/list?q=js&category=1&level=Beginner&sort=price:asc&page=2 */
function readState(query) {
  return {
    q: query.get("q") || "",
    category: query.get("category") || "",
    level: query.get("level") || "",
    sort: query.get("sort") || DEFAULT_SORT,
    page: Math.max(1, Number(query.get("page")) || 1)
  };
}

const toQuery = (state) => ({
  q: state.q,
  category: state.category,
  level: state.level,
  sort: state.sort === DEFAULT_SORT ? "" : state.sort,
  page: state.page > 1 ? state.page : ""
});

export class ListView {
  constructor(router, root) {
    this.router = router;
    this.root = root;
    this.state = readState(new URLSearchParams());
    this.requestId = 0;
    this.categories = [];
  }

  async mount({ query }) {
    this.buildShell();
    this.state = readState(query);
    await this.loadCategories();
    await this.update({ query });
    return this;
  }

  go(patch, options = {}) {
    const next = { ...this.state, page: 1, ...patch };
    this.router.navigate("/list", toQuery(next), options);
  }

  select(name, label, options) {
    const id = `filter-${name}`;
    const control = h("select", { class: "form__select", id, name },
      options.map(([value, text]) => h("option", { value }, text)));
    control.addEventListener("change", () => this.go({ [name]: control.value }));
    return { control, field: h("div", { class: "form__field" }, h("label", { class: "form__label", for: id }, label), control) };
  }

  buildShell() {
    this.search = h("input", {
      class: "form__input", id: "filter-q", name: "q", type: "search",
      placeholder: "Search courses", autocomplete: "off"
    });
    this.search.addEventListener("input", debounce(() => this.go({ q: this.search.value.trim() }, { replace: true }), 300));

    const category = this.select("category", "Category", [["", "All categories"]]);
    const level = this.select("level", "Level", [["", "Any level"], ...LEVELS.map((l) => [l, l])]);
    const sort = this.select("sort", "Sort by", SORTS);
    this.categorySelect = category.control;
    this.levelSelect = level.control;
    this.sortSelect = sort.control;

    this.form = h("form", { class: "filters__form", role: "search", "aria-label": "Search and filter courses" },
      h("div", { class: "form__field" }, h("label", { class: "form__label", for: "filter-q" }, "Search"), this.search),
      category.field, level.field, sort.field,
      h("div", { class: "filters__actions" },
        h("button", { class: "button button--secondary", type: "button", onclick: () => this.reset() }, "Reset")));
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.go({ q: this.search.value.trim() });
    });

    this.chips = h("ul", { class: "quick-filters__list" });
    this.heading = h("h2", { class: "section-title", id: "results-title", tabindex: "-1" }, "Course list");
    this.count = h("p", { class: "results__count", role: "status" });
    this.body = h("div", { class: "results__body", "aria-live": "polite" });
    this.pager = h("div", { class: "results__pager" });

    this.root.replaceChildren(
      breadcrumbs([{ label: "Home", href: "index.html" }, { label: "Courses" }]),
      h("header", { class: "page-header" },
        h("h1", { class: "page-header__title" }, "All courses"),
        h("p", { class: "page-header__text" }, "Find the right course for your next career step.")),
      h("section", { class: "filters", "aria-labelledby": "filters-title" },
        h("h2", { class: "filters__title visually-hidden", id: "filters-title" }, "Filter courses"),
        this.form,
        h("nav", { class: "quick-filters", "aria-label": "Quick category filters" }, this.chips)),
      h("section", { class: "results", "aria-labelledby": "results-title" }, this.heading, this.count, this.body, this.pager)
    );
  }

  async loadCategories() {
    try {
      const { items } = await categoryService.list();
      this.categories = items;
      this.categorySelect.append(...items.map((c) => h("option", { value: c.id }, c.name)));
    } catch {
      // The course list shows its own error state; filters simply stay on "All".
      this.categories = [];
    }
  }

  renderChips() {
    const chip = (label, categoryId) => {
      const active = String(this.state.category) === String(categoryId);
      return h("li", {}, h("a", {
        class: "chip", href: Router.href("/list", toQuery({ ...this.state, category: categoryId, page: 1 })),
        "aria-current": active ? "true" : null
      }, label));
    };
    this.chips.replaceChildren(chip("All", ""), ...this.categories.map((c) => chip(c.name, c.id)));
  }

  syncControls() {
    const { q, category, level, sort } = this.state;
    if (this.search.value.trim() !== q) { this.search.value = q; }
    this.categorySelect.value = category;
    this.levelSelect.value = level;
    this.sortSelect.value = sort;
    this.renderChips();
  }

  reset() {
    this.router.navigate("/list", {});
  }

  async update({ query }) {
    const previousPage = this.state.page;
    this.state = readState(query);
    this.syncControls();
    const id = ++this.requestId;

    this.body.setAttribute("aria-busy", "true");
    this.body.replaceChildren(loadingState("Loading courses…"));
    this.pager.replaceChildren();

    try {
      const { items, total, cached } = await courseService.search(this.state);
      if (id !== this.requestId) { return; } // a newer request already took over

      const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
      if (this.state.page > lastPage) { this.go({ page: lastPage }, { replace: true }); return; }

      this.count.textContent = `${total} ${total === 1 ? "course" : "courses"} found${cached ? " (cached)" : ""}`;
      if (items.length === 0) {
        this.body.replaceChildren(emptyState(() => this.reset()));
      } else {
        this.body.replaceChildren(h("ul", { class: "card-list" }, items.map(courseCard)));
      }
      const paginator = new Paginator({
        page: this.state.page, total, limit: PAGE_SIZE,
        hrefFor: (page) => Router.href("/list", toQuery({ ...this.state, page }))
      });
      if (!paginator.hidden) { this.pager.replaceChildren(paginator.render()); }
      if (previousPage !== this.state.page) { this.heading.focus({ preventScroll: false }); }
    } catch (error) {
      if (id !== this.requestId) { return; }
      this.count.textContent = "";
      this.body.replaceChildren(errorState(error.message, () => this.update({ query })));
    } finally {
      if (id === this.requestId) { this.body.removeAttribute("aria-busy"); }
    }
  }
}
