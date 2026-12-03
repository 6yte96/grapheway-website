# Log

Dated history of shipped work, releases, and material decisions. Newest first.

## 2026-12-03

- Step 6 (DevOps Engineer): shipped `24e948c` to production as
  `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (`grapheway-pwy9pfmk1`) with a Git build,
  `Ready` in 32s, and moved `grapheway.6yte96.me` to it. Web Analytics is
  enabled; free Speed Insights is provisioned and the Plus toggle correctly
  402s, so nothing was purchased. Both `_vercel` scripts return
  `200 application/javascript` (4518 and 20277 bytes), the agent surface keeps
  body hash `452ff0d2…5045`, the seven routes are `200`, unknown is `404`, and
  robots, sitemap (40 locs), canonical and version `0.3.2` are unchanged. No
  `set-cookie`, no `www-authenticate`. Rollback target: `4fa8940` /
  `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt`; A16 stays with QA. Next: QA Engineer.
- Step 5 (Frontend Designer): self-hosted Instrument Sans, Instrument Serif and
  JetBrains Mono with `next/font/local` using byte-identical latin woff2, and
  added `@vercel/analytics@2.0.1` and `@vercel/speed-insights@2.1.1` behind the
  `VERCEL_ENV === "production"` gate. The production build exits 0 and both
  script strings are in the layout chunk; the no-env build exits 0. A2 chunk
  absence is waived; the runtime gate is the control. Next: QA Engineer.
- Step 4 (Product Designer): specified the measurement slice. Vercel Web
  Analytics and Speed Insights on `grapheway` only, gated at build time by
  `VERCEL_ENV === "production"` because `mode="production"` cannot separate
  preview from production. No cookies, no consent banner, no PII, no third-party
  tracker. Font self-host is a prerequisite of the same commit, with an
  output-identical gate, so the release build has no network dependency. 18
  acceptance checks, six states, rollback by promote. Next: Frontend Designer.
- Step 3 (QA Engineer): gated the production recovery. P1 to P12 pass live from
  fresh requests; `/.well-known/agent` and `.json` are `200`
  `application/json; charset=utf-8` with one body hash (`452ff0d2…5045`).
  Attribution confirmed by API: `dpl_8uQboHX1`, `READY`, `4fa8940`, alias on
  `grapheway.6yte96.me`. Rollback was re-tested (`gm5mzt1d9`, pre-fix
  `octet-stream` + `.json` 404) and the recovered build restored in 4s. Font
  flake triaged P2 (contained, workaround redeploy; not reproduced 0/45 today vs
  DevOps 18/45). Opened P2 README clean-clone and P3 trailing-slash tickets. No
  open P0/P1. Verdict SHIP. Next: SEO Engineer.
- Step 2 (DevOps Engineer): production moved to a cold `Ready` build of
  `4fa8940` (`dpl_8uQboHX1`, `grapheway-jj5798aeq`) via redeploy of the failed
  deployment. `/.well-known/agent` and `/.well-known/agent.json` are both `200`
  `application/json; charset=utf-8`; P1 to P12 pass with raw output. Rollback to
  `gm5mzt1d9` was promoted, reproduced the defect, and was promoted back in 3s.
  Root cause of the build failure is a Google Fonts legacy URL variant hitting
  Next's loader regex, reproduced 18/45 times; self-hosting fonts is an open
  frontend follow-up. README deploy path and the `.vercel` link now name
  `grapheway`. Next: QA Engineer.
- Ecosystem initialized and verified for `grapheway-website`
  (grapheway-website).
- Product facts filled from the repo; live domain confirmed on Vercel.
- Boot check found P1: production serves a stale deployment,
  `/.well-known/agent` as `application/octet-stream`, and the latest production
  build failed in `next/font/google`. The preview build is correct.
- Step 1 (Product Designer): brief and spec written for the production recovery
  slice. Traced both defects to `4fa8940` not being deployed (finalize-export,
  agent.json, vercel.json headers all landed there), so the fix is a deploy plus
  build determinism, not a patch. Twelve production checks defined. Next: DevOps
  Engineer.

## 2026-11-30

- Team workspace initialized.
