# MediaPath EU Website

Astro 7 + Tailwind CSS v4 website for **MediaPath OÜ** (`mediapath.eu`), deployed on Cloudflare Workers (`mediapath-eu-site`) with automated GitHub Actions CI, PR previews, and deployment on push to `main`.

## Commands

```bash
bun install          # Install dependencies
bun run dev          # Local dev server (http://localhost:4321)
bun run lint         # oxlint across src/ and tests/
bun test             # Worker unit tests
bun run check        # Astro / TypeScript check
bun run build        # Build static output to dist/
bun run seo:check    # Static SEO checks against dist/
bun run ci:verify    # Full local gate (lint, test, check, build, seo, wrangler dry-run)
bun run preview      # Local Cloudflare Worker preview
bun run deploy       # Build and deploy Worker (wrangler.jsonc)
```

## Cloudflare Worker & Routing

- **`wrangler.jsonc`**: deploys to `mediapath-eu-site` on `mediapath.eu/*` and `www.mediapath.eu/*` (`workers_dev: false`, `preview_urls: true`).
- **`src/worker.ts`**: redirects `www.mediapath.eu` → `mediapath.eu`, redirects `/blog-2/` → `/services/`, adds security headers to all responses, and enforces `X-Robots-Tag: noindex, nofollow` plus `Disallow: /` on `/robots.txt` for `.workers.dev` preview hosts.

## GitHub Actions

- `.github/workflows/ci.yml`: runs lint, unit tests, type check, build, SEO check, and Wrangler dry-run on pull requests.
- `.github/workflows/pr-preview.yml`: uploads a Cloudflare Worker preview version (`--preview-alias pr-<number>`) and comments the preview URL on non-fork PRs.
- `.github/workflows/deploy.yml`: runs full checks and deploys `main` to `mediapath-eu-site` using `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
- `.github/workflows/indexnow.yml`: scheduled sitemap submission (when configured).

## Contact Form

`/contact/` posts to FormSubmit (`team.mediapath@gmail.com`) without exposing the raw email publicly on `/contact/`, in the header, or in the footer. The confirmation banner (`?sent=1`) is revealed client-side so it works on static prerendered pages. Note: FormSubmit may require clicking the one-time activation link sent to the inbox on the first live submission.
