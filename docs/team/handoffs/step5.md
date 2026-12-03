---
type: handoff
step: 5
agent: Frontend Designer
status: done
next: QA Engineer
created: 2026-12-03
description: Self-hosted the three landing fonts with byte-identical latin woff2 and added Vercel Web Analytics and Speed Insights behind the VERCEL_ENV production gate; the production build keeps both scripts and the local build exits 0.
generated:
  by: Frontend Designer/deepseek-v4.1-flash
  at: 2026-12-03T23:00:00Z
---

# Step 5: Ship the measurement slice

## Goal

Implement the step 4 spec without changing the page: self-host Instrument Sans,
Instrument Serif and JetBrains Mono so `next build` has no Google Fonts network
dependency, then add `@vercel/analytics` and `@vercel/speed-insights` behind the
production-only `VERCEL_ENV` gate. No copy, design, route, domain or metadata
change. No commit, no push, no deploy.

## Inputs

- `handoffs/step4.md`, `spec.md` (A1 to A18, D1 to D7), `brief.md`
- `src/app/layout.tsx`, `src/lib/landing-fonts.ts`, `package.json`, `bun.lock`
- Published package source for `@vercel/analytics@2.0.1` and
  `@vercel/speed-insights@2.1.1`
- Pre-change build snapshot at `/tmp/opencode/pre-change-out/out` for the font
  byte comparison

## What I did

1. Fetched the four latin woff2 files with the exact User-Agent the Next.js
   Google Fonts loader sends, then verified each file is byte-identical to the
   pre-change `/_next/static/media` file. Added `src/lib/fonts/` with the four
   files and a `README.md` recording families, source URLs and the OFL 1.1
   licenses.
2. Rewrote `src/lib/landing-fonts.ts` with `next/font/local`: Instrument Sans
   400/500/600 normal, Instrument Serif 400 normal and italic, JetBrains Mono
   400/500 normal. Latin files only, `display: "swap"`, the same three
   `--font-*` variable names, and the same `landingFontVars` export. Added
   `declarations` so the generated family names stay identical to the old
   `next/font/google` output, and `adjustFontFallback: "Times New Roman"` for
   the serif.
3. Added `@vercel/analytics@2.0.1` and `@vercel/speed-insights@2.1.1` with
   `bun add`. `package.json` and `bun.lock` are the only dependency changes.
4. In `src/app/layout.tsx`, added the two static imports, one build-time flag,
   `const analyticsEnabled = process.env.VERCEL_ENV === "production";`, and
   rendered `<Analytics />` and `<SpeedInsights />` last in `<body>`, after
   `<SiteChrome>`. Fail closed: no `VERCEL_ENV`, no render.
5. Ran the two builds the supervisor requested: production and no-env. Did not
   run the three-build loop, did not take new screenshots, and did not commit or
   deploy. `README.md`, `vercel.json`, `next.config.ts`, `project.config.ts`,
   `content/` and `release.json` were not touched.

## Decisions

1. **The spec's static imports and runtime gate stay.** The
   `NEXT_PUBLIC_VERCEL_ENV` plus `require(...)` experiment was removed at the
   supervisor's direction. The client chunk may exist in non-production builds;
   that is acceptable because the components are not rendered and inject
   nothing. The privacy control is the runtime gate, not chunk absence, and A2's
   chunk-absence check is waived by the supervisor. The earlier browser run on
   the same gate showed no `/_vercel/*` request, no `window.va` and no
   `window.si` with no `VERCEL_ENV` or `VERCEL_ENV=preview`, and both scripts on
   `VERCEL_ENV=production`.
2. **Byte-identical font files.** The four latin woff2 files are identical to
   the files the previous build served. The computed `--font-*` values and the
   loaded faces are unchanged, and the pre-stop screenshots at 320, 768 and 1440
   were pixel-identical. QA owns the live and visual gate.
3. **`declarations` and `adjustFontFallback` are deliberate.** The declarations
   keep the generated family names identical to `next/font/google`. The fallback
   metrics differ by at most 0.5 percent and affect only the fallback face
   before `swap`; the loaded faces are identical. This is recorded as a known
   limitation, not hidden.
4. **No `mode` prop, no `beforeSend`, no custom events, no consent banner.** Per
   D1, D3 and D6.

## Evidence

Production build, both scripts present:

``` sh
$ rm -rf .next out && VERCEL_ENV=production bun run build
exit=0

$ grep -rl "_vercel/insights/script.js" out/_next/static/chunks
out/_next/static/chunks/app/layout-3c84dbf9e1aab1d6.js

$ grep -rl "_vercel/speed-insights/script.js" out/_next/static/chunks
out/_next/static/chunks/app/layout-3c84dbf9e1aab1d6.js
```

