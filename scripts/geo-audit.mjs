#!/usr/bin/env node
// GEO audit: scores dist output 0-100.
// Weights: 25% citability, 20% brand, 20% content/E-E-A-T, 15% technical, 10% schema, 10% platform.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const dir = arg("--dir") ?? "./dist";
const url = arg("--url") ?? "";
function arg(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

const findings = [];
function check(id, pass, weight, fix) {
  findings.push({ id, pass, weight, fix: pass ? undefined : fix });
}

const htmlPath = join(dir, "index.html");
if (!existsSync(htmlPath)) {
  console.error(`Missing ${htmlPath}. Run npm run build first.`);
  process.exit(2);
}
const html = readFileSync(htmlPath, "utf8");
const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const words = text ? text.split(" ").length : 0;

const title = /<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? "";
const desc = /<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i.exec(html)?.[1]
  ?? /<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i.exec(html)?.[1] ?? "";
const h1Count = (html.match(/<h1[\s>]/gi) ?? []).length;
const hasFaq = /<details[\s>]/i.test(html) || /faq/i.test(html);
const longBlocks = (html.match(/<(p|li|dd)[^>]*>([\s\S]{400,}?)<\/(p|li|dd)>/gi) ?? []).length;
const hasUpdated = /last updated/i.test(html) || /20\d\d-\d\d-\d\d/.test(html);
const hasTable = /<table[\s>]/i.test(html);
const hasSteps = /<(ol|ul)[\s>]/i.test(html);

const og = /og:title/i.test(html) && /og:description/i.test(html);
const canonical = /rel=["']canonical["']/i.test(html);
const robots = existsSync(join(dir, "robots.txt")) ? readFileSync(join(dir, "robots.txt"), "utf8") : "";
const llms = existsSync(join(dir, "llms.txt"));
const sitemap = existsSync(join(dir, "sitemap.xml")) || existsSync(join(dir, "sitemap-index.xml"));
const aiBots = ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"];
const botsCovered = aiBots.filter((b) => robots.includes(b)).length;

const ldBlocks = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
let hasSoftware = false, hasOrg = false, sameAsCount = 0, softwareFields = 0;
for (const m of ldBlocks) {
  try {
    const o = JSON.parse(m[1]);
    const types = Array.isArray(o) ? o.map((x) => x["@type"]) : [o["@type"]];
    if (types.includes("SoftwareApplication")) {
      hasSoftware = true;
      for (const f of ["operatingSystem", "applicationCategory", "offers", "aggregateRating"]) if (JSON.stringify(o).includes(f)) softwareFields++;
    }
    if (types.includes("Organization")) {
      hasOrg = true;
      const org = Array.isArray(o) ? o.find((x) => x["@type"] === "Organization") : o;
      if (Array.isArray(org?.sameAs)) sameAsCount = org.sameAs.length;
    }
  } catch { /* invalid JSON-LD counts as fail below */ }
}

const imgs = [...html.matchAll(/<img[^>]*>/gi)].map((m) => m[0]);
const imgsWithAlt = imgs.filter((t) => /alt=["'][^"']+["']/i.test(t)).length;
const imgsWithDims = imgs.filter((t) => /width=/i.test(t) && /height=/i.test(t)).length;
const anchors = [...html.matchAll(/<a[^>]*>([^<]*)<\/a>/gi)].map((m) => m[1].trim().toLowerCase());
const vagueAnchors = anchors.filter((t) => ["click here", "read more", "learn more", "here"].includes(t)).length;
const banned = ["lorem", "todo", "tbd", "revolutionary", "game-changer", "unlock the power", "delve"]
  .filter((w) => text.toLowerCase().includes(w));

// 25% citability
check("title-unique", title.length >= 20 && title.length <= 70, 7, "Set a unique <title> of 20-70 chars with app name + value.");
check("meta-description", desc.length >= 120 && desc.length <= 170, 6, "Write a 120-170 char meta description with concrete facts.");
check("single-h1", h1Count === 1, 4, `Use exactly one H1 (found ${h1Count}).`);
check("answer-blocks", longBlocks >= 3 && words >= 400, 5, "Add 3+ self-contained 130-170 word answer-first blocks (hero, features, FAQ).");
check("faq-present", hasFaq, 3, "Add an FAQ with app-specific questions and direct answers.");

// 20% brand
check("org-sameas", hasOrg && sameAsCount >= 2, 10, "Add Organization JSON-LD with 2+ sameAs links (App Store developer page, socials).");
check("brand-consistent", title.length > 0 && new RegExp(title.split("—")[0].trim().slice(0, 12), "i").test(text), 6, "Keep app + developer name consistent across title, H1, and body.");
check("social-proof-real", !banned.length, 4, banned.length ? `Remove filler/banned phrases: ${banned.join(", ")}.` : "");

// 20% content / E-E-A-T
check("alt-coverage", imgs.length === 0 || imgsWithAlt === imgs.length, 8, `Give every image descriptive alt text (${imgsWithAlt}/${imgs.length} have it).`);
check("anchors", vagueAnchors === 0, 4, "Replace vague anchors (click here / learn more) with descriptive text.");
check("freshness", hasUpdated, 4, "Add a visible Last updated date line.");
check("no-placeholders", !/placeholder/i.test(text), 4, "Remove placeholder copy; all text must be app-specific.");

// 15% technical
check("canonical", canonical, 4, "Add a canonical link matching the deployed URL.");
check("robots-sitemap", robots.length > 0 && sitemap, 5, "Ship robots.txt + sitemap in dist.");
check("ai-crawlers", botsCovered >= 4, 3, "Review robots.txt for GPTBot, ClaudeBot, PerplexityBot, Google-Extended (default allow).");
check("llms-txt", llms, 3, "Generate llms.txt at the site root (name, description, pages, App Store link).");

// 10% structured data
check("software-schema", hasSoftware, 6, "Add SoftwareApplication JSON-LD; include OS/price/rating only when real.");
check("schema-valid", ldBlocks.length > 0 && (hasSoftware || hasOrg), 4, "Fix invalid JSON-LD blocks.");

// 10% platform
check("comparison-table", hasTable, 4, "Add one comparison-friendly table for Perplexity / AI Overviews.");
check("steps-or-defs", hasSteps, 3, "Add definitions or step-by-step explanations for ChatGPT / Claude.");
check("og-tags", og, 3, "Add Open Graph + Twitter card tags.");

let score = 0, max = 0;
for (const f of findings) { max += f.weight; if (f.pass) score += f.weight; }
score = Math.round((score / max) * 100);
const failed = findings.filter((f) => !f.pass);
const high = failed.slice(0, 5);

console.log(`GEO audit: ${score}/100 (${url || dir})`);
console.log(`Words: ${words}, H1s: ${h1Count}, images: ${imgs.length} (alt ${imgsWithAlt}, dims ${imgsWithDims}), AI bots covered: ${botsCovered}/4, sameAs: ${sameAsCount}`);
for (const f of findings) console.log(`${f.pass ? "PASS" : "FAIL"} [${f.weight}] ${f.id}${f.pass ? "" : " — " + f.fix}`);
if (high.length) {
  console.log("\nPrioritized fixes:");
  high.forEach((f, i) => console.log(`${i + 1}. ${f.fix}`));
}
process.exit(score >= 80 ? 0 : 1);
