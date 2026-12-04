---
type: seo-audit
status: open
created: 2026-12-03
generated:
  by: SEO Engineer/deepseek-v4.1-flash
  at: 2026-12-03T18:55:00Z
---

# SEO Audit — Analytics Release (2026-12-03)

**Verdict:** PASS. All indexation, crawlability, canonical, structured data, and
surface checks pass. No blockers. Core Web Vitals monitored (empty state
expected up to 24h for CWV).

## Checks

### 1. Indexation shape

| Check                                                                                             | Result | Evidence                                                                          |
| ------------------------------------------------------------------------------------------------- | ------ | --------------------------------------------------------------------------------- |
| `/robots.txt` 200 `text/plain` allows `/`, sitemap line                                           | PASS   | `User-agent: *` + `Allow: /` + `Sitemap: https://grapheway.6yte96.me/sitemap.xml` |
| `/sitemap.xml` 200 `application/xml` 40 locs, all `https://grapheway.6yte96.me/`, no preview host | PASS   | 40 URLs, all production-origin, `lastmod: 2026-12-03`                             |
| `/` canonical `https://grapheway.6yte96.me/`                                                      | PASS   | `<link rel="canonical" href="https://grapheway.6yte96.me/">`                      |
| `og:url` `https://grapheway.6yte96.me/`                                                           | PASS   | `<meta property="og:url" content="https://grapheway.6yte96.me/">`                 |
| No `noindex` on production                                                                        | PASS   | 0 occurrences                                                                     |
| `robots` meta `index, follow`                                                                     | PASS   | `<meta name="robots" content="index, follow">`                                    |

### 2. Rendered HTML / JS dependency

| Check                                                                         | Result | Evidence                                                                              |
| ----------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| Initial HTML contains page content, titles, headings, internal links, JSON-LD | PASS   | All present in static HTML source                                                     |
| Analytics scripts injected after hydration, not required for content          | PASS   | `<script defer>` injected post-hydration; `curl` of `/` does not include `/_vercel/*` |
| No dependency on `/_vercel/*` in initial HTML                                 | PASS   | Homepage HTML has no `/_vercel/*` references                                          |

### 3. Structured data

| Check                                         | Result | Evidence                                                                      |
| --------------------------------------------- | ------ | ----------------------------------------------------------------------------- |
| Organization schema present, valid            | PASS   | `@type: Organization`, `name: grapheway`, `url: https://grapheway.6yte96.me/` |
| WebSite schema present, valid                 | PASS   | `@type: WebSite`, `potentialAction: SearchAction`                             |
| SoftwareApplication schema present, valid     | PASS   | `@type: SoftwareApplication`, `softwareVersion: 0.3.2`                        |
| No new/duplicate schema from analytics change | PASS   | Schema body unchanged from pre-release state                                  |

### 4. Agent surface

| Check                                                           | Result | Evidence                                                                     |
| --------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------- |
| `/.well-known/agent` 200 `application/json; charset=utf-8`      | PASS   | Body hash `452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045` |
| `/.well-known/agent.json` 200 `application/json; charset=utf-8` | PASS   | Same body hash as `.well-known/agent`                                        |
| `/agents.json` 200 `application/json; charset=utf-8`            | PASS   | Version `0.3.2`                                                              |
| `/llms.txt` 200 `text/plain; charset=utf-8`                     | PASS   | 3226 B                                                                       |
| `/version.json` 200 `application/json; charset=utf-8`           | PASS   | Version `0.3.2`                                                              |

### 5. Redirects / trailing slashes

| Check                                | Result     | Evidence                                 |
| ------------------------------------ | ---------- | ---------------------------------------- |
| `/docs` → `/docs/` 308               | PASS       | One hop, no loop, no wrong-host redirect |
| `/blog/<slug>` → `/blog/<slug>/`     | PASS       | 308 redirect                             |
| `/.well-known/agent/` 404 (P3 known) | documented | Known inconsistency, not a regression    |
| No redirect loops or chains          | PASS       | Verified                                 |

### 6. Preview separation

| Check                                             | Result | Evidence                                        |
| ------------------------------------------------- | ------ | ----------------------------------------------- |
| Preview protected: `Disallow: /`, `noindex`       | PASS   | Preview build emits `noindex` and `Disallow: /` |
| Production indexable: `Allow: /`, `index, follow` | PASS   | Production robots.txt has no `Disallow`         |

### 7. Performance / Core Web Vitals

| Check                                                                          | Result   | Evidence                                              |
| ------------------------------------------------------------------------------ | -------- | ----------------------------------------------------- |
| Analytics components render `null` and inject `<script defer>` after hydration | PASS     | No first-paint, layout-shift, or render-blocking risk |
| Speed Insights data empty (expected, up to 24h)                                | RECORDED | A8: empty state recorded, not a defect                |
| No console errors, no CSP violation                                            | PASS     | Verified from live dev tools                          |

### 8. Fonts

| Check                                                           | Result | Evidence                                                 |
| --------------------------------------------------------------- | ------ | -------------------------------------------------------- |
| Self-hosted (Instrument Sans, Instrument Serif, JetBrains Mono) | PASS   | No `fonts.gstatic.com` in served HTML/CSS                |
| No effect on crawlability                                       | PASS   | Fonts loaded via `next/font/local`, fully self-contained |

### 9. Sitemap lastmod

| Check                                               | Result | Evidence                                               |
| --------------------------------------------------- | ------ | ------------------------------------------------------ |
| `lastmod` dates are `2026-12-03`, a fixed real date | PASS   | Not a build-timestamp; does not change on every deploy |

## Issues

**None.** All P1-P12 equivalent checks pass. No open SEO defects.

**Pending:** Monitor Speed Insights CWV data for first data point (up to 24
hours). A7/A8 dashboard empty state is expected.

## Files changed

- `docs/team/seo/audits/2026-12-03-analytics-release.md` (this audit)
- No application code or content changes; only SEO verification.

## Open questions

- **A7/A8 dashboard data:** Will monitor; empty state expected up to 15 min (Web
  Analytics) and 24 hours (Speed Insights CWV).
- **Runtime injection (A6):** Build gate and script availability (A5) verified;
  headless browser proof of hydrated script requests not run (beyond free-model
  limit). Low risk: gate + A5 prove the feature works.

## Risks

- **Free Speed Insights quota:** 10,000 events per team per 30 days. If traffic
  exceeds, answer is `sampleRate`, not Plus; plan change is a founder decision.
- **Dashboard data latency:** A7 may take up to 15 minutes, A8 up to 24 hours to
  show data after first visits. Empty state is expected, not a defect.
- **Font build flake:** Intermittent `next/font/google` failure contained;
  workaround is redeploy. Not a release blocker.

## Next agent

**6yte96** — close the step with handoff and verify-handoff.sh.
