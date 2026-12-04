---
type: bug
severity: P1
status: open
created: 2026-12-04
description: The canonical /releases/0.4.0/ URL returns 308 to /releases/0.4.0 because Vercel treats the version segment as a file extension, so the canonical, OG URL, sitemap entry and internal link all point at a redirect.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-04T04:50:00Z
---

# P1: the canonical release URL redirects to the slashless form

## Impact

The 0.4.0 page is live and truthful, but its canonical URL redirects:

```
/releases/0.4.0/  308  ->  /releases/0.4.0  200
```

The page ships `<link rel="canonical" href="…/releases/0.4.0/">` and `og:url` in
the same form, the sitemap lists the slash form, and the `/releases/` row links
the slash form. A crawler therefore fetches a canonical URL that redirects, and
the target page then declares the redirecting URL as its canonical. Expect "Page
with redirect" on the canonical and a canonical mismatch in Search Console.
Users are unaffected: one 308 hop, then the correct page.

No security, data or truth impact. `version.json`, the agent card and the page
content are all 0.4.0.

## Reproduction

```
$ curl -sSI https://grapheway.6yte96.me/releases/0.4.0/
HTTP/2 308
location: /releases/0.4.0
refresh: 0;url=/releases/0.4.0

$ curl -sS -o /dev/null -w '%{http_code}\n' https://grapheway.6yte96.me/releases/0.4.0
200

$ curl -sS https://grapheway.6yte96.me/releases/0.4.0 | grep -o 'rel="canonical" href="[^"]*"'
rel="canonical" href="https://grapheway.6yte96.me/releases/0.4.0/"
```

Same host rule on every dotted path (`/sitemap.xml/` and `/version.json/` also
308 to the slashless form), so this is Vercel routing, not the page.

## Cause

`vercel.json` sets `"trailingSlash": true` and `"cleanUrls": false`, and
`next.config.ts` exports with `trailingSlash: true`, so the export writes
`out/releases/0.4.0/index.html`. Vercel's file-extension heuristic still reads
the last segment `0.4.0` as `name.ext` and strips the trailing slash before the
static handler. `trailingSlash` does not override it.

## Expected vs actual

- **Expected:** the canonical URL form returns `200` and serves the page.
- **Actual:** the canonical form returns `308`; the slashless form returns
  `200`.

## Fix direction

Pick one canonical form for release URLs, then make routing and metadata agree:

1. **Keep the slash form:** add an explicit rewrite or redirect policy in
   `vercel.json` so `/releases/0.4.0/` is served, not redirected. Validate that
   the same rule generalizes to every future `/releases/<semver>/` page.
2. **Drop the slash for release pages:** change the page `path`, the sitemap
   entry, the canonical and the list href to `/releases/0.4.0`. This fights the
   site-wide `trailingSlash: true` policy and needs an SEO decision.
3. **Move the URL shape:** serve releases at `/releases/v0.4.0/` or
   `/release/0.4.0/`, which have no dotted final segment, and keep one redirect
   from the old form.

Option 1 or 3 is preferred. SEO Engineer owns the URL decision, DevOps applies
the `vercel.json` or route change, then the static suite and
`LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs` re-run against the
live domain. QA adds a live assertion that the canonical URL is `200` with no
redirect.

Not fixed in step 17: `vercel.json`, `next.config.ts` and page code were out of
scope for the deploy step.
