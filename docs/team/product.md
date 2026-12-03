---
type: tracker
description: What this project is, who it serves, and the constraints every decision derives from.
generated:
  by: 6yte96/deepseek-v4.1-flash
  at: 2026-12-03T00:00:00Z
---

# Product

Fill this once at the start of the project. Every plan, spec, and release
derives from it.

## What is it

The public website for **grapheway**, an open-source package that turns any
website into a live, typed knowledge graph and an MCP server for AI agents. It
is an editorial landing page plus docs, the Agent Readiness Index, the adoption
index, release notes and a blog. It exists to explain the product, prove it with
real numbers, get developers to install it, and give agents a static,
machine-readable surface to read.

The website repo is not the runtime, the CLI or the MCP server. Those live in
`6yte96/grapheway`.

## Users

- **Developers and AI engineers** evaluating agent access for a site. They
  arrive from GitHub, npm, search or AI answers, read on desktop and mobile, and
  decide in minutes whether to run `npm install grapheway`.
- **Coding agents** (Claude Code, Cursor, Codex and others) that read the static
  agent surface: `/.well-known/agent`, `agents.json`, `llms.txt`, `robots.txt`,
  `sitemap.xml`, JSON-LD.
- **Search and retrieval crawlers** (Googlebot, Bingbot, OAI-SearchBot,
  Claude-SearchBot, PerplexityBot) that index and cite the pages.
- **Adopters** who list a public agent surface in the adoption index.

Not for: end users of a grapheway-powered site (they never see this website),
and teams looking for a hosted scraping or crawling service.

## Stack

- Next.js 15 App Router, React 19, TypeScript. Static export only
  (`output: "export"`, `trailingSlash: true`, images unoptimized).
- Bun 1.x for install and build; Node 20+ for the Next.js toolchain.
- Vercel target: `bun run build` writes `out/`, `vercel.json` sets headers and
  the `/.well-known/agent` rewrite. The custom domain is not configured in this
  repo yet.
- Content: `project.config.ts` holds all landing and page copy; blog articles
  are Markdown in `content/articles/` indexed by `src/data/articles.json`;
  release, readiness and adopter data are JSON snapshots under `src/data/` and
  `public/`.
- Version: `src/data/release.json` is the single version source. It is synced
  from the core repo's release dispatch, not bumped by this repo.
- Build checks: `scripts/generate-version.mjs`, `scripts/generate-sitemap.mjs`,
  `scripts/check-release.mjs` (npm registry comparison, warn by default,
  `STRICT_RELEASE=1` fails), `scripts/finalize-export.mjs`.
- Test surface: `bun run type-check` and the build. No unit or e2e suite in this
  repo yet.

## Constraints

- **Static only.** No server runtime, no database, no accounts in this repo.
  Every page must build to HTML for the static export.
- **Production shape is the only shape.** No basePath, no subpath. Canonicals,
  OG URLs and JSON-LD always use `https://grapheway.6yte96.me/`. Preview builds
  (`VERCEL_ENV=preview`) emit `Disallow: /`, drop the sitemap and add
  `noindex, nofollow`.
- **Real data only.** `CONTENT_RULES.md` forbids dummy data, invented numbers,
  em dashes, dot separators in copy and decorative newspaper chrome. Every claim
  must be verifiable from the repo or a live run.
- **Interaction quality bar.** No horizontal overflow from 320px to 1920px,
  visible focus rings, reduced-motion support, safe-area insets, 44px touch
  targets, print stylesheet.
- **Current live state.** `grapheway.6yte96.me` is served by Vercel (verified
  2026-12-03 by resolving the Vercel anycast IPs and reading `server: Vercel`).
  The production project is `grapheway`, Git-connected to this repo. The live
  deployment is one commit behind `main` (`/.well-known/agent` is still served
  as `application/octet-stream`), because the latest production build failed in
  `next/font/google`. CLI-linked previews use a separate Vercel project,
  `grapheway-website`, and are correct. The README's GitHub Pages sentence is
  stale.
- **Licensing and links.** GPL-3.0 project. External links point at the real
  GitHub repo, npm package, changelog and white paper.

## Non-goals

- Shipping or documenting the grapheway runtime, CLI or MCP server code.
- Generating readiness audits or the adopter registry in this repo. It consumes
  static snapshots; the core repo owns the source of truth.
- User accounts, comments, analytics dashboards or any dynamic backend.
- Marketing claims, invented benchmarks, or metrics not measured from a real
  run.
- Rebuilding the Broadsheet template's visual system. Content changes go through
  `project.config.ts`; CSS changes match the existing tokens.

## Changelog

- 2026-11-30 — workspace initialized.
- 2026-12-03 — product facts filled from README, `project.config.ts`,
  `package.json`, `next.config.ts`, `vercel.json`, `CONTENT_RULES.md`, the local
  build, and live Vercel responses. Boot check found production serving a stale
  deployment with the agent card as `application/octet-stream`; the latest
  production build failed in `next/font/google`.
