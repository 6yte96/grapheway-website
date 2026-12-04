---
type: deployment
created: 2026-12-04
description: Production deploy record. The 0.4.0 release page and site version release 06981ae went to production on 2026-12-04; the previous 24e948c build is the rollback target. One check is degraded, the canonical /releases/0.4.0/ URL 308s to the slashless form.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-04T04:55:00Z
---

# Production deployment

## Current

| Field          | Value                                                          |
| -------------- | -------------------------------------------------------------- |
| Environment    | production                                                     |
| Vercel project | `grapheway` (`prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3`)               |
| Domain         | `https://grapheway.6yte96.me/`                                 |
| Deployment     | `dpl_4U9gU3pRHTvDBYf3oxiSWnevikKX` (`grapheway-4kqxgogqy`)     |
| Commit         | `06981ae` on `main` (`8ba8c3b` docs commit pushed with it)     |
| Status         | `Ready` (Git build, 33s)                                       |
| Deployed at    | 2026-12-04T04:29:14Z                                           |
| Method         | `git push origin main`                                         |
| Checks         | type-check, static export, live suite, `LIVE_TRUTH` T12, sweep |

Alias `grapheway.6yte96.me` points at this deployment (`vercel alias ls`).

## What this release is

`feat: release 0.4.0 page and site version`. The 0.4.0 release page ships at
`/releases/0.4.0` with the released status band (`Released`, `December 4, 2026`,
`PLATFORM`), the releases list gains the v0.4.0 row, the sitemap moves from 40
to 41 URLs, and `release.json`, `public/version.json`, `agents.json`,
`.well-known/agent`, `.well-known/agent.json`, the JSON-LD `softwareVersion`,
the landing verified stamp and the README all read 0.4.0. The commit also
carries the team docs for steps 7 to 16.

The push carried two commits: `8ba8c3b` (the analytics deploy record, already on
the branch from step 3) and `06981ae` (this release). Both are on `origin/main`.

## Verification (2026-12-04T04:31Z to 04:50Z)

Pre-deploy gate, local:

``` text
bun run type-check                      TYPECHECK_EXIT=0
bun run build                           release check: npm matches release.json (0.4.0)
                                        sitemap: 41 URLs
                                        44/44 static pages, Exporting 2/2
find out -name '*.html' | wc -l         44
grep -o '<loc>' out/sitemap.xml | wc -l 41
node --test tests/deploy/               54 tests, 28 pass, 0 fail, 26 skipped
```

Live, after the alias moved:

``` text
/releases/0.4.0              200 text/html 53730 B
  Released 1, December 4, 2026 1, PLATFORM 1,
  Unreleased 0, Target 2026-12-05 0, Until the cut 0
  canonical and og:url https://grapheway.6yte96.me/releases/0.4.0/
  softwareVersion 0.4.0, datePublished 2026-12-04, no noindex

/releases/                              200, 11 rows, 0 upcoming, 0 Unreleased
  v0.4.0  December 4, 2026  PLATFORM  href /releases/0.4.0/
  v0.3.2 Dec 3, v0.3.0 Nov 27, v0.2.9 Nov 26, v0.2.1 ... v0.1.0 Aug 27 unchanged

/sitemap.xml                            200 application/xml, 41 locs,
  includes https://grapheway.6yte96.me/releases/0.4.0/

/version.json       200 application/json   version 0.4.0, tag v0.4.0
/agents.json        200 application/json   version 0.4.0
/.well-known/agent       200 application/json  1220 B  version 0.4.0
/.well-known/agent.json  200 application/json  1220 B  version 0.4.0
sha256 agent card live == repo:
  65608dc210da16b4102611c86d2d5eb40ba0c89b9976e09594f81f66588745fa

/                      200, landing stamp "Verified against packages/grapheway at v0.4.0."
/_vercel/insights/script.js        200 application/javascript  4518 B
/_vercel/speed-insights/script.js  200 application/javascript 20277 B
no set-cookie and no www-authenticate on / or either script URL

routes 200: / /docs/ /setup/ /readiness/ /adopters/ /releases/ /blog/
  /blog/website-mcp-server/ /blog/llms-txt-live-graph/ /readiness/docs-stripe-com/
  /readiness/prisma-io/ /robots.txt /llms.txt /adopters.json
unknown path 404
sitemap sweep: 41/41 URLs, 40 x 200, 1 x 308 (the release URL below)
```

`LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs` against a mirror
of the live-domain bytes: 16/16 pass, T12 included.

## Known issue: the release URL redirects

`/releases/0.4.0/` returns `308` to `/releases/0.4.0`, which is `200`. Vercel
treats the last path segment `0.4.0` as a file name with an extension, so it
strips the trailing slash even though `vercel.json` and `next.config.ts` both
set `trailingSlash: true`. The same rule applies to every dotted path:
`/sitemap.xml/` and `/version.json/` also 308 to the slashless form.

Impact: the canonical tag, the OG URL, the sitemap entry and the internal list
link all use the slash form, so the canonical URL itself redirects. The page
content is correct and reachable in one hop, no 404 and no loop. Filed as P1
`bugs/release-url-trailing-slash-308.md`; the fix needs a routing change in
`vercel.json` or a URL-form decision (for example `/releases/v0.4.0/`), which is
out of scope for this step.

Production was deliberately not rolled back for this defect. The rollback target
serves site version 0.3.2 while npm, GitHub and the demo serve 0.4.0, which is
the P1 truth drift steps 13 to 16 closed. A slashless 200 with a truthful page
is the safer state until the routing fix lands.

## Previous (rollback target)

| Field      | Value                                                             |
| ---------- | ----------------------------------------------------------------- |
| Deployment | `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (`grapheway-pwy9pfmk1`)        |
| Commit     | `24e948c` on `main`                                               |
| Status     | `Ready`, production until 2026-12-04T04:29:14Z                    |
| Serves     | site version 0.3.2, analytics and Speed Insights, no release page |

## Rollback

``` sh
npx vercel promote https://grapheway-pwy9pfmk1-usmani391s-projects.vercel.app
```

Pure alias move, no rebuild, seconds. It restores site version 0.3.2 and removes
`/releases/0.4.0`. Then re-run the agent card hashes, the two `_vercel` script
URLs and `/version.json`. Rolling back also re-opens the 0.3.2 vs 0.4.0
version-truth drift, so it is only correct if the 0.4.0 build has a real fault,
not for the canonical-redirect defect above.

## Previous deploys, for the record

| Deployment                         | Commit    | Outcome                                  |
| ---------------------------------- | --------- | ---------------------------------------- |
| `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` | `4fa8940` | Ready, rollback target before 24e948c    |
| `dpl_DZhJN1A9wndxWPsdPd3rGTQjqCbk` | `4fa8940` | Error, `next/font/google` flake, pre-fix |
