import { h } from "../core/dom.js";
import { courseService } from "../services/ItemService.js";

const STORAGE_KEY = "skillforge:liked";

const readLiked = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
const writeLiked = (ids) => window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));

/**
 * Like button with optimistic update: the UI changes immediately, the PATCH
 * runs in the background and the old state is restored if it fails.
 */
export class LikeButton {
  constructor(course) {
    this.course = course;
    this.likes = course.likes ?? 0;
    this.liked = readLiked().includes(course.id);
    this.pending = false;

    this.button = h("button", { class: "like-button", type: "button", onclick: () => this.toggle() });
    this.message = h("p", { class: "like-message", role: "status" });
    this.root = h("div", { class: "like" }, this.button, this.message);
    this.paint();
  }

  paint() {
    this.button.setAttribute("aria-pressed", String(this.liked));
    this.button.replaceChildren(
      h("span", { class: "like-button__icon", "aria-hidden": "true" }, this.liked ? "♥" : "♡"),
      h("span", {}, this.liked ? "Liked" : "Like"),
      h("span", { class: "like-button__count" }, String(this.likes))
    );
  }

  async toggle() {
    if (this.pending) { return; }
    const before = { likes: this.likes, liked: this.liked };

    // 1. optimistic: update UI and local state straight away
    this.liked = !this.liked;
    this.likes += this.liked ? 1 : -1;
    this.pending = true;
    this.message.textContent = "";
    this.paint();

    try {
      // 2. persist to the server
      await courseService.update(this.course.id, { likes: this.likes });
      const ids = readLiked().filter((id) => id !== this.course.id);
      writeLiked(this.liked ? [...ids, this.course.id] : ids);
    } catch (error) {
      // 3. rollback
      this.likes = before.likes;
      this.liked = before.liked;
      this.paint();
      this.message.textContent = `Could not save your like (${error.message}). Reverted.`;
    } finally {
      this.pending = false;
    }
  }
}
