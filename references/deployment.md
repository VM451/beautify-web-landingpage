# Deployment

Build: `npm run build` (`astro build` → `dist/`).

## Cloudflare Pages (primary)

1. Push the page repo to Git.
2. Dash → Pages → Connect to Git → select repo.
3. Build command: `npm run build`. Output directory: `dist`.
4. Deploy. Add custom domain via Pages → Custom domains.
5. Link current Cloudflare Pages docs in the handoff (limits change; never hardcode them).

## Vercel (alternative)

1. Import the repo in Vercel with the Astro preset.
2. Defaults handle build/output; confirm `npm run build` → `dist`.
3. Add custom domain via Vercel dashboard.
4. Link current Vercel Astro docs in the handoff.

## Notes

- Static output only — no server functions, no env secrets in v1.
- Custom domains: document DNS step per platform docs; verify canonical URL matches the deployed domain.
