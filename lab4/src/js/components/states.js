import { h } from "../core/dom.js";

export const loadingState = (label = "Loading…") =>
  h("div", { class: "state state--loading", role: "status" },
    h("span", { class: "spinner", "aria-hidden": "true" }),
    h("p", { class: "state__text" }, label));

export const errorState = (message, onRetry) =>
  h("div", { class: "state state--error", role: "alert" },
    h("p", { class: "state__title" }, "Something went wrong"),
    h("p", { class: "state__text" }, message),
    onRetry && h("button", { class: "button button--primary", type: "button", onclick: onRetry }, "Try again"));

export const emptyState = (onReset) =>
  h("div", { class: "state state--empty" },
    h("p", { class: "state__title" }, "No courses match your filters"),
    h("p", { class: "state__text" }, "Try a different keyword or clear the filters."),
    h("button", { class: "button button--secondary", type: "button", onclick: onReset }, "Clear filters"));

export const breadcrumbs = (trail) =>
  h("nav", { class: "breadcrumbs", "aria-label": "Breadcrumb" },
    h("ol", { class: "breadcrumbs__list" },
      trail.map((step, index) => h("li", { class: "breadcrumbs__item" },
        index === trail.length - 1
          ? h("span", { "aria-current": "page" }, step.label)
          : h("a", { class: "breadcrumbs__link", href: step.href }, step.label)))));

/** Banner shown when the app runs on the built-in snapshot instead of json-server. */
export function showOfflineBanner() {
  if (document.querySelector(".demo-banner")) { return; }
  const banner = h("p", { class: "demo-banner", role: "status" },
    "Demo mode: json-server is not running, so data comes from a local snapshot. Changes are saved in this browser only.");
  const header = document.querySelector(".site-header");
  if (header) { header.after(banner); } else { document.body.prepend(banner); }
}