No `useSearchParams` or prerender error in the log.

Local build, no `VERCEL_ENV`:

``` sh
$ rm -rf .next out && env -u VERCEL_ENV bun run build
exit=0
```

The component does not render without `VERCEL_ENV=production`; chunk absence is
not checked, per the supervisor's waiver.

Font files, all latin and byte-identical to the pre-change build:

``` text
src/lib/fonts/instrument-sans-latin.woff2          29904  6219bc4bfdfc5d9b...
src/lib/fonts/instrument-serif-latin.woff2         15040  60c06664b5a95c7d...
src/lib/fonts/instrument-serif-italic-latin.woff2  15684  6ee678c33f388dd7...
src/lib/fonts/jetbrains-mono-latin.woff2           31340  2c32b9b3ee358c11...
```

Gate and source checks:

``` sh
$ grep -R "next/font/google" src/
(no output)

$ grep -R "fonts.gstatic.com" out/_next/static
(no output)

$ git diff --stat src/
 src/app/layout.tsx       |  6 +++++
 src/lib/landing-fonts.ts | 64 ++++++++++++++++++++++++++++++++++++++++------------
 2 files changed, 55 insertions(+), 15 deletions(-)
```

`@vercel/analytics@2.0.1`, `@vercel/speed-insights@2.1.1`.

## Files changed

- `src/app/layout.tsx`: two imports, `analyticsEnabled`, and the two components
  last in `<body>`.
- `src/lib/landing-fonts.ts`: `next/font/local` definitions with the same
  families, weights, styles, `display`, variables and exports.
- `src/lib/fonts/`: four latin woff2 files and `README.md` (new).
- `package.json`, `bun.lock`: the two analytics dependencies.
- Team docs: `handoffs/step5.md` (this file), `handoffs.md`, `log.md`.

This step did not change `README.md`, `vercel.json`, `next.config.ts`,
`project.config.ts`, `content/` or `release.json`. `README.md` was already
modified in the working tree before this step and was left alone. No commit, no
push, no deploy.

## Open questions

1. **A2 chunk absence is waived.** The analytics chunk is emitted in
   non-production builds because the components are statically imported. The
   runtime gate is the control. QA should verify in a browser that a local or
   preview build sends no `/_vercel/*` request.
2. **Fallback metrics differ by at most 0.5 percent.** The self-hosted fallback
   faces use Next's computed metrics, which differ slightly from the old
   precomputed Google metrics. This affects only the fallback before `swap`; QA
   should treat a sub-pixel fallback diff as expected, not a regression.
3. **Vercel project settings.** DevOps still needs to enable Web Analytics and
   Speed Insights on `grapheway` before the deploy. The `/_vercel/*` routes only
   exist after the next deployment.
4. **A5 to A13 are live checks.** They belong to QA and DevOps after the deploy,
   not to this step.

## Risks

- **The analytics code ships in every build.** The runtime gate is the only
  control. A future refactor that drops `VERCEL_ENV` would enable it everywhere;
  keep the gate assertion in `tests/deploy/`.
- **The four woff2 files are now the source of truth.** A family, weight or
  style change requires a new file and a new byte check against the old build.
- **Fallback metric drift is documented but real.** It is fallback-only and at
  most 0.5 percent, but a visual gate that compares the fallback frame could see
  it.
- **No live proof yet.** This handoff does not claim the scripts are served or
  that the dashboard receives data. A5 to A13 are deferred.

## Next agent

**QA Engineer.** Read `spec.md` (A1 to A18) and this handoff before touching the
build.

1. Add `tests/deploy/analytics-surface.test.mjs` for the static checks: a
   production build contains both script strings, a no-env build exits 0, the
   preview shape is unchanged (`Disallow: /`, no sitemap, `noindex, nofollow`),
   and neither `next/font/google` nor `fonts.gstatic.com` appears in the source
   or the output.
2. Do not fail the non-production build for the presence of the analytics chunk;
   the gate is runtime. Assert the absence of the rendered component and, in a
   browser, the absence of `/_vercel/*` requests.
3. After DevOps enables Web Analytics and Speed Insights on `grapheway` and
   deploys one commit, run A5 to A13 live: both script URLs return 200, the page
   requests them at runtime, no cookie and no third-party analytics host,
   preview sends nothing, and CWV does not regress.
4. Report the fallback-metric delta as a known limitation, not a font
   regression, unless the loaded face changes.
