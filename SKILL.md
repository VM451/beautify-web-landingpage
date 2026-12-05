---
name: beautify-web-landingpage
description: Build, style, and deploy a fast static marketing landing page for an app with Astro, Tailwind CSS, and isolated motion islands. Use when asked to create a landing page, marketing page, waitlist page, or App Store promo page for an app. Produces a deployable static site for Cloudflare Pages or Vercel with SEO, GEO, accessibility, and performance gates.
---

# beautify-web-landingpage

Opinionated skill for a fast, SEO-friendly, information-only landing page.
Stack: Astro 5.x (verify latest at build time) + Tailwind CSS + Motion (or GSAP) in islands only + plain CSS fallback. No backend, no auth, no database.

Out of scope in v1 (say no and point onward): user accounts/login, database/server logic, data-storing forms (mailto or third-party waitlist embed only, later), multi-language i18n, blog/docs system.

## 1. Intake (do this first)

Accept or ask for:

- `appName`, one-line `tagline`
- 3–5 `features` (one sentence each to start)
- `visuals`: screenshots, short video loops, or app icon
- `brand`: colors, typeface (if any)
- `ctaUrl`: App Store URL or waitlist destination + `ctaLabel`
- `legalUrls`: privacy policy, support page
- `canonicalUrl`: final public URL (for canonical tag, sitemap, robots)

If the subject is missing entirely (no app name + no tagline + no features), ask exactly one short question before building, e.g. "What app is this page for — name, one-line tagline, and 3 features?" Do not fire a long questionnaire. Fill gaps with clearly-marked placeholders in the brief, then confirm once.

Write everything into `brief.md` using `assets/brief-template.md`. All copy lives in `src/data/site.ts` (see `assets/site.ts.template`) so the owner can edit text without touching layouts.

If the owner has no brand material: ask for 2–3 reference sites/apps they like + one question about mood (calm / playful / premium / technical). Do not invent a generic palette.

## 2. Design-before-code (required, no generic output)

Before writing any component code:

1. Create `brief.md` (from template) and `DESIGN.md` (from `assets/DESIGN-template.md`).
2. Pick ONE layout archetype and record it in the brief:
   - product-first with large device mockup
   - text-led editorial
   - bold oversized type
   - minimal dark
   - illustrated / playful
   Each archetype must change hero structure, section order, grid, and spacing — not just colors.
3. Pick typography + color per project. Never reuse the same font stack across projects. Never ship default gradients, unmodified component-library styles, or a stock 3-column grid with no variation.
4. Define 1 small project-specific motion idea drawn from the app's actual behavior (e.g. reveal mirrors a core interaction). No shared global animation preset.
5. Record: archetype, palette, typeface, hero structure, section order, design system (section 4), motion idea, and which directions were used in recent projects.

Copy must use the app's real terminology. Placeholder text is never allowed in a finished build. FAQ answers must be app-specific.

## 3. Project scaffold

Verify latest stable versions at build time, then pin in `package.json`.

```bash
npm create astro@latest <page-dir> -- --template minimal --typescript strict
cd <page-dir>
npx astro add tailwind
npm i motion
```

Required structure (single page at root route):

```
src/
  data/site.ts            # all copy + settings (content model)
  components/
    Hero.astro
    Features.astro
    ShowcaseIsland.astro  # motion island wrapper
    showcase-anim.ts      # island script, lazy-loaded
    SocialProof.astro     # optional
    Faq.astro             # optional
    FinalCta.astro
    Footer.astro
  layouts/Base.astro
  pages/index.astro
public/
  robots.txt
  llms.txt
  sitemap.xml (generated)
```

Scaffold templates live in `assets/components/`. Adapt structure and order to the chosen archetype — do not force every page into the same order.

Content model (`src/data/site.ts`): `appName, tagline, features[] {title, body}, cta {label, url}, legal {privacy, support}, seo {title, description, canonical, ogImage}, brand {colors, fonts}`.

## 4. Design system selection (one primary system per project)

Pick ONE primary system from the OpenDesign catalog, or Apple HIG / Material 3 where platform-native. Use it for tokens and rules (color/type tokens, spacing, radius, elevation), not as a full component install — unless the page needs interactive UI (pricing toggle, demo widget).

