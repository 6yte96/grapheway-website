---
type: spec
status: stable
created: 2026-12-03
description: Measurement slice. Enable cookieless Vercel Web Analytics and Speed Insights on production only, with no consent banner, no PII, and no CWV regression.
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T18:40:00Z
---

# Spec: Measure the live site

Scope is measurement, not improvement. No page, no copy, no design, no route, no
domain change. Two packages, two components in the root layout, one build-time
gate, one project setting, one production build.

## Starting point (verified 2026-12-03)

- Production is the `grapheway` project, deployment
  `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`grapheway-jj5798aeq`), commit `4fa8940`,
  `Ready`, serving `https://grapheway.6yte96.me/`.
- `package.json` has no `@vercel/analytics` and no `@vercel/speed-insights`.
- `src/app/layout.tsx` is the root layout. The body renders
  `<SiteChrome>{children}</SiteChrome>`. It already computes a build-time
  `preview` flag from `process.env.VERCEL_ENV` for `robots`, and QA verified
  live that preview emits `noindex` and `Disallow: /`. The gating pattern this
  slice needs is already in the file and already proven.
- The site sets no cookies, has no consent banner, and loads no third-party
  analytics. It does load Font Awesome from cdnjs; that is pre-existing and out
  of scope.
- Current package versions, read from the registry on 2026-12-03:
  `@vercel/analytics` `2.0.1` (MIT), `@vercel/speed-insights` `2.1.1`
  (Apache-2.0).
- Read from the published package source, not assumed: both Next.js entry points
  are client components that render `null` and inject `<script defer>` after
  hydration. Default script sources are `/_vercel/insights/script.js` and
  `/_vercel/speed-insights/script.js`. `SpeedInsights` has no `mode` prop, and
  `Analytics`'s `mode` prop only sets `window.vam`; the environment is derived
  from `NODE_ENV`, which is `production` in a preview build too. So `mode` alone
  cannot separate preview from production.

## User stories

**US-1, the maintainer sees demand.** As the maintainer, I can see which routes
get page views on production, aggregated, without asking anyone or reading a
server log, so the next content decision is based on traffic instead of a guess.

**US-2, the maintainer sees speed.** As the maintainer, I can see LCP, CLS, INP,
FCP and TTFB for real visitors, so a performance regression is visible as a
number and not as a complaint.

**US-3, the visitor is not tracked.** As a visitor, the site sets no cookie,
asks for no consent, sends no identifier, and makes no request to a third-party
analytics host, so reading a page costs me nothing and follows me nowhere.

**US-4, the agent surface is untouched.** As an agent or crawler, I get the same
HTML, the same headers, the same canonical, the same `robots.txt` and the same
agent card, byte for byte, because measurement is client-side and gated to
production.

**US-5, previews stay out of the numbers.** As the maintainer, a preview visit,
mine included, never appears in production analytics, so the numbers describe
real visitors and previews stay protected and `noindex`.

**US-6, the maintainer can undo it.** As the maintainer, promoting the previous
Ready deployment removes the measurement in seconds with no rebuild and no
cleanup, so a bad measurement release is a non-event.

## Core flow

1. **Prerequisite, font determinism.** Self-host Instrument Sans, Instrument
   Serif and JetBrains Mono with `next/font/local` in
   `src/lib/landing-fonts.ts`, so `next build` has no network dependency on
   Google Fonts. No family, weight, style, subset, `display` or variable name
   change. Gate: the visual checks in A18.
2. **Dependencies.** `bun add @vercel/analytics @vercel/speed-insights` at `^2`.
   `package.json` and `bun.lock` change; nothing else in the dependency tree.
3. **Gate.** In `src/app/layout.tsx`, derive one build-time flag,
   `const analyticsEnabled = process.env.VERCEL_ENV === "production";`, and
   render `{analyticsEnabled && <Analytics />}` and
   `{analyticsEnabled && <SpeedInsights />}` as the last children of `<body>`,
   after `<SiteChrome>`. Fail closed: no `VERCEL_ENV`, no data.
4. **Enable the feature on the project.** Enable Web Analytics and Speed
   Insights on `grapheway` only. Do not touch `grapheway-website`. Do not buy
   Speed Insights Plus.
5. **Build locally at every gate setting** and prove the chunk contents match
   the gate (A1 to A3).
6. **QA** adds the static checks to `tests/deploy/` and runs the live checks
   after deploy.
7. **One commit, one push, one production build.** The founder approves the
   production deploy.
8. **Verify live** (A4 to A13), then record the release and the rollback.

## Decisions

