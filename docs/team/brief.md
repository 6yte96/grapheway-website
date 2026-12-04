---
type: tracker
description: Add the 0.4.0 unreleased release note page to the website with proper header, route, and public content boundary.
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-04T10:00:00Z
---

# Brief

## Job

Add the 0.4.0 unreleased release note page to the website. Copy the public
content from the internal release doc into a static detail page at
`/releases/0.4.0/`, with a proper header (version, title, Unreleased · Target
2026-12-05), a route using the blog's Markdown pattern, and SEO metadata. The
page must not claim 0.4.0 is live; it must honestly serve the demo still serving
0.3.2 until the cut. Update `src/data/releases.ts` with the minimum fields the
page needs. Do not bump `release.json`.

## User

- **Primary: the site visitor.** They land on `/releases/0.4.0/` and see a
  honest unreleased status, version, title, target date, and summary — no fake
  shipped date, no broken GitHub tag link. They can read the
  Added/Changed/Fixed/Security/Known issues/Upgrade/Links sections.
- **Secondary: the maintainer.** They need the site map and SEO to be correct,
  and the release list to accurately reflect that 0.4.0 is unreleased with a
  working link to the detail page.
- **Explicitly not a user: the analytics vendor.** No tracking, no consent
  banner.

## Pain

The website currently has only a summary entry for v0.4.0 in
`src/data/releases.ts` and no release detail page. There is no dedicated page
that shows the full public release note with the proper header, and the summary
entry links to a GitHub tag that does not exist yet (404 today). Visitors cannot
read the full release notes on the site, and the unreleased status is not
communicated honestly on a public page.

## Outcome

1. A public detail page at `/releases/0.4.0/` with the exact header structure:
   version, title, "Unreleased · Target 2026-12-05", tag, and short summary — no
   invented claims, no em dashes, no dot separators.
2. `src/data/releases.ts` updated so v0.4.0 has a status/target field, links to
   the detail page, and does not present a broken GitHub tag.
3. `content/releases/0.4.0.md` created with stripped public content (no
   frontmatter, no internal `## Release record`).
4. SEO: detail page with title, description, canonical, OG metadata; sitemap
   entry added.
5. The site static export builds successfully with no broken links; all existing
   routes unchanged.
6. One polished flow: first-time user can complete the core job (read the 0.4.0
   release note) without help.

## Constraint

- **Static export only.** No server runtime, no new API routes that need a
  function.
- **Content boundary.** Copy only public parts: opening, Added, Changed, Fixed,
  Security, Known issues, Upgrade, and public links. Strip YAML frontmatter and
  the entire internal `## Release record` section. Do not invent claims, no em
  dashes, no dot separators.
- **No fake shipped date.** The header must show "Unreleased · Target
  2026-12-05", not a shipped date.
- **`release.json` stays at 0.3.2.** Do not bump.
- **`src/data/releases.ts`** must keep the existing approved summary and points;
  add the minimum fields the page needs (status, target, href pointing to the
  detail page, not the GitHub tag).
- **One project, one graph.** No cross-project links.

## Non-goals

- Do not build a generic `/releases/[version]/` dynamic route for all versions —
  a single `/releases/0.4.0/` page is sufficient.
- Do not invent new UI components or visual systems beyond what the blog's
  Markdown pattern provides.
- Do not ship 0.4.0 as live; it stays unreleased until the founder approves the
  cut.
- Do not change the blog or articles structure.
- Do not add search or filtering to the releases list.

## Deadline

**2026-12-04.** One production build of the static export with the new release
detail page and updated list entry. If the build has broken links, stop and
report; do not ship.
