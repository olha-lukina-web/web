import axios from "axios";
import { MockServer } from "./mock.js";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5174";
const CACHE_TTL = 60_000;

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

/**
 * Base HTTP client: axios + in-memory GET cache + offline fallback.
 * The cache is cleared after every write, so lists never show stale data.
 */
export class HttpClient {
  constructor(baseURL = BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 3000,
      // _expand=a&_expand=b instead of _expand[]=a, which json-server needs
      paramsSerializer: { indexes: null }
    });
    this.cache = new Map();
    this.mock = null;
    this.reachable = false;
    this.listeners = new Set();
  }

  get offline() { return this.mock !== null; }

  onOffline(fn) {
    this.listeners.add(fn);
    if (this.offline) { fn(); }
  }

  async get(url, params = {}) {
    const key = `${url}?${JSON.stringify(params)}`;
    const hit = this.cache.get(key);
    if (hit && Date.now() - hit.time < CACHE_TTL) { return { ...hit.value, cached: true }; }
    const value = await this.send("get", url, { params });
    this.cache.set(key, { time: Date.now(), value });
    return { ...value, cached: false };
  }

  async post(url, data) {
    const result = await this.send("post", url, { data });
    this.cache.clear();
    return result;
  }

  async patch(url, data) {
    const result = await this.send("patch", url, { data });
    this.cache.clear();
    return result;
  }

  async send(method, url, options) {
    if (!this.mock) {
      try {
        const res = await this.client.request({ method, url, ...options });
        this.reachable = true;
        return { data: res.data, total: Number(res.headers["x-total-count"] ?? NaN) };
      } catch (error) {
        if (error.response) { throw new ApiError(`Server answered ${error.response.status}`, error.response.status); }
        // Network failure. If the very first request fails, json-server is not running: use the local snapshot.
        if (this.reachable) { throw new ApiError("Cannot reach the API. Is json-server running?"); }
        this.mock = await MockServer.create();
        this.listeners.forEach((fn) => fn());
      }
    }
    try {
      return await this.mock.handle(method, url, options);
    } catch (error) {
      throw new ApiError(error.message, error.status);
    }
  }
}

export const http = new HttpClient();
