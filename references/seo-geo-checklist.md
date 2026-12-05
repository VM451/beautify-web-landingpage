# SEO + GEO checklist

## SEO (every page)

- [ ] Unique `<title>` + meta description
- [ ] Canonical URL, Open Graph + Twitter cards, `robots.txt`, sitemap
- [ ] `SoftwareApplication` JSON-LD — include `operatingSystem`, `applicationCategory`, `offers.price`, `aggregateRating` only when real and current
- [ ] `Organization` JSON-LD with `sameAs` (App Store developer page, socials, Wikipedia/Wikidata if they exist)
- [ ] One H1, logical heading outline, descriptive alt text, descriptive anchors
- [ ] Full content in first HTML response (no JS required for crawlers)

## GEO (AI citability)

- [ ] Hero, each feature, each FAQ answer: self-contained ~130–170 words, answer-first, concrete facts (platforms, requirements, price if public)
- [ ] Per-engine fit: direct answers + comparison tables (Perplexity / AI Overviews); definitions + steps (ChatGPT / Claude); visible `Last updated: YYYY-MM-DD` + fresh dated content (all)
- [ ] `robots.txt` reviewed for GPTBot, ClaudeBot, PerplexityBot, Google-Extended — owner allow/block recorded in brief (default allow for public pages)
- [ ] `llms.txt` at root: name, one-paragraph description, key pages, App Store link
- [ ] Brand consistency: same app name + developer + one-liner across App Store, socials, review sites, community mentions
- [ ] Audit: `node scripts/geo-audit.mjs --dir ./dist --url <canonical>` — weights 25% citability / 20% brand / 20% content-E-E-A-T / 15% technical / 10% schema / 10% platform. Fix high-priority items first.