**D1. Gate with `VERCEL_ENV`, not with `mode`.**
`<Analytics mode="production" />` does not separate preview from production,
because `mode` only sets `window.vam` and the default environment is derived
from `NODE_ENV`, which is `production` in a preview build. The gate is a
build-time boolean on `process.env.VERCEL_ENV === "production"`, the same
pattern the file already uses for `robots`, and it is verified live by QA in
step 3. Preview, local `dev`, local `build` and the `grapheway-website` project
therefore render no components and send nothing. Fail closed is deliberate: a
missing environment variable means no data, never unexpected data.

**D2. Only `grapheway` gets the feature.** `grapheway-website` is a Git-less
leftover with no domain, preview-only and protected. Enabling analytics there
would add a second data source with no production value. Leave it disabled and
leave it untouched.

**D3. Free Speed Insights only.** Speed Insights is available on all plans.
`speed-insights-plus` is a paid add-on and is out of scope. If traffic ever
exceeds the included data points, the answer is `sampleRate`, not an upgrade,
and that is a separate decision.

**D4. The font fix is a prerequisite of this release.** The analytics release is
the next production build, and the P2 flake is a third-party network dependency
inside that build (18 of 45 probes returned the legacy URL for DevOps; the
failure is intermittent, not deterministic). Shipping a measurement feature on a
build that can fail for a reason outside our control makes the measurement's own
success a coin flip, and the retry loop is exactly the "just retry until green"
the recovery brief forbids. Self-hosting removes the dependency, is the
documented fix direction, and is invisible when done correctly. It is included
**only** as a determinism fix: identical families, weights, styles, subset,
`display: swap` and CSS variable names, with the visual gate in A18. If the
visual diff is not identical, the Frontend Designer stops and reports; it does
not ship a font change inside a measurement slice.

**D5. One release commit, one production build.** A push to `main` triggers a
production build, and each build is another draw from the flake. The release
commit therefore lands, together: the two dependencies, the layout gate, the
font self-host and its font files, the README deploy correction (P2), the team
docs, and QA's analytics checks. What stays out: `.iwe/`, `AGENTS.md`,
`.opencode/` (local tooling, a founder call), `vercel.json`, `next.config.ts`,
`project.config.ts`, `content/`, `release.json`, and any design or copy change.
No commit and no deploy in this step.

**D6. No consent banner, no `beforeSend`, no custom events.** Vercel Web
Analytics uses no cookies and no cross-site identifier: visitors are identified
by a request hash that is discarded after 24 hours, and the data points are
aggregate. That is why no banner is required, and the absence of a banner is a
requirement, not an omission. No custom events, no `identify`, no user ID, no
email, no token. The only query parameter on the site is the public in-page
filter `/adopters/?q=`, which is a page filter and not an identifier; Vercel
filters query parameters by default. No `beforeSend` in this slice. If a page
ever carries an identifier in a URL, that is a new decision, not a silent
default.

**D7. Fallback if the Next.js entry point breaks static export.**
`@vercel/analytics/next` and `@vercel/speed-insights/next` call
`useSearchParams` inside an internal `Suspense`. If `next build` with
`output: "export"` fails on a prerender or suspense error, the permitted
fallback is a small client component using `usePathname` and the `/react` entry
points. The gate stays the same. Any fallback is recorded in the handoff; it is
not a silent substitution.

## Acceptance criteria

A check is pass/fail with pasted output, not "looks right". Run the build checks
locally and the live checks against `https://grapheway.6yte96.me/` from a fresh,
non-cached request. Set `D=https://grapheway.6yte96.me` once.

### Build and gate

- [ ] **A1. Production gate builds and keeps the code.**
  `VERCEL_ENV=production bun run build` exits `0`, and
  `grep -rl "_vercel/insights/script.js" out/_next/static/chunks` and
  `grep -rl "_vercel/speed-insights/script.js" out/_next/static/chunks` both
  return at least one file. No `useSearchParams` or prerender error in the log.
- [ ] **A2. Fail closed.** `bun run build` with no `VERCEL_ENV` exits `0` and
  both greps above return nothing. Same for `VERCEL_ENV=preview bun run build`.
  This is the proof that local and preview builds send nothing.
- [ ] **A3. Preview shape unchanged.** On the `VERCEL_ENV=preview` build,
  `out/robots.txt` contains `Disallow: /` and no sitemap, and `out/index.html`
  contains `noindex, nofollow`. Both were true before this slice and must stay
  true.
- [ ] **A4. HTML is unchanged.** With the gate at the same setting, the `out/`
  HTML from before and after the change differs only in `/_next/static/` asset
  paths. No copy, no markup, no class, no metadata, no JSON-LD difference.
  `git diff --stat src/` shows only `app/layout.tsx`, plus
  `lib/landing-fonts.ts` and the font assets if D4 ships.

### Live scripts

