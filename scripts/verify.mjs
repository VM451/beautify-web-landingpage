#!/usr/bin/env node
// Build verification: required files, internal links, images, headings.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join, extname } from "node:path";

const args = process.argv.slice(2);
const dir = val("--dir") ?? "./dist";
function val(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

const errors = [];
const htmlPath = join(dir, "index.html");
if (!existsSync(htmlPath)) {
  console.error(`Missing ${htmlPath}. Run npm run build first.`);
  process.exit(2);
}
for (const f of ["robots.txt", "llms.txt"]) {
  if (!existsSync(join(dir, f))) errors.push(`Missing ${f} in dist.`);
}
if (!existsSync(join(dir, "sitemap.xml")) && !existsSync(join(dir, "sitemap-index.xml"))) {
  errors.push("Missing sitemap.xml (or sitemap-index.xml) in dist.");
}

const html = readFileSync(htmlPath, "utf8");
const files = new Set();
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else files.add("/" + p.slice(dir.length + 1).replace(/\\/g, "/"));
  }
})(dir);

const hrefs = [...html.matchAll(/(?:href|src)=["']([^"'#]+)["']/gi)].map((m) => m[1]);
for (const h of hrefs) {
  if (/^(https?:|mailto:|tel:|data:)/i.test(h)) continue;
  const path = h.startsWith("/") ? h : "/" + h;
  const clean = path.split("?")[0];
  if (clean === "/") continue;
  if (!files.has(clean) && !files.has(clean + ".html") && !files.has(clean + "/index.html")) {
    errors.push(`Broken internal link: ${h}`);
  }
}
for (const m of html.matchAll(/<img[^>]*>/gi)) {
  const t = m[0];
  if (!/alt=["'][^"']+["']/i.test(t)) errors.push(`Image missing alt: ${t.slice(0, 80)}…`);
  if (!/width=/i.test(t) || !/height=/i.test(t)) errors.push(`Image missing dimensions: ${t.slice(0, 80)}…`);
}
const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
if (h1 !== 1) errors.push(`Expected exactly one H1, found ${h1}.`);

if (errors.length) {
  console.error(`FAIL (${errors.length}):`);
  errors.forEach((e) => console.error(`- ${e}`));
  process.exit(1);
}
console.log(`PASS: index.html + required files OK, ${hrefs.length} links checked, single H1, images have alt + dimensions.`);
