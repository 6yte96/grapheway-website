# Grapheway Website

The public website for [grapheway](https://grapheway.6yte96.me/): an editorial
landing page, docs, the Agent Readiness Index, the adoption index, releases and
the blog. Built on the [Broadsheet editorial template](https://github.com/6yte96/minimalism)
(Next.js 15 App Router, static export, Paper & Ink design system).

This repository contains the website only. It is not the grapheway runtime, the
CLI or the MCP server. Those live in [6yte96/grapheway](https://github.com/6yte96/grapheway).

- Production domain: `https://grapheway.6yte96.me/`
- Preview (GitHub Pages project site): `https://6yte96.github.io/grapheway-website/`
- Current release content: v0.3.2 Beta

## Requirements

- [Bun](https://bun.sh) 1.x
- Node 20+ for the Next.js toolchain

## Commands

```sh
bun install
bun run dev          # http://localhost:3000
bun run type-check
bun run build        # static export to out/
```

`dev` and `build` both run `scripts/generate-version.mjs` and
`scripts/generate-sitemap.mjs` first.

### Base path

The site is a static export and the base path is env-driven:

```sh
# Preview on the GitHub Pages project site
NEXT_PUBLIC_BASE_PATH=/grapheway-website bun run build

# Production on the custom domain
NEXT_PUBLIC_BASE_PATH="" bun run build

# Local dev with no env serves from the root
bun run dev
```

Internal links use `next/link`, which applies the base path automatically.
Absolute references (favicon, `llms.txt`, `agents.json`, `adopters.json`) read
`NEXT_PUBLIC_BASE_PATH` directly.

## Content and data

| Source | What it drives |
|--------|----------------|
| [`project.config.ts`](./project.config.ts) | All landing and page copy (version imported from `release.json`) |
| [`content/articles/`](./content/articles) | Blog article Markdown, rendered at build time |
| [`src/data/articles.json`](./src/data/articles.json) | Blog slugs, titles, dates and source files |
| [`src/data/release.json`](./src/data/release.json) | The single version source for the site |
| [`src/data/releases.ts`](./src/data/releases.ts) | Release page entries |
| [`src/data/agent-readiness.json`](./src/data/agent-readiness.json) | Agent Readiness Index reports |
| [`public/adopters.json`](./public/adopters.json) | Adoption index snapshot, fetched by the client |

The readiness and adopters data is a static snapshot in this repo for now. It is
not regenerated here; the runtime repo still owns the audits and the registry.

### Version source

`src/data/release.json` is the only version source. `scripts/generate-version.mjs`
derives `public/version.json`, the version in `public/.well-known/agent` and the
version in `public/agents.json` from it; `project.config.ts` imports it. There is
no parent `package.json` read and no npm fetch in the build.

`scripts/check-release.mjs` compares `release.json` with
`https://registry.npmjs.org/grapheway/latest` as a build-time check only. A
mismatch warns and continues; `STRICT_RELEASE=1` fails the check (used by the
post-release verification job). An unreachable registry warns and continues.

Content rules are in [`CONTENT_RULES.md`](./CONTENT_RULES.md): no dummy data, no
invented numbers, human phrasing, no decorative chrome.

## Static agent surface

These files are shipped as-is from `public/` and must keep pointing at the
production domain:

- `.well-known/agent`
- `agents.json`
- `llms.txt`
- `robots.txt`
- `sitemap.xml` (generated, always the production origin)
- `version.json`
- `.nojekyll`

Canonical URLs, Open Graph tags and JSON-LD come from
`PROJECT_CONFIG.meta.url`, which is `https://grapheway.6yte96.me/`. The preview
build sets `NEXT_PUBLIC_PREVIEW=1`, emits `robots.txt` with `Disallow: /`, drops
`sitemap.xml`, and still points its canonical and JSON-LD at the production
domain.

## Deploy

`.github/workflows/pages.yml` builds on every push to `main` with
`NEXT_PUBLIC_BASE_PATH=/grapheway-website` and `NEXT_PUBLIC_PREVIEW=1`, asserts
the preview export (no `CNAME`, no sitemap, production canonical, no old
`/grapheway` prefix), uploads `out/` and deploys GitHub Pages.

One-time repository setting: **Settings -> Pages -> Source: GitHub Actions**.
The `github-pages` environment is owner-controlled.

The custom domain is not in this repo yet. `public/CNAME` is added only at the
cutover; until then the live domain stays on the monorepo site.

The website repo is released by merging to `main` and deploying Pages. It has no
npm version bump. `release.json` moves only through the release-sync dispatch
from the core repo (or its manual `workflow_dispatch` fallback).
