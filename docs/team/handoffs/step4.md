---
type: handoff
step: 4
agent: Product Designer
status: done
next: Frontend Designer
created: 2026-12-03
description: Measurement slice specified. Cookieless Vercel Web Analytics and Speed Insights on production only, gated by VERCEL_ENV, with the font self-host as a prerequisite and no consent banner.
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T18:55:00Z
---

# Step 4: Specify the measurement slice

## Goal

Turn "enable Vercel Analytics and Speed Insights" into a release that can be
built, checked and rolled back: two packages, two components, one build-time
production gate, one project setting, one production build. No page, copy,
design, route or domain change. No cookie, no consent banner, no PII, no
third-party tracker.

## Inputs

- `handoffs/step3.md` (SHIP, no open P0/P1), `test-report.md`, `brief.md`,
  `spec.md`, `product.md`
- `bugs/font-build-flake.md` (P2), `bugs/readme-clean-clone-deploy.md` (P2),
  `bugs/agent-trailing-slash-404.md` (P3)
- `src/app/layout.tsx`, `src/lib/landing-fonts.ts`, `package.json`,
  `next.config.ts`, `vercel.json`, `README.md`, `.gitignore`
- `operations/deployments/production.md`, `operations/runbooks/website.md`
- Vercel docs: Analytics quickstart, package options, privacy policy; Speed
  Insights quickstart, package options, privacy policy
- Published package source for `@vercel/analytics@2.0.1` and
  `@vercel/speed-insights@2.1.1` (Next.js entry points)

## What I did

1. Read the recovered state: production is `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` on
   commit `4fa8940`, `Ready`, serving the domain. `package.json` has no
   analytics dependency and the site sets no cookie, so this is a clean add, not
   a migration.
2. Read the root layout and found the gating pattern already in the file:
   `const preview = process.env.VERCEL_ENV === "preview" ...` drives `robots`,
   and QA verified live that preview emits `noindex` and `Disallow: /`. The
   build-time `VERCEL_ENV` gate is therefore proven in this repo, not invented
   for this slice.
3. Read the published package source instead of trusting the README examples.
   Both Next.js entry points render `null` and inject `<script defer>` after
   hydration; default sources are `/_vercel/insights/script.js` and
   `/_vercel/speed-insights/script.js`; `SpeedInsights` has no `mode` prop; and
   `Analytics`'s `mode` only sets `window.vam`, with the environment derived
   from `NODE_ENV`. That last fact kills `mode="production"` as a preview gate,
   because a preview build also has `NODE_ENV=production`.
4. Checked the privacy claims against the Vercel privacy pages rather than
   repeating marketing: no cookies, request hash discarded after 24 hours,
   aggregate data points, no cross-site identifier. That is the basis for "no
   consent banner".
5. Sized the P2 font flake against this release: it is a network fetch inside
   the build, DevOps saw the bad URL in 18 of 45 probes, and this release is the
   next production build. Decided it ships as a prerequisite with an
   output-identical gate, not as a retry gamble.
6. Defined the release commit contents, the 18 acceptance checks with exact
   commands, the six states, the success metric and the rollback.
7. Left product code, `package.json`, `README.md`, `vercel.json` and the deploy
   untouched, as instructed. Nothing was committed and nothing was deployed.

## Decisions

1. **Gate on `process.env.VERCEL_ENV === "production"`, build time, fail
   closed.** `mode="production"` is rejected with a source-level reason, not a
   preference: it does not change which environments send data.
2. **Enable the feature on `grapheway` only.** `grapheway-website` is a
   protected, `noindex`, Git-less leftover; enabling it would create a second
   data source with no production value.
3. **Free Speed Insights only.** No Plus add-on. If the included data points are
   ever exceeded, the answer is `sampleRate`, and that is a separate decision.
4. **The font self-host is a prerequisite of this release.** The analytics build
   is the next production build, and the flake is a third-party network
   dependency in it. Self-hosting is the documented fix direction and is
   invisible when done correctly. If the visual output is not identical, the
   Frontend Designer stops; a font change does not ride inside a measurement
   slice.
5. **One commit, one push, one production build.** Analytics code, font
   determinism, README P2 correction, team docs and QA checks land together,
   because every push to `main` is another draw from the flake.
6. **No consent banner, no `beforeSend`, no custom events.** Cookieless and
   aggregate by design. The only query parameter is the public `/adopters/?q=`
   filter, which is a page filter, not an identifier.
7. **Rollback is a promote, and it is not the response to an empty dashboard.**
   A 404 analytics script is fixed forward; a route, SEO or CWV regression is
   rolled back.

## Evidence

Current state, read today:

```
$ grep -n 'vercel/analytics\|vercel/speed-insights' package.json
(no output)

$ sed -n '9,10p' src/app/layout.tsx
const preview =
  process.env.VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_PREVIEW === "1";
```

Registry, 2026-12-03:

