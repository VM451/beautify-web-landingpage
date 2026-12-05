#!/usr/bin/env node
// Uniqueness check: compares brief.md against history.json.
// FAIL when >=3 of {archetype, palette, typeface, hero, order, system} match a recent project.
import { readFileSync, existsSync } from "node:fs";

const args = process.argv.slice(2);
const briefPath = val("--brief") ?? "./brief.md";
const historyPath = val("--history") ?? "./history.json";
function val(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}
function field(re, src) {
  const m = re.exec(src);
  return (m?.[1] ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

if (!existsSync(briefPath)) {
  console.error(`Missing ${briefPath}.`);
  process.exit(2);
}
const brief = readFileSync(briefPath, "utf8");
const current = {
  archetype: field(/archetype[^:\n]*:\s*([^\n]+)/i, brief),
  palette: field(/palette[^:\n]*:\s*([^\n]+)/i, brief),
  typeface: field(/typeface[^:\n]*:\s*([^\n]+)/i, brief),
  hero: field(/hero structure[^:\n]*:\s*([^\n]+)/i, brief),
  order: field(/section order[^:\n]*:\s*([^\n]+)/i, brief),
  system: field(/primary system[^:\n]*:\s*([^\n]+)/i, brief),
};

if (!existsSync(historyPath)) {
  console.log("PASS: no history.json yet — recording current direction is enough.");
  console.log(JSON.stringify(current, null, 2));
  process.exit(0);
}
const history = JSON.parse(readFileSync(historyPath, "utf8"));
const keys = Object.keys(current);
let worst = { name: "", matches: [] };
for (const h of history.slice(-5)) {
  const past = typeof h === "string" ? { archetype: h } : h;
  const matches = keys.filter(
    (k) => current[k] && past[k] && current[k] === String(past[k]).toLowerCase().replace(/\s+/g, " ")
  );
  if (matches.length > worst.matches.length) worst = { name: past.name ?? past.archetype ?? "entry", matches };
}

console.log(`Current: ${JSON.stringify(current)}`);
if (worst.matches.length >= 3) {
  console.error(`FAIL: ${worst.matches.length}/6 match "${worst.name}" (${worst.matches.join(", ")}). Re-select direction and rebuild affected sections.`);
  process.exit(1);
}
console.log(`PASS: closest recent project "${worst.name}" matches ${worst.matches.length}/6 (${worst.matches.join(", ") || "none"}).`);
