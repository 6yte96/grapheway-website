# Grapheway Website

The public website for [grapheway](https://grapheway.6yte96.me/): an editorial
landing page, docs, the Agent Readiness Index, the adoption index, releases and
the blog. Built on the [Broadsheet editorial template](https://github.com/6yte96/minimalism)
(Next.js 15 App Router, static export, Paper & Ink design system).

This repository contains the website only. It is not the grapheway runtime, the
CLI or the MCP server. Those live in [6yte96/grapheway](https://github.com/6yte96/grapheway).

- Production domain: `https://grapheway.6yte96.me/`
- Preview: a Vercel preview deployment URL (no custom domain)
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

### Static export

Vercel serves the site from the domain root, previews included. There is no
basePath and no subpath. The production shape is the only shape:

```sh
bun run build        # static export to out/
```

Absolute references (`favicon`, `llms.txt`, `agents.json`, `adopters.json`) are
root-relative. Canonical and Open Graph URLs use the production domain.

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

- `.well-known/agent` (served as JSON; Vercel maps it to `.well-known/agent.json`)
- `agents.json`
- `llms.txt`
- `robots.txt`
- `sitemap.xml` (generated, always the production origin)
- `version.json`

Canonical URLs, Open Graph tags and JSON-LD come from
`PROJECT_CONFIG.meta.url`, which is `https://grapheway.6yte96.me/`. A Vercel
preview build (`VERCEL_ENV=preview`) emits `robots.txt` with `Disallow: /`,
drops `sitemap.xml`, adds `noindex, nofollow`, and still points its canonical
and JSON-LD at the production domain.

## Deploy

The site deploys on Vercel from this repo. [`vercel.json`](./vercel.json) sets
`bun run build`, `out/`, trailing slashes and the static headers (JSON for
`/.well-known/agent`, immutable caching for `/_next/static/**`).

```sh
npx vercel deploy            # preview URL, no production domain
npx vercel deploy --prod     # production, only after founder approval
```

`vercel.json` deliberately sets no custom domain and no production redirects.
The custom domain and the old-URL redirect are cutover steps after the preview
is approved; the live site stays on the monorepo until then.

The website repo is released by merging to `main` and deploying. It has no npm
version bump. `release.json` moves only through the release-sync dispatch from
the core repo (or its manual `workflow_dispatch` fallback).
