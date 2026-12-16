import { h, qs } from "../core/dom.js";
import { loadingState } from "../components/states.js";
import { courseService, enrollmentService } from "../services/ItemService.js";

const LOCAL_KEY = "skillforge:enrollments";

/** Custom messages for the browser's built-in validation states. */
function messageFor(input) {
  const { validity: v } = input;
  const label = input.dataset.label || "This field";
  if (v.valueMissing) { return input.type === "checkbox" ? "You need to accept the terms to continue." : `${label} is required.`; }
  if (v.typeMismatch) { return "Enter a valid email address, like name@example.com."; }
  if (v.tooShort) { return `${label} must be at least ${input.minLength} characters.`; }
  if (v.tooLong) { return `${label} must be at most ${input.maxLength} characters.`; }
  if (v.rangeUnderflow) { return `${label} must be at least ${input.min}.`; }
  if (v.rangeOverflow) { return `${label} must be at most ${input.max}.`; }
  if (v.patternMismatch) { return input.dataset.patternMessage || `${label} has an invalid format.`; }
  return "Please check this field.";
}

/** Enrollment form: constraint validation, POST to the API, copy in localStorage. */
export class EnrollmentForm {
  constructor(form) {
    this.form = form;
    this.status = qs("#form-status", form);
    this.submitButton = qs("[type=submit]", form);
    this.summary = qs("#summary-slot");
    this.courses = [];
    this.inputs = [...form.elements].filter((el) => ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName) && el.type !== "radio");

    form.addEventListener("submit", (event) => this.onSubmit(event));
    this.inputs.forEach((input) => {
      input.addEventListener("blur", () => this.validate(input));
      input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") { this.validate(input); } });
      input.addEventListener("change", () => this.validate(input));
    });
    const message = qs("#message", form);
    message.addEventListener("input", () => this.countMessage());
  }

  async init() {
    const select = qs("#course", this.form);
    this.summary.replaceChildren(loadingState("Loading courses…"));
    try {
      const { items } = await courseService.list({ _sort: "title", _order: "asc", _expand: ["instructor"] });
      this.courses = items;
      select.replaceChildren(
        h("option", { value: "" }, "Select a course"),
        ...items.map((c) => h("option", { value: c.id }, c.title))
      );
      const wanted = new URLSearchParams(window.location.search).get("course");
      select.value = items.some((c) => String(c.id) === wanted) ? wanted : String(items[0].id);
      select.addEventListener("change", () => this.renderSummary());
      this.renderSummary();
    } catch (error) {
      this.summary.replaceChildren(h("p", { class: "form__error", role: "alert" }, `Could not load courses: ${error.message}`));
      select.replaceChildren(h("option", { value: "" }, "Courses unavailable"));
    }
  }

  countMessage() {
    const message = qs("#message", this.form);
    qs("#message-count", this.form).textContent = `${message.value.length} / ${message.maxLength}`;
  }

  renderSummary() {
    const course = this.courses.find((c) => String(c.id) === qs("#course", this.form).value);
    if (!course) { this.summary.replaceChildren(h("p", { class: "summary__course" }, "Choose a course to see the price.")); return; }
    this.summary.replaceChildren(
      h("p", { class: "summary__course" }, course.title),
      h("p", { class: "summary__author" }, `by ${course.instructor?.name ?? "Unknown"}`),
      h("dl", { class: "summary__list" },
        h("div", { class: "summary__row" }, h("dt", {}, "Course price"), h("dd", {}, `$${course.price}`)),
        h("div", { class: "summary__row" }, h("dt", {}, "Discount"), h("dd", {}, "-$0")),
        h("div", { class: "summary__row summary__row--total" }, h("dt", {}, "Total"), h("dd", {}, `$${course.price}`)))
    );
  }

  validate(input) {
    const error = qs(`#${input.id}-error`, this.form);
    const valid = input.checkValidity();
    input.setAttribute("aria-invalid", String(!valid));
    if (error) { error.textContent = valid ? "" : messageFor(input); }
    return valid;
  }

  async onSubmit(event) {
    event.preventDefault();
    this.status.textContent = "";
    this.status.className = "form__status";

    const invalid = this.inputs.filter((input) => !this.validate(input));
    if (invalid.length > 0) {
      invalid[0].focus();
      this.status.textContent = `Please fix ${invalid.length} ${invalid.length === 1 ? "field" : "fields"} and try again.`;
      this.status.classList.add("form__status--error");
      return;
    }

    const data = new FormData(this.form);
    const payload = {
      courseId: Number(data.get("course")),
      fullName: data.get("fullName").trim(),
      email: data.get("email").trim(),
      age: Number(data.get("age")),
      country: data.get("country"),
      phone: data.get("phone").trim(),
      plan: data.get("plan"),
      message: data.get("message").trim(),
      createdAt: new Date().toISOString()
    };

    this.submitButton.disabled = true;
    this.submitButton.textContent = "Sending…";
    try {
      const saved = await enrollmentService.create(payload);
      const local = JSON.parse(window.localStorage.getItem(LOCAL_KEY) || "[]");
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify([...local, saved]));
      this.showSuccess(saved);
    } catch (error) {
      this.status.textContent = `We could not send your enrollment: ${error.message}`;
      this.status.classList.add("form__status--error");
      this.submitButton.disabled = false;
      this.submitButton.textContent = "Confirm enrollment";
    }
  }

  showSuccess(saved) {
    const course = this.courses.find((c) => c.id === saved.courseId);
    const box = h("div", { class: "state state--success", role: "status", tabindex: "-1" },
      h("p", { class: "state__title" }, "You are enrolled!"),
      h("p", { class: "state__text" }, `Enrollment #${saved.id} for "${course?.title ?? "the course"}" is saved. A confirmation will be sent to ${saved.email}.`),
      h("a", { class: "button button--primary", href: "courses.html#/list" }, "Browse more courses"));
    this.form.replaceChildren(box);
    box.focus();
  }
}

export function initEnrollmentPage() {
  const form = qs("#enrollment-form");
  if (form) { new EnrollmentForm(form).init(); }
}
