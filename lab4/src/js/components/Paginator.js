import { h } from "../core/dom.js";

/**
 * Numbered pagination.  Every control is a real link to the hash URL of
 * that page (hrefFor), so it works with the keyboard, the back button
 * and "open in new tab".
 */
export class Paginator {
  constructor({ page, total, limit, hrefFor }) {
    this.page = page;
    this.pages = Math.max(1, Math.ceil(total / limit));
    this.hrefFor = hrefFor;
  }

  get hidden() { return this.pages <= 1; }

  link(page, label, extra = {}) {
    return h("li", {}, h("a", { class: "pagination__link", href: this.hrefFor(page), ...extra }, label));
  }

  render() {
    const items = [];
    if (this.page > 1) { items.push(this.link(this.page - 1, "Previous", { rel: "prev" })); }
    for (let p = 1; p <= this.pages; p += 1) {
      const current = p === this.page;
      items.push(this.link(p, String(p), {
        "aria-label": current ? `Page ${p}, current page` : `Page ${p}`,
        "aria-current": current ? "page" : null
      }));
    }
    if (this.page < this.pages) { items.push(this.link(this.page + 1, "Next", { rel: "next" })); }
    return h("nav", { class: "pagination", "aria-label": "Pagination" }, h("ol", { class: "pagination__list" }, items));
  }
}
