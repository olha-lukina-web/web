/**
 * Minimal hash router.  Routes look like  #/list?q=js&page=2  and  #/item/3.
 * A route's mount() returns a view object { update?(params), destroy?() }.
 * When the same route fires again and the view has update(), it is reused,
 * so typing in the search box does not rebuild the whole page.
 */
export class Router {
  constructor(routes, { onChange = () => {} } = {}) {
    this.routes = routes; // [{ name, pattern: RegExp, mount(params) }]
    this.onChange = onChange;
    this.current = null;
    this.token = 0;
  }

  static parse(hash = window.location.hash) {
    const raw = hash.replace(/^#/, "") || "/list";
    const [path, search = ""] = raw.split("?");
    return { path: path || "/list", query: new URLSearchParams(search) };
  }

  static href(path, query = {}) {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (value !== "" && value !== null && value !== undefined) { params.set(key, value); }
    });
    const search = params.toString();
    return `#${path}${search ? `?${search}` : ""}`;
  }

  start() {
    window.addEventListener("hashchange", () => this.resolve());
    return this.resolve();
  }

  /** Default = new history entry; replace = same entry (used while typing). */
  navigate(path, query = {}, { replace = false } = {}) {
    const href = Router.href(path, query);
    if (href === window.location.hash) { return this.resolve(); }
    if (replace) {
      window.history.replaceState(null, "", href);
      return this.resolve();
    }
    window.location.hash = href;
    return Promise.resolve();
  }

  async resolve() {
    const { path, query } = Router.parse();
    const route = this.routes.find((r) => r.pattern.test(path));
    const token = ++this.token;
    if (!route) { return this.navigate("/list", {}, { replace: true }); }
    const params = { query, args: path.match(route.pattern).slice(1) };

    if (this.current && this.current.name === route.name && this.current.view.update) {
      this.onChange(route.name, params);
      return this.current.view.update(params);
    }
    if (this.current && this.current.view.destroy) { this.current.view.destroy(); }
    this.current = null;
    this.onChange(route.name, params);
    const view = await route.mount(params);
    if (token === this.token) { this.current = { name: route.name, view }; }
    return undefined;
  }
}
