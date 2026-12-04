# Grapheway Website

The public website for [grapheway](https://grapheway.6yte96.me/): a
developer-focused landing page, docs, the Agent Readiness Index, the adoption
index, releases and the blog. Built with Next.js 15 App Router, React 19,
TypeScript and a static export.

The whole site uses the same console-grade dark theme. The landing surface
lives in [`src/components/dev/`](./src/components/dev); the shared header,
footer and page shell are in [`src/components/site/`](./src/components/site)
and are built with Tailwind CSS. [`src/app/theme-unified.css`](./src/app/theme-unified.css)
carries the shared tokens and content-page overrides.

This repository contains the website only. It is not the grapheway runtime, the
CLI or the MCP server. Those live in [6yte96/grapheway](https://github.com/6yte96/grapheway).

- Production domain: `https://grapheway.6yte96.me/`
- Preview: a Vercel preview deployment URL (no custom domain)
- Current release content: v0.4.0 Beta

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
| [`src/components/dev/`](./src/components/dev) | Landing page copy, demo graph, protocol tabs and interactive console |
| [`src/app/landing-dev.css`](./src/app/landing-dev.css) | Landing page layout and all six interactive states |
| [`src/app/theme-unified.css`](./src/app/theme-unified.css) | Shared dark tokens and typography for docs, blog, indexes, releases and setup |
| [`src/app/tailwind.css`](./src/app/tailwind.css) | Tailwind base and shared site-chrome rules |
| [`tailwind.config.ts`](./tailwind.config.ts) | Tailwind theme tokens for the site chrome |
| [`src/components/site/`](./src/components/site) | Tailwind header, footer and page shell used by every route |
| [`project.config.ts`](./project.config.ts) | Site metadata, shared config and subpage copy (version imported from `release.json`) |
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

Production is one Vercel project: **`grapheway`**. It is Git-connected to
`6yte96/grapheway-website`, builds `main`, and owns
`https://grapheway.6yte96.me/`. [`vercel.json`](./vercel.json) sets
`bun run build`, `out/`, trailing slashes and the static headers (JSON for
`/.well-known/agent`, immutable caching for `/_next/static/**`).

The `grapheway-website` Vercel project is a leftover from the cutover. It has no
custom domain and no production alias; it is not a deploy target. The `.vercel`
link in this repo points at `grapheway`.

### Deploy production

The normal path is Git. Merge to `main`; Vercel builds production from that
commit.

```sh
git push origin main
npx vercel ls grapheway      # wait for a Ready Production deployment
```

To rebuild an existing commit without pushing a new one (the recovery path when
a build failed for an environmental reason), redeploy the failed deployment in
the production environment. This keeps the deployment attributed to the same
commit:

```sh
npx vercel redeploy <failed-production-deployment-url> --environment production
```

### Deploy a preview

```sh
npx vercel deploy            # preview URL, protected by Deployment Protection
```

A CLI deploy uploads the working directory, not a commit. Run it from a clean
tree at the commit you intend to ship, or the deployment will not correspond to
`main` and its git attribution is lost.

### Verify after deploy

```sh
curl -sI https://grapheway.6yte96.me/.well-known/agent       # 200 application/json
curl -sI https://grapheway.6yte96.me/.well-known/agent.json  # 200 application/json
```

Both must return `content-type: application/json; charset=utf-8` and the same
body. A failed build never moves the alias, so a failed `vercel ls` entry is not
an outage; a wrong `content-type` on a `Ready` deployment is.

### Rollback

Promote the previous `Ready` production deployment. The alias moves in seconds
with no rebuild.

```sh
npx vercel ls grapheway                    # pick the previous Ready Production deployment
npx vercel promote <that-deployment-url>
```

Then re-run the two checks above. The current known-good and rollback target are
recorded in [`docs/team/operations/deployments/production.md`](./docs/team/operations/deployments/production.md).

### Fonts

`src/lib/landing-fonts.ts` self-hosts the three families (Instrument Sans,
Instrument Serif, JetBrains Mono) with `next/font/local`, latin woff2 only.
`src/lib/fonts/` holds four byte-identical woff2 files and their OFL 1.1
licenses. The build makes no Google Fonts request.

Google Fonts had intermittently answered the old `next/font/google` loader with
a legacy `https://fonts.gstatic.com/l/font?kit=...` URL, which the Next 15.5
loader cannot parse; the build then failed with
`TypeError: Cannot read properties of null (reading '1')` in `next/font`. The
self-host removes that dependency, so a build no longer draws from a third-party
network.

Changing a family, weight or style now means adding a woff2 file and a new
byte-for-byte comparison against the old build. Do not reintroduce
`next/font/google`.

The website repo is released by merging to `main` and deploying. It has no npm
version bump. `release.json` moves only through the release-sync dispatch from
the core repo (or its manual `workflow_dispatch` fallback).
