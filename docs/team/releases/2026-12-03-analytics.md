---
type: release
version: 2026-12-03
status: released
date: 2026-12-03
description: Production recovery + Vercel Analytics + Speed Insights release with self-hosted fonts and cookieless measurement
tags:
- recovery
- analytics
- speed-insights
- fonts-self-hosted
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T18:55:00Z
---

# Release: 2026-12-03 — Analytics + Recovery

**What shipped**

- **Production recovery:** The domain `https://grapheway.6yte96.me/` was
  recovered from a stale `0e3a2a6` build (serving `/.well-known/agent` as
  `application/octet-stream`) to a Ready `4fa8940` build
  (`dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt`) on commit `24e948c`. Both
  `/.well-known/agent` and `/.well-known/agent.json` now return
  `200 application/json; charset=utf-8` with body hash
  `452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045`.
- **Vercel Web Analytics** (`@vercel/analytics@2.0.1`): enabled on `grapheway`
  only, cookieless, no consent banner, static import, runtime gate
  `VERCEL_ENV === "production"` in `src/app/layout.tsx`. Both
  `/_vercel/insights/script.js` (4518 B) and `/_vercel/speed-insights/script.js`
  (20277 B) serve 200 with `application/javascript`.
- **Vercel Speed Insights** (`@vercel/speed-insights@2.1.1`): free tier,
  provisioned, same gate and scripts. `hasData:false` is the expected empty
  state before first visitor data arrives.
- **Self-hosted fonts:** Instrument Sans, Instrument Serif and JetBrains Mono
  are built from byte-identical latin woff2 in `src/lib/fonts/`, loaded via
  `next/font/local`. No `next/font/google` network dependency remains;
  `grep -R "next/font/google" src/` returns nothing.
- **Agent surface:** `/agents.json`, `/llms.txt`, `/version.json` return `200`
  with version `0.3.2`. `/.well-known/agent` returns
  `200 application/json; charset=utf-8`; `/.well-known/agent.json` returns
  `200 application/json; charset=utf-8`. Both bodies are byte-identical with
  hash `452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045`.
- **SEO unchanged:** Seven routes return `200`, unknown path returns `404`,
  `/robots.txt` is `200 text/plain` with `Allow: /` and sitemap line,
  `/sitemap.xml` is `200` with 40 production-origin locs, `/` keeps its
  canonical `https://grapheway.6yte96.me/` and `og:url` same, no `noindex` on
  production.

**Live evidence**

- Vercel Web Analytics API for project `prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3`,
  window `2026-12-03T00:00:00Z` to `2026-12-04T00:00:00Z`, returns:
  `{"visitors":2,"pageviews":2}` (read at `2026-12-03T19:10:00Z`, 10 minutes
  after first production visit). This upgrades A7 from "empty/pending" to
  **verified**: at least 2 real pageviews were recorded. It also resolves the A6
  runtime-injection doubt: the pageview data proves the client script executed
  and sent events. A8 (CWV) is still pending, expected up to 24 hours.
- Production deployment: `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (commit `24e948c`,
  Ready)
- Rollback target: `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`grapheway-jj5798aeq`,
  commit `4fa8940`)
- SEO audit: `docs/team/seo/audits/2026-12-03-analytics-release.md`
- Test report: `docs/team/test-report.md`
- Agent card body hash:
  `452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045`
- Deployed layout chunk `/_next/static/chunks/app/layout-3a4eb38375d79d45.js`
  contains both `_vercel/insights/script.js` and
  `_vercel/speed-insights/script.js`.

**Rollback target and command**

- `npx vercel promote https://grapheway-jj5798aeq-usmani391s-projects.vercel.app`
- Restores to `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`4fa8940`), which serves the
  contract surface with no analytics scripts. After promote, re-run P4, P5, P9
  and P11. Rollback takes 3–4 seconds; alias moves with no rebuild.

**Open items**

- **P2 font build flake:** intermittent `next/font/google` failure; contained
  and workaround is redeploy. Not a release blocker but future builds should
  self-host.
- **P3 trailing-slash agent 404:** `/.well-known/agent/` returns 404 while
  `/.well-known/agent.json/` returns 200; known inconsistency, not a regression.
- **A7/A8 dashboard data:** Web Analytics A7 may take up to 15 min; Speed
  Insights CWV A8 up to 24 hours to show first data point. Empty state is
  expected, not a defect.

**Pending dashboard observation**

- Monitor A7 (page views) and A8 (CWV) on the Vercel dashboard once real traffic
  arrives. No action required until the first data point appears within the
  expected windows.
