---
type: deployment
created: 2026-12-03
description: Production deploy record. The analytics and self-hosted font release 24e948c went to production on 2026-12-03; the previous 4fa8940 build is the rollback target.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-03T18:05:00Z
---

# Production deployment

## Current

| Field          | Value                                                      |
| -------------- | ---------------------------------------------------------- |
| Environment    | production                                                 |
| Vercel project | `grapheway` (`prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3`)           |
| Domain         | `https://grapheway.6yte96.me/`                             |
| Deployment     | `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (`grapheway-pwy9pfmk1`) |
| Commit         | `24e948c` on `main`                                        |
| Status         | `Ready` (Git build, 32s)                                   |
| Deployed at    | 2026-12-03T17:58:25Z                                       |
| Method         | `git push origin main`                                     |
| Checks         | type-check, production build, and the live checks below    |

Alias `grapheway.6yte96.me` points at this deployment (`vercel alias ls`).

## What this release is

`feat: add Vercel Analytics and Speed Insights`. Vercel Web Analytics and Speed
Insights render only when `VERCEL_ENV === "production"`, and the three landing
fonts are self-hosted with `next/font/local`, removing the build-time Google
Fonts fetch that caused the 2026-12-03 failure. No copy, design, route, domain
or metadata change.

## Verification (2026-12-03T18:00Z to 18:03Z)

``` text
/.well-known/agent       200 application/json; charset=utf-8  1220 B
/.well-known/agent.json  200 application/json; charset=utf-8  1220 B
sha256 both + public/.well-known/agent(.json)
  452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045

/_vercel/insights/script.js         200 application/javascript  4518 B
/_vercel/speed-insights/script.js   200 application/javascript 20277 B

routes 200: / /docs/ /readiness/ /adopters/ /releases/ /blog/ /setup/
unknown path 404
/robots.txt  200 text/plain, no Disallow: /, one production sitemap line
/sitemap.xml 200 application/xml, 40 production-origin locs
/           canonical https://grapheway.6yte96.me/, og:url same, no noindex
/agents.json, /llms.txt, /version.json 200 with the right types, version 0.3.2
no set-cookie and no www-authenticate on / or either script URL
```

Both `_vercel` script paths are the standard paths, so the A5 substitution is
not needed. The deployed layout chunk contains both script strings.

## Features

| Feature        | State                                                                                    |
| -------------- | ---------------------------------------------------------------------------------------- |
| Web Analytics  | enabled (`features.webAnalytics: true`, `enabledAt` present)                             |
| Speed Insights | free tier, provisioned (`speedInsights.id` present), `hasData:false` before real traffic |

`POST /speed-insights/toggle` is the Speed Insights **Plus** toggle and returns
`402 payment_required` on this plan. Nothing was purchased. Free Speed Insights
is per-project and starts reporting once the deployed package sends events;
`hasData:false` is the expected empty state, not a disabled feature.

## Previous (rollback target)

| Field      | Value                                                      |
| ---------- | ---------------------------------------------------------- |
| Deployment | `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`grapheway-jj5798aeq`) |
| Commit     | `4fa8940` on `main`                                        |
| Status     | `Ready`, production until 2026-12-03T17:58:25Z             |
| Serves     | the contract surface with no analytics scripts             |

## Rollback

``` sh
npx vercel promote https://grapheway-jj5798aeq-usmani391s-projects.vercel.app
```

Unchanged from the 2026-12-03 recovery. That promote path was tested both ways
at 07:32Z against this same predecessor: 4s to move, 3s to restore. Rollback of
this release has not been re-run (A16 is QA's live check); the predecessor is a
`Ready` immutable build, so promote is a pure alias move with no rebuild. After
any promote, re-run the agent checks and the two script URLs.

## Failed build, for the record

`dpl_DZhJN1A9wndxWPsdPd3rGTQjqCbk` (`grapheway-qr5it6xoa`), commit `4fa8940`,
`Error` at 2026-12-03T06:53Z after 15s. `next/font/google` loader TypeError.
Never received the alias; the domain kept serving `gm5mzt1d9`. See [2026-12-03
stale production](../incidents/2026-12-03-stale-production.md).
