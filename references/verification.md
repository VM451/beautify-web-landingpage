# Verification

Run before reporting completion, in this order:

1. **Build:** `npm run build` passes; `dist/` contains `index.html`, `robots.txt`, `llms.txt`, sitemap.
2. **Console + links:** `node scripts/verify.mjs --dir ./dist --url <canonical>` — no console-blocking markup errors, all internal links resolve, images have dimensions + alt.
3. **Widths:** mobile ~390px + desktop ~1280px — no horizontal overflow, tap targets ≥ 44px, grid reflows (see antislop-layoutmobile).
4. **GEO audit:** `node scripts/geo-audit.mjs --dir ./dist --url <canonical>` — fix high-priority items, re-run.
5. **Uniqueness:** `node scripts/uniqueness-check.mjs --brief ./brief.md --history ./history.json` — if ≥3 of {archetype, palette, typeface, hero, section order, design system} match a recent project, re-select direction and rebuild affected sections.
6. **Delivery Gate:** antislop PASS. No invented stats, no placeholder copy, no decorative filler, no AI-shaped comments. Any rule-vs-DESIGN conflict recorded in brief for the owner.

Acceptance: two apps → two unconfusable pages (layout, palette, type, motion differ; copy references only its own app).
