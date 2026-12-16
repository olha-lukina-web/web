import { qs, qsa } from "../core/dom.js";
import { Router } from "../core/Router.js";
import { ListView } from "../views/ListView.js";
import { ItemView } from "../views/ItemView.js";

/** Courses page: a hash router switches between the list and the details view. */
export function initCoursesPage() {
  const root = qs("#app");
  const router = new Router([
    { name: "list", pattern: /^\/list$/, mount: (params) => new ListView(router, root).mount(params) },
    { name: "item", pattern: /^\/item\/(\d+)$/, mount: (params) => new ItemView(root).mount(params) }
  ], {
    onChange: (name) => {
      // Highlight the right menu entry and reset the title for each route.
      qsa(".site-nav__link").forEach((link) => {
        const active = link.dataset.nav === (name === "item" ? "course" : "courses");
        if (active) { link.setAttribute("aria-current", "page"); } else { link.removeAttribute("aria-current"); }
      });
      document.title = name === "list" ? "All courses | Skillforge" : "Course | Skillforge";
    }
  });
  return router.start();
}
