/**
 * Offline stand-in for json-server, used only when the real API is not
 * reachable (for example on the GitHub Pages preview).  It understands the
 * query parameters the app sends: q, field=value, _sort, _order, _page,
 * _limit, _expand and _embed.  Writes are kept in localStorage.
 */
const STORAGE_KEY = "skillforge:mock-db";

const plural = (word) => (word.endsWith("y") ? `${word.slice(0, -1)}ies` : `${word}s`);
const singular = (word) => (word.endsWith("ies") ? `${word.slice(0, -3)}y` : word.replace(/s$/, ""));
const asArray = (value) => (Array.isArray(value) ? value : [value]);

function fail(status, message) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

export class MockServer {
  constructor(db) {
    this.db = db;
  }

  static async create() {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) { return new MockServer(JSON.parse(saved)); }
    const { default: snapshot } = await import("../../../api/db.json");
    return new MockServer(structuredClone(snapshot));
  }

  persist() {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
  }

  async handle(method, url, { params = {}, data } = {}) {
    const [, name, id] = url.split("/");
    const table = this.db[name];
    if (!table) { fail(404, `Unknown resource /${name}`); }

    if (method === "get") { return id ? this.getOne(name, Number(id), params) : this.getMany(name, params); }
    if (method === "post") {
      const created = { ...data, id: Math.max(0, ...table.map((row) => row.id)) + 1 };
      table.push(created);
      this.persist();
      return { data: created, total: 1 };
    }
    if (method === "patch") {
      const row = table.find((item) => item.id === Number(id));
      if (!row) { fail(404, "Not found"); }
      Object.assign(row, data);
      this.persist();
      return { data: row, total: 1 };
    }
    return fail(405, "Method not supported");
  }

  getOne(name, id, params) {
    const row = this.db[name].find((item) => item.id === id);
    if (!row) { fail(404, "Not found"); }
    return { data: this.decorate(name, [row], params)[0], total: 1 };
  }

  getMany(name, params) {
    let rows = [...this.db[name]];
    const { q, _sort, _order = "asc", _page, _limit, _expand, _embed, ...filters } = params;

    if (q) {
      const needle = String(q).toLowerCase();
      rows = rows.filter((row) => Object.values(row).some((v) => typeof v !== "object" && String(v).toLowerCase().includes(needle)));
    }
    Object.entries(filters).forEach(([field, value]) => {
      rows = rows.filter((row) => asArray(value).some((v) => String(row[field]) === String(v)));
    });
    if (_sort) {
      const dir = _order === "desc" ? -1 : 1;
      rows.sort((a, b) => {
        if (a[_sort] === b[_sort]) { return 0; }
        return (a[_sort] > b[_sort] ? 1 : -1) * dir;
      });
    }
    const total = rows.length;
    if (_limit) {
      const page = Number(_page) || 1;
      rows = rows.slice((page - 1) * Number(_limit), page * Number(_limit));
    }
    return { data: this.decorate(name, rows, { _expand, _embed }), total };
  }

  /** _expand=category adds the parent row, _embed=courses adds child rows. */
  decorate(name, rows, { _expand, _embed }) {
    return rows.map((row) => {
      const copy = { ...row };
      asArray(_expand || []).forEach((key) => {
        copy[key] = this.db[plural(key)]?.find((item) => item.id === row[`${key}Id`]);
      });
      asArray(_embed || []).forEach((key) => {
        copy[key] = (this.db[key] || []).filter((item) => item[`${singular(name)}Id`] === row.id);
      });
      return copy;
    });
  }
}