```
@vercel/analytics      2.0.1   MIT
@vercel/speed-insights 2.1.1   Apache-2.0
```

Package source, `dist/next/index.mjs`, v2.0.1 and v2.1.1:

```
getScriptSrc -> "/_vercel/insights/script.js"
getScriptSrc -> "/_vercel/speed-insights/script.js"
script.defer = true
function Analytics(props) { ...; return null; }
function SpeedInsights(props) { ...; return null; }
setMode(mode) { window.vam = mode; }        // no environment gating
```

Vercel docs, quoted not paraphrased:

```
Enabling Web Analytics will add new routes (scoped at /_vercel/insights/* and /<unique-path>/*)
after your next deployment.

Vercel Web Analytics ... without using any third-party cookies ... identified by a hash
created from the incoming request ... automatically discarded after 24 hours.

Speed Insights is available on all plans.
```

Font flake, from `bugs/font-build-flake.md`:

```
node_modules/next/dist/compiled/@next/font/dist/google/loader.js:122
const ext = /\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];
DevOps: 18 of 45 fetches returned the legacy URL; QA: 0 of 45.
```

Working tree: `README.md` modified; `docs/` and `tests/` untracked; production
is from committed `4fa8940`. No product file was touched in this step.

## Files changed

- `brief.md`: rewritten for the measurement slice.
- `spec.md`: rewritten for the measurement slice, with 18 acceptance checks, the
  six states, the success metric and the rollback.
- `handoffs/step4.md` (this file), `handoffs.md`, `log.md`.

No product code, no `package.json`, no `README.md`, no `vercel.json`, no deploy.

## Open questions

1. **Does the agent tooling get committed?** `.iwe/`, `AGENTS.md` and
   `.opencode/` are untracked. The spec keeps them out of the release commit.
   Committing agent config to a public GPL repo is a founder call.
2. **Does the founder want the font fix in this commit?** The spec includes it
   as a prerequisite with a stop condition. It is reversible now, before
   implementation, and expensive to reverse after a visual regression ships.
3. **If free Speed Insights limits are reached, sample or upgrade?** Default in
   the spec is `sampleRate`; upgrading is not in scope.
4. **Is `/adopters/?q=` acceptable without URL redaction?** The spec accepts it
   as a public page filter and forbids identifiers. If the founder disagrees, a
   small `beforeSend` is the change, and it must be specified before build.
5. **Who flips the project setting?** The spec assumes DevOps enables Web
   Analytics and Speed Insights on `grapheway` before the deploy, because the
   `/_vercel/*` routes only exist after the next deployment. Frontend owns the
   code; DevOps owns the toggle and the deploy.

## Risks

- **v2 unique script path.** If Vercel serves a unique path instead of
  `/_vercel/*`, A5's exact URL check may 404. The spec allows the emitted path
  as the authoritative substitute, recorded, not waved through.
- **Feature not enabled before deploy.** The scripts 404, no data is collected,
  the page still works. Fixed forward, not rolled back.
- **Font self-host visual drift.** Adds binary assets and a metric risk. The
  stop condition is A18; a non-identical diff ends the attempt, not the release.
- **One commit mixes code and docs.** A revert would revert docs too. Mitigated:
  rollback is a promote, not a revert, and the docs change is additive.
- **Preview protection can hide a gate bug.** A protected preview looks the same
  whether or not it carries analytics, which is why the gate is proven by the
  build-level grep in A2, not by eyeballing a preview.
- **Empty dashboards read as failure.** Page views need 15 minutes and CWV up to
  24 hours. The spec fixes those windows so a correct release is not reported as
  broken.
- **Font Awesome is third-party CSS.** It is pre-existing, it is not analytics,
  and it must not be mistaken for a privacy violation in A10.

## Next agent

**Frontend Designer.** Read `spec.md` before touching code; the starting point,
the source-level package facts and the acceptance commands are there.

Order of work:

1. Font prerequisite (D4, A17, A18). Self-host the three families with
   `next/font/local`, keep families, weights, styles, latin subset,
   `display: swap` and the three CSS variable names identical. Build three
   times, screenshot 320/768/1440, compare payload. If it is not identical, stop
   and report.
2. `bun add @vercel/analytics @vercel/speed-insights` at `^2`.
3. In `src/app/layout.tsx`, add the single `VERCEL_ENV === "production"` flag
   and render `<Analytics />` and `<SpeedInsights />` last in `<body>`. Do not
   use `mode` as the gate.
4. Run A1 to A4 and paste the output.
5. Hand to QA for `tests/deploy/analytics-surface.test.mjs`; QA runs the live
   checks after deploy.
6. DevOps enables the two project settings on `grapheway` and deploys one
   commit, after the founder approves production.

Do not edit `vercel.json`, `next.config.ts`, `project.config.ts`, `content/`,
`release.json`, or any copy. Do not commit or deploy in your step. If
`@vercel/analytics/next` breaks the static export, use the D7 fallback and
record it.
