import { h } from "./dom.js";

// Vite resolves every image to its hashed URL at build time.
const files = import.meta.glob("../../assets/images/*.{jpg,webp}", { eager: true, query: "?url", import: "default" });

const url = (name, width, ext) => files[`../../assets/images/${name}-${width}.${ext}`];
const srcset = (name, widths, ext) => widths.map((w) => `${url(name, w, ext)} ${w}w`).join(", ");

/** Only 6 cover images exist, so courses reuse them in a loop. */
export const coverName = (courseId) => `cover-${((courseId - 1) % 6) + 1}`;

export function picture({ name, widths, sizes, width, height, alt, cls, lazy = true }) {
  const largest = widths[widths.length - 1];
  return h("picture", { class: cls },
    h("source", { type: "image/webp", srcset: srcset(name, widths, "webp"), sizes }),
    h("img", {
      class: `${cls}-img`, src: url(name, largest, "jpg"), srcset: srcset(name, widths, "jpg"),
      sizes, width, height, alt, loading: lazy ? "lazy" : null, decoding: "async"
    })
  );
}
