---
type: incident
created: 2026-12-03
description: Production served a pre-4fa8940 build for ~35 minutes after the 06:53 production build failed in next/font/google.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-03T12:45:00Z
---

# 2026-12-03: stale production and wrong agent MIME

## Impact

`https://grapheway.6yte96.me/` was up, but served a build of `0e3a2a6` instead
of `main` at `4fa8940`. For agents that is a real defect, not a version lag:

- `/.well-known/agent` → `200` with `application/octet-stream`, plus
  `content-disposition: inline; filename="agent"`.
- `/.well-known/agent.json` → `404`.

Human visitors saw no outage. No data, no auth, no write path involved.

## Timeline (UTC)

- 06:41 `0e3a2a6` (`grapheway-gm5mzt1d9`) deploys `Ready` to production.
- 06:53 Production build of `4fa8940` (`grapheway-qr5it6xoa`) fails after 15s.
  Alias does not move; `gm5mzt1d9` keeps serving.
- 06:57 A separate preview project (`grapheway-website`) builds `4fa8940`
  `Ready`, which made the deploy look fixed.
- ~07:10 Boot check finds the stale domain and the wrong MIME.
- 07:28 DevOps diagnoses and redeploys the failed deployment cold:
  `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`grapheway-jj5798aeq`), `Ready` in 36s,
  alias moves.
- 07:30 P1 to P12 pass on the domain.
- 07:32 Rollback to `gm5mzt1d9` tested (4s, defects reproduce), recovered build
  promoted back (3s), P4/P5 green again.

## Root cause

Two layers.

1. **Trigger:** Google Fonts served a legacy CSS response for some builds, with
   `src: url(https://fonts.gstatic.com/l/font?kit=...)` instead of a `.woff2`
   file URL. `next/font`'s Google loader (Next 15.5.29, `google/loader.js:122`)
   does `/\.(woff|woff2|eot|ttf|otf)$/.exec(url)[1]` without a null check and
   throws `TypeError: Cannot read properties of null (reading '1')`. Reproduced
   from outside Vercel: 18 of 45 CSS fetches over three families returned the
   legacy form.
2. **Why it looked like a bad commit:** the two Vercel projects split the
   evidence. The preview project built with a restored build cache, so the font
   loader may not have run at all; the production build had no cache
   (`Skipping build cache, deployment was triggered without cache`). Same
   commit, opposite results.

Node was not a factor: both projects run Node 26.x and the failing line is a
regex, not a runtime API.

## Resolution

Redeploy of the exact failed deployment in the production environment, which
rebuilt `4fa8940` cold and passed. No code change, no config change, no new
commit.

## Follow-ups

1. Self-host the three font families (`next/font/local`) so the build has no
   network dependency. Owner: Frontend Designer. Not done here: product code.
2. Delete or rename the `grapheway-website` Vercel project so there is one
   project per repo. Needs founder approval.
3. Add an uptime check on `/.well-known/agent` asserting `200` and
   `application/json`; the domain can be "up" while the agent surface is wrong.
   Out of scope for the recovery slice.
4. Keep the deploy target documented in one place (done: README plus
   `operations/deployments/production.md`).