- [ ] **A5. Both script URLs return 200.**

  ``` sh
  for p in /_vercel/insights/script.js /_vercel/speed-insights/script.js; do
    curl -sS -o /dev/null -w "$p %{http_code} %{content_type} %{size_download}\n" "$D$p"
  done
  ```

  Pass: `200` for both, a JavaScript content type, and a body larger than 1000
  bytes. If the installed v2 emits a unique script path instead of `/_vercel/*`,
  the path actually requested by the page is the authoritative check and the
  `/_vercel/*` 404 is recorded as a documented deviation. That is the only
  permitted substitution, and it is recorded in the handoff, not waved through.

- [ ] **A6. The page requests them at runtime.** In a real browser on `/`, the
  Network panel shows exactly two same-origin script requests (the analytics
  script and the Speed Insights script), both `200`, initiated after the main
  chunk, and then a `view` request and a `vitals` request, both `2xx`. They are
  not in the static HTML: the components inject them after hydration, which is
  why `curl` alone is not enough.

### Dashboard

- [ ] **A7. Page views appear.** Vercel dashboard, `grapheway` → Analytics,
  shows at least one page view for `/` with hostname `grapheway.6yte96.me`
  within 15 minutes of the first production visit. Record the visit time and the
  read time.
- [ ] **A8. CWV appear.** Speed Insights shows at least one data point for `/`
  after three visits from a real browser. Allow up to 24 hours for aggregation;
  do not report a fail before then. Record the read time. The empty state before
  the first data point is expected, not a defect.

### Privacy

- [ ] **A9. No cookies.**

  ``` sh
  curl -sSI "$D/" | grep -i '^set-cookie' || echo "no set-cookie"
  ```

  Pass: `no set-cookie`, and the same for both script URLs and the `view`
  endpoint. In the browser, `document.cookie` is empty and Application → Cookies
  lists zero entries for the origin after a full load plus 60 seconds.

- [ ] **A10. No third-party analytics, no PII, no identifiers.**

  ``` sh
  grep -RIl -E 'googletagmanager|google-analytics|gtag\(|plausible|umami|posthog|segment\.(io|com)' out/ || echo "none"
  grep -RIn -E "va\('event'|si\('event'|identify\(" src/ out/_next/static/chunks || echo "none"
  ```

  Pass: `none` for both. Network panel: no analytics request leaves the site
  origin. No email, user ID, token, or IP is sent by our code.

- [ ] **A11. No consent banner.** The DOM contains no banner, modal or consent
  component, and no cookie-consent library is in the dependency tree. A legal
  sentence in the footer is not a banner; the check is for an interactive
  consent UI, and there must be none.

### Quality

- [ ] **A12. No console errors, no CSP violation, no layout shift.** Hard reload
  on `/`: zero errors and zero SDK warnings in the console.
  `curl -sSI "$D/" | grep -i content-security-policy` returns nothing today, so
  there is no policy to violate; record "no CSP header". If a CSP is added later
  it needs only `script-src 'self'` and `connect-src 'self'`, because both
  scripts and both intake endpoints are same-origin. Lighthouse mobile, 4x CPU
  throttle, three runs, median: CLS stays `≤ 0.1` with a delta of `0.00`, LCP is
  within `+100 ms`, TBT within `+50 ms` of the pre-change baseline measured on
  the same machine. The mechanism that makes this true is that the components
  render `null` and inject after hydration, so nothing is in the first paint.
- [ ] **A13. Routes and SEO unchanged.** Re-run step 3's P4 to P12 exactly: the
  seven routes return `200`, an unknown path returns `404`, `/robots.txt` is
  `200 text/plain` with no `Disallow: /` and the production sitemap line,
  `/sitemap.xml` is `200` with 40 production-origin locs, `/` keeps its
  canonical, `og:url` and no `noindex`, `/agents.json`, `/llms.txt` and
  `/version.json` return `200` with the right types and version `0.3.2`, and
  `/.well-known/agent` plus `.json` return `200 application/json` with the same
  body hash. A single failure here blocks the release.

### Preview separation

- [ ] **A14. Preview stays protected, `noindex`, and silent.**

  ``` sh
  curl -sSI "https://<preview-url>" | grep -Ei 'HTTP/|location|www-authenticate'
  ```

  Pass: `302` to Vercel SSO with `www-authenticate`; the preview build sends no
  analytics (A2); `robots.txt` is `Disallow: /` and the page is `noindex`. After
  24 hours, the Analytics hostname breakdown contains only
  `grapheway.6yte96.me`, and `grapheway-website` shows no traffic because the
  feature is not enabled there.

### Release

- [ ] **A15. Green production deploy.** `vercel ls grapheway` shows the release
  commit as the newest `Production` `Ready` deployment, and the Vercel API
  confirms the domain alias is on it. Attribution is read from the API, because
  `vercel inspect --json` does not expose the git SHA on CLI 68.3.0.
