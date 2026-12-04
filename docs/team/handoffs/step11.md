---
type: handoff
step: 11
agent: Frontend Designer
status: done
next: QA Engineer
created: 2026-12-04
description: |
  Implemented the 0.4.0 release page with proper header, data shape updates, detail page at /releases/0.4.0/, updated releases list, and sitemap entry.
generated:
  by: Frontend Designer/deepseek-v4.1-flash
  at: 2026-12-04T14:30:00Z
---

# Goal

Implement the 0.4.0 release note page on the website with proper header, data
shape, detail page, releases list update, and SEO metadata.

# Inputs

- `src/data/releases.ts` — Release type and v0.4.0 entry
- `src/app/releases/0.4.0/page.tsx` — new detail page (created)
- `src/app/releases/page.tsx` — releases list page (updated)
- `scripts/generate-sitemap.mjs` — sitemap generator (updated)
- `content/releases/0.4.0.md` — public release content (already created in step
  10\)
- `src/lib/seo.ts` — SEO helpers
- `src/app/subpage.css` — existing design tokens

# What I did

1. Added optional `status?: "unreleased" | "released"` and `target?: string` to
   the `Release` type in `src/data/releases.ts`. Updated the v0.4.0 entry:
   `status: "unreleased"`, `target: "2026-12-05"`, `href: "/releases/0.4.0/"`.
   Kept the approved summary and points. Other entries unchanged.
2. Created `src/app/releases/0.4.0/page.tsx` — a fixed route detail page that
   reads `content/releases/0.4.0.md` with `marked`, enhances `<pre>`/`<table>`
   for keyboard access, and renders the exact header structure: kicker
   `Release notes`, `<h1>0.4.0: open the graph, budget the host</h1>`, status
   line `Version 0.4.0. Target 2026-12-05, set at the cut. Unreleased.`, tag
   `PLATFORM`, opening paragraph as lede, and "All releases" link back to
   `/releases/`. Uses existing `gw-sub__hero`, `gw-article__head`,
   `gw-article__body` styles.
3. Updated `src/app/releases/page.tsx` — for the v0.4.0 entry shows the status
   and target (a `gw-release__status` span with `Unreleased` and
   `Target 2026-12-05`) instead of the vague date. Made the "Full release notes"
   link use Next `Link` for internal `href` values and `<a target="_blank">` for
   external GitHub links.
4. Edited `scripts/generate-sitemap.mjs` to add
   `{ path: "releases/0.4.0", changefreq: "monthly", priority: "0.6" }` to the
   pages list.

# Decisions

- **Data shape:** Added `status` and `target` as optional fields to avoid
  breaking existing entries; only v0.4.0 gets these values.
- **Detail page route:** Single fixed route at `/releases/0.4.0/` (not a dynamic
  `[version]` route), following the blog's Markdown pattern with `marked` and
  keyboard accessibility enhancements.
- **Header copy:** Exact copy as specified — no invented claims, no em dashes,
  no dot separators. Uses existing `gw-article__head` tokens.
- **List link behavior:** Next `Link` for internal paths (starting with `/`),
  `<a target="_blank">` for external GitHub URLs. Keeps the existing visual
  pattern.
- **SEO:** Indexable page with canonical URL, title, description, OG, and
  Twitter metadata. No `noindex` because the content honestly marks itself
  unreleased.

# Evidence

- `bun run type-check` exits 0.
- `bun run build` (production, no preview env) exits 0.
- `out/releases/0.4.0/index.html` exists and contains:
  `0.4.0: open the graph, budget the host`, `Unreleased`, `Target 2026-12-05`,
  `Added`, `Changed`, `Fixed`, `Security`, `Known issues`, `Upgrade`, and both
  new GitHub links.
- It does **not** contain `Release record`, `QA verdict`, `Website entry`, or
  `releases/tag/v0.4.0`.
- `out/releases/index.html` contains `Unreleased` and `/releases/0.4.0/`.
- `out/sitemap.xml` contains `https://grapheway.6yte96.me/releases/0.4.0/` and
  41 URLs (was 40).
- Existing `/`, `/docs/`, `/setup/`, `/readiness/`, `/adopters/`, `/blog/`,
  `/releases/` still build; unknown route remains 404 in the export.

# Files changed

- `src/data/releases.ts` — added `status` and `target` fields; updated v0.4.0
  entry
- `src/app/releases/0.4.0/page.tsx` — new detail page for 0.4.0
- `src/app/releases/page.tsx` — updated list entry status/target and link
  behavior
- `scripts/generate-sitemap.mjs` — added sitemap entry for releases/0.4.0

# Open questions

- None.

# Risks

- Low risk: all changes are additive and use existing patterns. The static
  export builds successfully with no broken links.

# Next agent

**QA Engineer** — run the release gate adversarial QA checklist and confirm SHIP
/ NO-SHIP verdict.
