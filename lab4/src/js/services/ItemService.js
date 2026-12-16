import { http } from "../api/http.js";

export const PAGE_SIZE = 6;

/** Generic CRUD wrapper around one json-server collection. */
export class ItemService {
  constructor(resource, client = http) {
    this.resource = resource;
    this.http = client;
  }

  async list(params = {}) {
    const { data, total, cached } = await this.http.get(`/${this.resource}`, params);
    return { items: data, total: Number.isNaN(total) ? data.length : total, cached };
  }

  async get(id, params = {}) {
    const { data } = await this.http.get(`/${this.resource}/${id}`, params);
    return data;
  }

  async create(payload) {
    const { data } = await this.http.post(`/${this.resource}`, payload);
    return data;
  }

  async update(id, patch) {
    const { data } = await this.http.patch(`/${this.resource}/${id}`, patch);
    return data;
  }
}

class CourseService extends ItemService {
  constructor() { super("courses"); }

  /** state = { q, category, level, sort: "rating:desc", page } */
  search({ q = "", category = "", level = "", sort = "rating:desc", page = 1 } = {}) {
    const [field, order] = sort.split(":");
    return this.list({
      q: q || undefined,
      categoryId: category || undefined,
      level: level || undefined,
      _sort: field,
      _order: order,
      _page: page,
      _limit: PAGE_SIZE,
      _expand: ["category", "instructor"]
    });
  }

  details(id) { return this.get(id, { _expand: ["category", "instructor"] }); }
}

export const courseService = new CourseService();
export const categoryService = new ItemService("categories");
export const reviewService = new ItemService("reviews");
export const enrollmentService = new ItemService("enrollments");
