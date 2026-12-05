# Design system selection

## Inputs (ask if missing)

Product category, target audience, accessibility/regulatory needs, platform, brand maturity, desired motion intensity.

## Scoring (1–5 per input, highest total wins; name a runner-up)

- Fit for category + audience
- Accessibility/regulatory coverage
- Platform match (Apple HIG / Material 3 win for native apps)
- Token quality (color/type/spacing/radius/elevation rules)
- Maintenance + license clarity

## Starting map (re-check catalog + links at build time)

- Dev tools / technical SaaS → Radix Themes, Tabler, GitLab Pajamas
- Enterprise / B2B → Cloudscape, Fluent 2, PatternFly, Atlassian
- Gov / public / health → GOV.UK, USWDS, NHS, Canada.ca, Singapore Government
- Finance / payments → Visa Product Design System (Wise/Revolut-inspired as style refs)
- Premium consumer mobile → Apple-inspired reference, Samsung One UI
- Playful / education → Duolingo-inspired, Canva-inspired, Skeleton
- Editorial / personal → Pico CSS, Skeleton
- AI / dev-focused → Linear-inspired, Claude-inspired, OpenAI-inspired

## Rules

- Apple platform apps: follow Apple HIG + Liquid Glass directly. Android/Material: Material 3 at m3.material.io. Platform docs win over catalog approximations.
- Inspired-by refs are style only: never present as official systems; never copy logos, trade dress, or brand assets. Project tokens override.
- Check license + maintenance before adoption; record system, version, official link, exact source in `brief.md`.
- Avoid repeating the same system twice in a row. Counts toward uniqueness check.
- Fallback: build `custom` from the project's site/repo/Figma via OpenDesign import.
