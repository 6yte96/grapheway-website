---
type: bug
severity: P2
status: open
created: 2026-12-03
description: Intermittent next/font/google build failure on a legacy Google Fonts URL; contained by the alias, workaround is a redeploy.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-03T17:05:00Z
---

# P2: `next/font/google` build fails intermittently

## Impact

A production build can fail at `next/font`, blocking the release until a
redeploy succeeds. It does not affect the live site: a failed build never moves
the alias, and the previous `Ready` deployment keeps serving. No user-facing
outage, no data or auth impact.

## Reproduction

Intermittent and environment/time dependent.

1. The failing build log (step 2 evidence):

   ```
   Failed to compile.
   src/lib/landing-fonts.ts
   An error occurred in `next/font`.
   TypeError: Cannot read properties of null (reading '1')
   at .../@next/font/dist/google/loader.js:122:78
   ```

2. The cause is in the installed toolchain, Next `15.5.29`,
   `node_modules/next/dist/compiled/@next/font/dist/google/loader.js`:

   ``` js
   const ext = /\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];
   ```

   No null check. When Google Fonts returns a legacy
   `https://fonts.gstatic.com/l/font?kit=...` CSS `src`, `exec` returns `null`
   and `[1]` throws.

3. Probe with the loader's own user agent
   (`Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36`):

   ```
   DevOps, 2026-12-03:  18 of 45 fetches returned the legacy URL
   QA,     2026-12-03:   0 of 45 fetches returned the legacy URL
   ```

   QA did not reproduce the bad response today; the rate is not deterministic.
   Both local builds (Vercel and non-Vercel) also passed on the first try.

## Expected vs actual

- Expected: a production build of a known-good commit succeeds, or fails for a
  reason in our control.
- Actual: a third-party CSS response variant can fail the build with an
  unguarded regex in the font loader.

## Why P2, not P1

P1 is a user-facing core-flow break or a silent wrong result. Here the live site
stays correct, the alias does not move (`aliasAssigned: false` on the failed
deployment), the workaround is one `vercel redeploy`, and rollback is 3 to 4
seconds (re-proven in `test-report.md`). It is a release-pipeline reliability
defect, not a production outage.

## Fix direction

Self-host the three families (`Instrument Sans`, `Instrument Serif`,
`JetBrains Mono`) with `next/font/local` or an equivalent local asset path, so
the build has no network dependency. No family, weight, style, or size change;
needs a visual diff. That is `src/lib/landing-fonts.ts` and is frontend code.

## Owner

Frontend Designer, as its own step before the next release.
