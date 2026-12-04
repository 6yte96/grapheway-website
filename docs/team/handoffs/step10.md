---
type: handoff
step: 10
agent: Product Designer
status: done
next: Frontend Designer
created: 2026-12-04
description: Add the 0.4.0 unreleased release note page to the website with proper header, route, data shape, and SEO.
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-04T10:30:00Z
---

# Goal

Add the 0.4.0 unreleased release note page to the website. Create a public
detail page at `/releases/0.4.0/` with a proper header (version, title,
"Unreleased · Target 2026-12-05"), copy the public content from the internal doc
into a static Markdown file, update the releases list entry, add SEO metadata
and a sitemap entry, and ensure the static export builds with no broken links.

# Inputs

- `docs/team/releases/0.4.0.md` — the internal release doc with YAML frontmatter
  and an internal `## Release record` section to be stripped.
- `src/data/releases.ts` — the approved summary entry for v0.4.0 (another
  session's work).
- `src/app/releases/page.tsx`, `src/app/blog/[slug]/page.tsx`,
  `src/app/blog/page.tsx` — existing list and Markdown detail patterns.
- `scripts/generate-sitemap.mjs` — sitemap generator that reads a static page
  list.
- `src/data/release.json` — currently `0.3.2`; must not be bumped.
- `src/lib/seo.ts` — SEO helpers (canonical, OG_IMAGE, pageMetadata).
- `content/releases/` — directory for the public release content file.

# What I did

1. **Created `content/releases/0.4.0.md`** — read the internal doc, stripped
   YAML frontmatter and the entire `## Release record` section, kept the public
   content only: opening, Added, Changed, Fixed, Security, Known issues,
   Upgrade, and Links. The file has no frontmatter; the first line is
   `# 0.4.0: open the graph, budget the host`.
2. **Wrote `docs/team/brief.md`** for this slice with user, pain, outcome,
   constraint, non-goals, and deadline.
3. **Wrote `docs/team/spec.md`** for this slice with the exact header copy,
   route, data shape, public/private content boundary, SEO decision (indexable),
   acceptance criteria (including six states), non-goals, success metric, and
   rollback.
4. **Linked step 10 from `docs/team/handoffs.md`** under `## Chain`; appended
   one line to `docs/team/log.md`.
5. **No other edits were made** to `src/`, `scripts/`,
   `content/releases/0.4.0.md`, `brief.md`, or `spec.md`. The list-entry update
   and sitemap entry are Frontend Designer work per the spec.

# Decisions

- **Route:** A single dedicated detail page at `/releases/0.4.0/` with
  `generateStaticParams`, using the blog's Markdown pattern (`marked` +
  `enhanceArticleHtml`). A generic `/releases/[version]/` route was considered
  but a single page is sufficient for now.
- **Header copy:** Exact copy from the internal doc:
  `# 0.4.0: open the graph, budget the host` followed by
  `**Version 0.4.0. Target 2026-12-05, set at the cut. Unreleased.**` No
  invented claims, no em dashes, no dot separators.
- **Public/private boundary:** Copied only the public sections (opening, Added,
  Changed, Fixed, Security, Known issues, Upgrade, Links). The YAML frontmatter
  and the entire `## Release record` section (internal notes, QA verdict, cut
  details, rollback Worker/npm/tag instructions) were stripped.
- **GitHub tag link:** The `href` in `src/data/releases.ts` currently points to
  the GitHub tag (which is a 404 today); the Frontend Designer will update it to
  the detail page path `/releases/0.4.0/`. This honestly directs visitors to the
  website page instead of a broken tag.
- **SEO:** The detail page is indexable. It has a canonical URL, title,
  description, OG metadata, and a sitemap entry. The justifications: it is
  public site content, it honestly marks itself unreleased, and it is consistent
  with the blog pattern where all writing is indexable.
- **`release.json` stays at `0.3.2`:** The founder specifically asked not to
  bump it; the 0.4.0 page is an unreleased preview, not a shipped version.

# Evidence

- `content/releases/0.4.0.md` exists with no frontmatter, first line
  `# 0.4.0: open the graph, budget the host`, no `## Release record` section.
- `docs/team/brief.md` rewritten for this slice with user, pain, outcome,
  constraint, non-goals, deadline.
- `docs/team/spec.md` rewritten for this slice with exact header copy, route,
  data shape, SEO decision, acceptance criteria (including six states),
  non-goals, success metric, rollback.
- `docs/team/handoffs/step10.md` created with frontmatter and all required body
  sections.
- `docs/team/handoffs.md` step 10 linked under `## Chain`.
- `docs/team/log.md` one line appended.

# Files changed

- `content/releases/0.4.0.md` — new file, public release content stripped from
  internal doc.
- `docs/team/brief.md` — rewritten for this slice.
- `docs/team/spec.md` — rewritten for this slice.
- `docs/team/handoffs/step10.md` — new file, this handoff.
- `docs/team/handoffs.md` — step 10 linked under `## Chain`.
- `docs/team/log.md` — one line appended.

# Open questions

- Should the `/releases/` list entry link text say "Full release notes" or
  something else for an unreleased version? (Resolved: keep "Full release notes"
  as the existing pattern uses it for all entries, including unreleased ones.)
- Should the detail page include a "Back to releases list" link? (Resolved: yes,
  the list entry links to it, and the page can reuse the blog's footer CTA
  pattern.)
- Is the sitemap change sufficient, or should the sitemap generator dynamically
  scan `content/releases/`? (Resolved: static add-one-entry is sufficient for
  this slice; the Frontend Designer will add the sitemap entry.)

# Risks

- The GitHub tag `v0.4.0` does not exist yet (404 today). Linking to it would
  show a broken page; directing to the website detail page is the honest choice.
- The static export could produce a 404 if `generateStaticParams` does not
  return the version or the page component cannot read the Markdown file.
  Mitigate by following the blog's exact pattern.
- The header copy could accidentally include text from the internal
  `## Release record` section. Mitigate by the strict stripping done in creating
  `content/releases/0.4.0.md`.

# Next agent

**Frontend Designer** — create the detail route at `/releases/0.4.0/` with
`generateStaticParams`, using the blog's Markdown pattern and the existing
`gw-*` styles. Implement the header exactly as specified
(`# 0.4.0: open the graph, budget the host` +
`**Version 0.4.0. Target 2026-12-05, set at the cut. Unreleased.**`). Update the
v0.4.0 entry in `src/data/releases.ts` with `status: "unreleased"`,
`target: "2026-12-05"`, and `href: "/releases/0.4.0/"`. Add the sitemap entry
`{ path: "releases/0.4.0", changefreq: "monthly", priority: "0.6" }` to the
sitemap generator script. Verify the static export builds with no broken links
(`next build && next export` exits 0).
