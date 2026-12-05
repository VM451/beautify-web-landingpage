# beautify-web-landingpage

Reusable agent skill that builds a fast, static marketing landing page for an app with Astro + Tailwind + isolated motion islands. Deploys to Cloudflare Pages (primary) or Vercel.

## Use

Load `SKILL.md` and follow it end to end: intake → `brief.md` + `DESIGN.md` → scaffold → sections → SEO/GEO → a11y → anti-slop Delivery Gate → performance → deploy → verification.

## Layout

- `SKILL.md` — the skill (source of truth).
- `assets/` — copy-paste starters: brief, DESIGN, `site.ts`, `robots.txt`, `llms.txt`, Astro components + layout.
- `references/` — detail guides (archetypes, design-system selection, SEO/GEO, deployment, verification).
- `scripts/` — `geo-audit.mjs`, `uniqueness-check.mjs`, `verify.mjs` (Node, no deps).

## Prior art / licenses

- GEO ideas informed by `geo-seo-claude` (MIT, github.com/zubair-trabzada/geo-seo-claude). If you reuse its code/templates, keep its MIT notice.
- Quality filter is `anti-slop` (MIT, github.com/miqdadbadjuber/anti-slop), reviewed against v3.2.31.

## Status

v1: information-only pages. No auth, no database, no data-storing forms, no i18n, no blog.
