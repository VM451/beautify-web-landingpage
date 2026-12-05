<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="beautify-web-landingpage: an agent skill that turns a short app brief into a fast static landing page">
</p>

# beautify-web-landingpage

An agent skill that turns a short app brief into a fast, static marketing landing page — styled per project, checked for quality, and ready to deploy.

## What it is

A reusable, opinionated workflow for information-only landing pages: app value, features, motion previews, and an App Store or waitlist call to action. Stack is Astro 5 + Tailwind CSS with animation isolated in lazy-loaded islands, so pages ship near-zero JavaScript. No backend, no accounts, no database.

Built for app owners with limited frontend experience and for coding agents executing on their behalf.

## Why it's different

- **Distinct design per project.** Every page starts from a project brief and `DESIGN.md`: one layout archetype, one palette, one typeface stack, one motion idea. A uniqueness check blocks near-duplicate output.
- **One design system, chosen deliberately.** A single system per project (OpenDesign catalog, Apple HIG, or Material 3) supplies tokens and rules — never a generic component look.
- **Quotable by AI assistants.** Key passages are answer-first and self-contained, `llms.txt` and crawler policy ship by default, and a GEO audit scores citability 0–100.
- **Gated quality.** The anti-slop rulebook filters hype, filler, and AI-shaped code; nothing ships until its Delivery Gate reports PASS.
- **Budgets enforced by scripts.** Lighthouse ≥ 95, < 30 KB initial JS, LCP < 2 s, CLS < 0.05 — verified by the repo's own audit scripts, not by hand-waving.

## How it works

```text
brief.md → DESIGN.md → Astro scaffold → sections → SEO/GEO → gates → dist/
```

1. **Intake** — app name, tagline, 3–5 features, visuals, CTA link. One question if the subject is missing entirely.
2. **Design before code** — archetype, tokens, motion idea, and design-system pick recorded in the brief.
3. **Build** — single route, section components, all copy in `src/data/site.ts`, motion in at most 2–3 islands with static fallbacks.
4. **Gates** — build check, link check, GEO audit, uniqueness check, Delivery Gate PASS.
5. **Deploy** — `dist/` to Cloudflare Pages (primary) or Vercel.

## How to use

Agents: load `SKILL.md` and follow it end to end.

```bash
# Scaffold (versions verified and pinned at build time)
npm create astro@latest <page-dir> -- --template minimal --typescript strict
cd <page-dir> && npx astro add tailwind && npm i motion

# Build
npm run build
```

```bash
# Verify the finished page
node scripts/verify.mjs --dir ./dist --url https://example.com
node scripts/geo-audit.mjs --dir ./dist --url https://example.com
node scripts/uniqueness-check.mjs --brief ./brief.md --history ./history.json
```

Deploy with `npm run build` (`dist/`): connect the repo to Cloudflare Pages (output `dist`) or import it into Vercel with the Astro preset, then add a custom domain.

## What's inside

```text
SKILL.md                # the skill (source of truth)
assets/
  brief-template.md     # intake + direction record
  DESIGN-template.md    # visual direction (required before code)
  site.ts.template      # single content model for all copy
  robots.txt.template   # AI-crawler allow/block per owner choice
  llms.txt.template     # AI-readable site summary
  components/           # Hero, Features, Showcase island, FAQ, CTA, layout
  readme/hero.svg       # this page's hero
references/             # archetypes, design-system selection, SEO/GEO, deploy, verify
scripts/
  geo-audit.mjs         # 0–100 GEO + SEO audit (Node, no deps)
  uniqueness-check.mjs  # blocks near-duplicate designs
  verify.mjs            # required files, links, images, headings
```

## Limits (v1)

Information-only pages: no accounts, no database, no data-storing forms (`mailto:` or third-party waitlist embed only, later), no i18n, no blog. Analytics is owner-opt-in, privacy-friendly first.

## Prior art / licenses

- GEO ideas informed by `geo-seo-claude` (MIT, github.com/zubair-trabzada/geo-seo-claude). Reused code keeps its MIT notice.
- Quality filter is `anti-slop` (MIT, github.com/miqdadbadjuber/anti-slop), reviewed against v3.2.31.