- [ ] **A16. Rollback still works.** The predecessor
  `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`4fa8940`) is promotable in 3 to 4
  seconds. Promote it once, confirm the domain serves it, the analytics requests
  stop because the old build has no components, and P4, P5, P9 and P11 still
  pass; then promote the release back. No cookie, storage or consent cleanup is
  needed, because none was ever created. Historical dashboard data stays.

### Font prerequisite (only if D4 ships)

- [ ] **A17. No build-time font fetch.** `grep -R "next/font/google" src/`
  returns nothing, `grep -R "fonts.gstatic.com" out/_next/static` returns
  nothing, and three consecutive `bun run build` runs pass.
- [ ] **A18. Identical output.** The three CSS variables (`--font-landing`,
  `--font-display`, `--font-code`) resolve to the same families, weights and
  styles; `display: swap` is unchanged; latin subset only; the total woff2
  payload is not larger than the current `/_next/static/media` fonts. Screenshot
  comparison at 320, 768 and 1440 px shows no perceptible difference. If it is
  not identical, stop and report; do not ship it.

## Six states

| State             | Applies | Acceptance                                                                                                                                                                                                                                                                                    |
| ----------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Happy path        | yes     | A1 to A16 pass with pasted output. A visitor loads `/`, two same-origin scripts load after hydration, a page view and vitals arrive, and the dashboard shows them. Nothing about the page changed.                                                                                            |
| Empty             | yes     | A new project has no data. The dashboard shows its empty state until the first visit, and CWV can stay empty for up to 24 hours. That is expected, not a defect. Do not add custom events, a test page or fake traffic to "fill" it.                                                          |
| Loading           | yes     | The scripts are injected after hydration with `defer`, so the page is interactive before they exist. No spinner, no placeholder, no blocking request in the first paint. The real wait is dashboard aggregation: 15 minutes for page views, up to 24 hours for CWV.                           |
| Error             | yes     | Ad blocker, blocked network, or analytics not enabled on the project. The page must render and behave identically, with zero uncaught errors; the SDK may log one informational message. No data is collected and nothing user-facing breaks. A 404 script is fixed forward, not rolled back. |
| Offline           | yes     | No network: the page fails to load exactly as it does today. There is no service worker and no offline promise. If the page is already loaded, the analytics request simply fails; no error is shown.                                                                                         |
| Permission denied | yes     | Preview protection is the permission-denied state: a preview returns `302` to SSO, and because the gate is build-time it also carries no analytics. Production must never require auth and must never emit `www-authenticate`.                                                                |

## Non-goals

- Custom events, funnels, A/B tests, session replay, heatmaps, user-level
  reporting, public stats.
- Google Analytics, Plausible, Umami, PostHog, Segment, a tag manager, or any
  third-party analytics host.
- A consent banner or a consent-management library. Not needed, not wanted.
- Speed Insights Plus, sampling, or a cost optimisation pass.
- Any change to `robots.txt`, `sitemap.xml`, canonical, JSON-LD, the agent
  surface, redirects, or the trailing-slash P3.
- A font redesign. Only the loading mechanism changes, and only to remove the
  network dependency.
- Alerting, uptime monitoring, or a status page. Still a gap, still not this
  slice.

## Success metric

The slice is done when all of the following are true, measured, not assumed:

1. **Primary:** within 24 hours of the production deploy, the `grapheway`
   Analytics dashboard shows page views whose hostname is only
   `grapheway.6yte96.me`, and Speed Insights shows at least one data point for
   `/`. Zero preview hostnames appear.
2. Both `/_vercel/*` script URLs return `200`, and the page requests them at
   runtime (A5, A6).
3. Zero cookies, zero consent UI, zero third-party analytics requests, zero PII
   (A9 to A11).
4. CLS delta `0.00`, LCP within `+100 ms`, TBT within `+50 ms` of baseline
   (A12).
5. P4 to P12 still pass unchanged (A13).
6. A green production deployment of the release commit with a tested rollback
   (A15, A16).

## Rollback

`npx vercel promote <previous Ready production deployment>`, then re-run P4, P5,
P9 and P11. For this release the target is `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt`
(`grapheway-jj5798aeq`, `4fa8940`).

Rollback is for a user-visible regression: a route, the agent card, SEO, content
or Core Web Vitals. It is not the response to an empty dashboard or a 404
analytics script; those are fixed forward. After a rollback the analytics
requests stop because the old build has no components, no cookie or consent
state exists to clean up, and the historical data in the dashboard is retained.
Leaving the feature enabled on the project while the old build serves is
harmless, because nothing calls it.
