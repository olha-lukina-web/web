// Verifies that every relative link, image, srcset and script in dist/*.html points to an existing file.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, resolve } from "node:path";

const dist = resolve("dist");
const pages = readdirSync(dist).filter((f) => f.endsWith(".html"));
const problems = [];
let checked = 0;

function isLocal(url) {
  return url && !/^(https?:|mailto:|tel:|data:|#)/.test(url);
}

for (const page of pages) {
  const html = readFileSync(join(dist, page), "utf-8");
  const urls = [];
  for (const m of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) { urls.push(m[1]); }
  for (const m of html.matchAll(/\bsrcset="([^"]*)"/g)) {
    m[1].split(",").forEach((part) => urls.push(part.trim().split(/\s+/)[0]));
  }
  for (const raw of urls) {
    if (!isLocal(raw)) { continue; }
    const clean = raw.split("#")[0].split("?")[0];
    if (!clean) { continue; }
    checked += 1;
    const target = resolve(dirname(join(dist, page)), clean);
    if (!existsSync(target)) { problems.push(`${page}: broken link -> ${raw}`); }
  }
  // in-page anchors
  for (const m of html.matchAll(/href="#([^"]+)"/g)) {
    if (!html.includes(`id="${m[1]}"`)) { problems.push(`${page}: missing anchor #${m[1]}`); }
  }
}

console.log(`Checked ${checked} local references in ${pages.length} pages.`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("No broken links.");