Starting mapping (re-check catalog + official links at build time, catalog changes):

- Developer tools / technical SaaS: Radix Themes, Tabler, GitLab Pajamas
- Enterprise / B2B: Cloudscape, Fluent 2, PatternFly, Atlassian
- Government / public / health: GOV.UK, USWDS, NHS, Canada.ca, Singapore Government
- Finance / payments: Visa Product Design System (Wise/Revolut-inspired as style refs only)
- Premium consumer mobile: Apple-inspired reference, Samsung One UI
- Playful consumer / education: Duolingo-inspired, Canva-inspired, Skeleton
- Editorial / content / personal: Pico CSS, Skeleton
- AI / developer-focused: Linear-inspired, Claude-inspired, OpenAI-inspired

Rules:

- Inputs: product category, audience, accessibility/regulatory needs, platform, brand maturity, motion intensity. If any is missing, ask before choosing.
- Score candidates, pick highest fit, name one runner-up.
- Apple platform apps: follow Apple HIG + Liquid Glass docs directly. Android/Material: follow Material 3 at m3.material.io. Platform guidance wins over catalog approximations.
- Brand-inspired refs (Apple, Linear, Stripe, Duolingo) are style references only. Never present as official systems; never copy logos, trade dress, or brand assets. Project brand tokens always override.
- Check license + maintenance status before adoption. Record system, version, official link, and exact source in `brief.md`.
- Avoid the same primary system two projects in a row unless the profile clearly calls for it. The chosen system counts toward the uniqueness check.
- Fallback: no good fit → build custom system from the project's site/repo/Figma via OpenDesign import path, record as `custom`.

Detail + scoring rubric: see `references/design-system-selection.md`.

## 5. Sections

- **Hero:** H1 headline, subheadline, primary CTA (`ctaUrl`), one visual. LCP element gets explicit dimensions + `fetchpriority="high"`.
- **Features:** grid of 3–5 cards, real terminology, each body 130–170 words only where GEO citability matters (see section 7); otherwise 1–2 tight sentences. Vary the grid per archetype.
- **Motion showcase:** one Astro island (`client:visible`), animated product preview, static `<noscript>`/poster fallback. Must respect `prefers-reduced-motion` (show static frame).
- **Social proof / FAQ:** optional, include only with real quotes / real questions. No invented statistics, no fake testimonials.
- **Final CTA:** repeats primary CTA.
- **Footer:** privacy + support links, developer name, last-updated date.

## 6. Motion rules (hard limits)

- Motion in at most 2–3 sections per page.
- Every animated island has a static fallback.
- All motion respects `prefers-reduced-motion`.
- Animate `transform` and `opacity` only.
- Lazy-load island scripts (`client:visible`), keep initial client JS under 30 KB gzipped on pages without heavy islands.
- Pause controls on any looping animation.

```astro
<!-- ShowcaseIsland.astro pattern -->
<div class="showcase" data-showcase>
  <img src="/preview-poster.webp" alt="…" width="1200" height="800" />
  <div class="showcase-anim" hidden></div>
</div>
<script>
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    import('./showcase-anim.ts').then(m => m.init('[data-showcase]'));
  }
</script>
```

## 7. SEO + GEO (both required)

SEO basics (`references/seo-geo-checklist.md`):

- Unique `<title>` + meta description, canonical, Open Graph + Twitter cards, `robots.txt`, generated sitemap.
- `SoftwareApplication` JSON-LD (include `operatingSystem`, `applicationCategory`, `offers.price`, `aggregateRating` only when real and current) + `Organization` JSON-LD with `sameAs` (App Store developer page, socials, Wikipedia/Wikidata if they exist).
- One H1, logical outline, descriptive alt text, descriptive anchors. Page renders full content without JS (crawlers get everything on first response).

GEO rules (AI assistants must be able to quote + recommend the page):

