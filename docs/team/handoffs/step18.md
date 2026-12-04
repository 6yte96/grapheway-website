---
type: handoff
step: 18
agent: Frontend Designer
status: done
next: 6yte96
created: 2026-12-04
description: Fixed the 0.4.0 release URL form to the served slashless URL, updated canonical/OG/sitemap/list links, added Release notes to the primary nav, and deployed the hotfix.
generated:
  by: Frontend Designer/deepseek-v4.1-flash
  at: 2026-12-04T09:45:00Z
---

# Step 18: fix the release URL form and add Release notes to the nav

## Goal

Close the P1 from step 17: the canonical `/releases/0.4.0/` returned 308 to
`/releases/0.4.0` because Vercel reads `.0` as a file extension. Point the
canonical, OG URL, sitemap, JSON-LD and list link at the 200 form. Also add
"Release notes" to the primary nav.

## Inputs

- `bugs/release-url-trailing-slash-308.md`
- `src/lib/seo.ts`, `src/app/releases/0.4.0/page.tsx`, `src/data/releases.ts`
- `scripts/generate-sitemap.mjs`, `src/components/landing/content.ts`
- `tests/deploy/release-page.test.mjs`
- Live production alias `grapheway.6yte96.me`

## What I did

1. `canonical()` now appends the trailing slash only when the final segment is
   not file-like, so `0.4.0` keeps the served slashless form while every other
   page keeps its slash.
2. The release detail page passes `/releases/0.4.0` to `pageMetadata`, the page
   URL and the `TechArticle` JSON-LD. The v0.4.0 list entry links
   `/releases/0.4.0`; the page's "All releases" links use `/releases/`.
3. The sitemap generator appends a slash only for non-dotted last segments.
   `releases/0.4.0` emits `https://grapheway.6yte96.me/releases/0.4.0`.
4. Added `{ label: "Release notes", href: "/releases/" }` to `navLinks`, so the
   desktop nav and the mobile drawer show it on the landing and subpages.
5. Updated the QA release-page assertions to the slashless canonical, list href
   and sitemap entry.
6. Built, pushed `8d70008`, and verified the Vercel production deployment
   `dpl_MsSb9QHNULpkWsTfwy4ohLg4eWU4` (`grapheway-65nregu3f`).

## Decisions

- Use the 200 slashless form as canonical. Do not add a `vercel.json` rewrite or
  rename the route for this fix. The slash form remains a one-hop 308 edge, but
  no canonical or internal link points at it.
- Keep the site-wide trailing slash for every non-dotted path.
- The nav link goes to `/releases/` (the list), last after Docs.

## Evidence

Built and live:

``` text
commit                     8d70008
deployment                 dpl_MsSb9QHNULpkWsTfwy4ohLg4eWU4
url                        grapheway-65nregu3f-usmani391s-projects.vercel.app
alias                      grapheway.6yte96.me
canonical / og:url         https://grapheway.6yte96.me/releases/0.4.0
JSON-LD url                https://grapheway.6yte96.me/releases/0.4.0
list href                  /releases/0.4.0
sitemap                    https://grapheway.6yte96.me/releases/0.4.0
slash form                 /releases/0.4.0/ -> 308 -> /releases/0.4.0 200
nav                        "Release notes" on / and /docs/, href /releases/
version.json / agent card  0.4.0
analytics scripts          200
LIVE_TRUTH=1 test          16/16 pass
```

## Files changed

- `src/lib/seo.ts`
- `src/app/releases/0.4.0/page.tsx`
- `src/data/releases.ts`
- `scripts/generate-sitemap.mjs`
- `src/components/landing/content.ts`
- `tests/deploy/release-page.test.mjs`
- `public/sitemap.xml`

## Open questions

- If the founder wants `/releases/0.4.0/` itself to return 200, that needs a
  Vercel rewrite or a route such as `/releases/v0.4.0/`. The current fix makes
  the served URL canonical and leaves the slash form as an edge redirect.
- The separate `/.well-known/agent/` trailing-slash P3 remains open.

## Risks

- The file-like rule in `canonical()` applies to any future dotted last segment;
  that is intentional for version URLs but should be reviewed if a page path
  ends with a dot.
- The nav now has five links plus GitHub and Install; the desktop bar was
  checked at 1440 and the drawer at 360.

## Next agent

**6yte96** for the production record. The page and nav are live; the landing
audit continues in step 19.