- Key passages (hero intro, each feature, each FAQ answer): self-contained blocks of ~130–170 words, answer-first (clear answer, not teaser), concrete verifiable facts (platform requirements, price if public, what the app does in plain terms).
- Per-engine tailoring: direct answers + comparison-friendly tables for Perplexity / Google AI Overviews; clear definitions + steps for ChatGPT / Claude; visible `Last updated: YYYY-MM-DD` line + fresh dated content for all.
- `robots.txt`: decide per AI crawler (`GPTBot, ClaudeBot, PerplexityBot, Google-Extended`, others). Default for public marketing pages is allow. Record the owner's allow/block choice in `brief.md`. Template in `assets/robots.txt.template`.
- `llms.txt` at site root: app name, one-paragraph description, key pages, App Store link. Template in `assets/llms.txt.template`.
- Brand consistency checklist (in brief): same app name + developer name + one-line description across App Store listing, socials, review sites, community mentions.

GEO audit (run before delivery): `node scripts/geo-audit.mjs --dir ./dist --url https://example.com` scores 0–100 with weights 25% citability, 20% brand authority, 20% content/E-E-A-T, 15% technical, 10% structured data, 10% platform optimization. Fix high-priority items before reporting completion.

Prior art note: ideas informed by `geo-seo-claude` (MIT, github.com/zubair-trabzada/geo-seo-claude). If you reuse its code/templates, keep its MIT license notice and review each item.

## 8. Accessibility (WCAG 2.1 AA)

Contrast, keyboard reachability, visible focus states, alt text on all images, pause controls on loops. Apply `antislop-human` together with this section; stricter rule wins.

## 9. Anti-slop filter (required gate)

Source: `anti-slop` rulebook (MIT, github.com/miqdadbadjuber/anti-slop). It is a filter, not a style guide — direction comes from `DESIGN.md`.

- Install at setup: `npx skills add miqdadbadjuber/anti-slop` (or Claude Code plugin route). Record installed version in brief. Check updates at build start: `npx antislop-ai --update`. Reviewed against v3.2.31.
- Load as needed: core `antislop` (rules + Delivery Gate, always) + `antislop-ui` (layout/color/motion/perf) + `antislop-copywriting` (headlines/CTA/tone/stats) + `antislop-human` (a11y, with section 8) + `antislop-layoutmobile` (reflow/breakpoints/tap targets) + `antislop-code` (no AI-shaped comments in Astro/Tailwind output).
- Save mode once: `npx antislop-ai --mode during` (build-time filtering). `after` mode is for auditing an existing page: numbered findings → owner approves → fix → follow-up report.
- Completion rule: build is NOT done until Delivery Gate reports PASS. Fix each FAIL item, re-run. If an antislop rule conflicts with `DESIGN.md`/brand tokens, record in brief for the owner — never resolve silently.
- A UI build without `DESIGN.md` is a draft, never final.

## 10. Performance budget (must pass)

| Metric | Target |
|---|---|
| Client JS initial | < 30 KB gzipped (pages without motion islands) |
| LCP | < 2.0 s mid-range mobile |
| CLS | < 0.05 |
| Lighthouse desktop perf | ≥ 95 |
| Images | AVIF/WebP with explicit width/height |

## 11. Deployment

Build: `npm run build` (`astro build` → `dist/`). See `references/deployment.md`.

- Cloudflare Pages (primary): connect repo → build command `npm run build`, output `dist`. Add custom domain via Pages dashboard.
- Vercel (alternative): import repo with Astro preset. Add custom domain via Vercel dashboard.
- Link current platform docs rather than hardcoding limits.

## 12. Verification (before reporting completion)

1. `npm run build` passes.
2. No console errors; all links resolve (run `node scripts/verify.mjs --dir ./dist --url <canonical>`).
3. Check mobile (~390px) + desktop (~1280px) widths: no overflow, tap targets ≥ 44px, grid reflows.
4. GEO audit score + fixes.
5. Uniqueness check: `node scripts/uniqueness-check.mjs --brief ./brief.md --history ./history.json`. If ≥3 of {archetype, palette, typeface, hero structure, section order, design system} match a recent project too closely, re-select direction and rebuild affected sections.
6. Delivery Gate PASS.

Acceptance: two different apps → two pages a reviewer cannot confuse (different layout, palette, type, motion; copy references only its own app). No invented stats, no placeholder copy, no decorative filler, no AI-shaped comments.

## 13. Analytics (optional)

Only on owner request. Prefer privacy-friendly analytics. Document the choice in `brief.md`. Never add a data-storing form in v1 — `mailto:` or third-party waitlist embed only, as a later addition.
