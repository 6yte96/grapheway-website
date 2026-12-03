---
type: handoff
step: 6
agent: DevOps Engineer
status: done
next: QA Engineer
created: 2026-12-03
description: Shipped commit 24e948c to production as dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec; the domain is on it, both analytics scripts serve 200, the agent surface and seven routes are unchanged, and 4fa8940 is the rollback target.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-03T18:10:00Z
---

# Step 6: Ship the measurement slice

## Goal

Take the approved analytics and self-hosted font release from the working tree
to `https://grapheway.6yte96.me/`: one release commit, the Vercel features
verified on `grapheway` only, one production build, a live verification pass,
and an updated deploy record and runbook. No application feature and no copy
change.

## Inputs

- `handoffs/step5.md`, `spec.md` (A5 to A16, D1 to D7), `brief.md`
- `README.md`, `vercel.json`, `scripts/finalize-export.mjs`, `package.json`,
  `src/app/layout.tsx`, `src/lib/landing-fonts.ts`
- `operations/deployments/production.md`, `operations/runbooks/website.md`
- Vercel project `grapheway` (`prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3`), linked by
  `.vercel/project.json`; CLI 68.5.0 authenticated as `usmani391`
- Previous production: `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`4fa8940`)

## What I did

1. **Pre-commit gate.** `bun run type-check` exit 0.
   `rm -rf .next out && VERCEL_ENV=production bun run build` exit 0. Both
   `_vercel` script strings are in `out/_next/static/chunks/app/layout-*.js`.
   `out/` has the production `robots.txt` (no `Disallow: /`, one production
   sitemap line), `sitemap.xml` with 40 locs, the production canonical and no
   `noindex`. No `.env`, no `fonts.gstatic.com` in the output, and no secret
   pattern in the tree. `git status` matched the expected scope; `.next/`,
   `out/` and `.vercel/` are ignored.
2. **One release commit.** `24e948c`
   `feat: add Vercel Analytics and Speed Insights`, containing the
   analytics/font code, `package.json`, `bun.lock`, `src/lib/fonts/`,
   `README.md`, `tests/`, `docs/`, `AGENTS.md`, `.iwe/`, `.opencode/`.
3. **Features on `grapheway` only.** API read: `features.webAnalytics: true`
   with `webAnalytics.enabledAt` present. `speedInsights.id` is present; free
   Speed Insights is project-provisioned and reports once the deployed package
   sends events. `POST /speed-insights/toggle` returned `402 payment_required`
   ("Speed Insights Plus is available on pro and enterprise plans"), which is
   the Plus toggle; nothing was purchased and it was not retried.
   `grapheway-website` was not read beyond the project list and not touched.
4. **Pushed `main`.** `4fa8940..24e948c`. The Git build
   `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` went `Ready` in 32s on commit `24e948c`
   and received the `grapheway.6yte96.me` alias. No redeploy and no retry.
5. **Verified live** at 18:00Z to 18:03Z (E2, E3).
6. **Recorded** the deployment in `operations/deployments/production.md` and
   updated `operations/runbooks/website.md` for the analytics surface, the
   retired font failure mode, and the rollback re-checks.

## Decisions

1. **README font section corrected, docs only.** The tree said "the
   deterministic fix is to self-host ... until that lands". This release lands
   it, so the section now says the families are self-hosted, the build makes no
   Google Fonts request, and a family/weight change needs a new byte check. No
   product code changed for this.
2. **Commit identity fixed before the first successful push.** GitHub rejected
   `usmani3923@gmail.com` (`GH007` private email). The commit was local and
   unpublished, so I amended author and committer to the repo's existing
   `byte96 <6yte96@users.noreply.github.com>` and pushed. No published history
   was rewritten and no force-push happened.
3. **Free Speed Insights has no toggle to call.** The only toggle endpoint is
   Plus and 402s on this plan, so the enablement proof is: project has the
   `speedInsights` object, both scripts serve 200 from the production
   deployment, and the layout chunk contains both component strings.
   `hasData:false` is the documented empty state before real traffic, not a
   disabled feature.
4. **`.iwe/`, `.opencode/`, `AGENTS.md` are in the release commit.** D5 had left
   them out as a founder call; the supervisor's step 6 scope includes them.
5. **No rollback test in this step.** The rollback command is unchanged and the
   same predecessor's promote path was tested both ways at 07:32Z. A16 (promote
   predecessor, verify, promote release back) is left to QA's live gate, as the
   spec assigns it.
6. **Deployment-record docs are a local commit, not a second push.** Pushing a
   docs-only commit would trigger another production build and move the live
   deployment off the verified `24e948c` for no product value. The record and
   this handoff are committed locally and ride the next push.

## Evidence

**E1. Pre-commit gate**

``` text
$ bun run type-check
$ tsc --noEmit
TYPECHECK_EXIT=0

$ rm -rf .next out && VERCEL_ENV=production bun run build
BUILD_EXIT=0
 ✓ Compiled successfully in 7.7s
 ✓ Generating static pages (43/43)
 ✓ Exporting (2/2)

$ grep -rl "_vercel/insights/script.js" out/_next/static/chunks
out/_next/static/chunks/app/layout-3c84dbf9e1aab1d6.js
$ grep -rl "_vercel/speed-insights/script.js" out/_next/static/chunks
out/_next/static/chunks/app/layout-3c84dbf9e1aab1d6.js
$ grep -R "fonts.gstatic.com" out/_next/static
(none)
$ grep -c "<loc>" out/sitemap.xml
40
```

**E2. Deployment**

``` text
$ git log --oneline -1 origin/main
24e948c feat: add Vercel Analytics and Speed Insights

$ npx vercel ls grapheway
  Age   Deployment                                             Status   Environment  Duration
  6m    https://grapheway-pwy9pfmk1-...vercel.app              ● Ready  Production   32s
  11h   https://grapheway-jj5798aeq-...vercel.app              ● Ready  Production   36s

$ vercel API /v13/deployments/grapheway-pwy9pfmk1...
id=dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec  readyState=READY  target=production
sha=24e948cd76b74a43c3549b60b346dd4d1699dae0  ready=2026-12-03T17:58:25Z
alias includes grapheway.6yte96.me

$ npx vercel alias ls
grapheway-pwy9pfmk1-usmani391s-projects.vercel.app -> grapheway.6yte96.me
```

**E3. Live surface**

``` text
/.well-known/agent       200 application/json; charset=utf-8 1220
/.well-known/agent.json  200 application/json; charset=utf-8 1220
sha256 (both + public/.well-known/agent.json)
452ff0d2d0f6b06b70e516125a61cac2a19c04d916f4f9cf3e44ad9992b85045

/_vercel/insights/script.js        200 application/javascript; charset=utf-8 4518
/_vercel/speed-insights/script.js  200 application/javascript; charset=utf-8 20277

200 /  200 /docs/  200 /readiness/  200 /adopters/  200 /releases/
200 /blog/  200 /setup/      404 /definitely-not-a-page/
/robots.txt 200 text/plain 746 B, no "Disallow: /", production sitemap line
/sitemap.xml 200 application/xml 7402 B, 40 locs
/agents.json 200 application/json 1130 B
/llms.txt 200 text/plain 3226 B
/version.json 200 application/json 312 B, version 0.3.2
/ canonical https://grapheway.6yte96.me/  og:url same  noindex count 0

set-cookie on /: 0   set-cookie on scripts: 0   www-authenticate: 0
deployed layout-3a4eb38375d79d45.js contains both script strings
```

**E4. Features**

``` text
grapheway:         features.webAnalytics=true, webAnalytics.enabledAt present,
                   speedInsights={id present, hasData:false}
grapheway-website: untouched
POST /speed-insights/toggle -> 402 {"code":"payment_required",
  "message":"Speed Insights Plus is available on pro and enterprise plans"}
```

## Files changed

- Release commit `24e948c`: `src/app/layout.tsx`, `src/lib/landing-fonts.ts`,
  `src/lib/fonts/` (four woff2 and `README.md`), `package.json`, `bun.lock`,
  `README.md`, `tests/deploy/agent-surface.test.mjs`, `AGENTS.md`, `.iwe/`,
  `.opencode/`, and `docs/team/`.
- Post-deploy docs: `operations/deployments/production.md`,
  `operations/runbooks/website.md`, `handoffs/step6.md`, `handoffs.md`,
  `log.md`.
- Not changed: `vercel.json`, `next.config.ts`, `project.config.ts`, `content/`,
  `release.json`, `src/data/release.json`, the domain and DNS.

## Open questions

1. **Dashboard data (A7, A8).** Web Analytics page views should appear within 15
   minutes of a real visit; Speed Insights CWV can take up to 24 hours. No fake
   traffic was generated. QA should read both and record the read time.
2. **Rollback of this release (A16).** The predecessor is `Ready` and promotable
   by the unchanged command, but I did not move production to test it in this
   step. QA should promote `jj5798aeq`, confirm the scripts stop and
   P4/P5/P9/P11 still pass, then promote `pwy9pfmk1` back.
3. **Runtime injection (A6).** `curl` proves the script URLs serve; it does not
   prove the hydrated page requests them. QA's browser pass is still the proof.
4. **Preview silence (A14).** The preview still needs a browser/network proof
   that no `/_vercel/*` request fires.

## Risks

- **The analytics components ship in every build.** Only `VERCEL_ENV` prevents
  rendering. A refactor that drops the gate would enable analytics on preview
  and local builds; keep the gate assertion in `tests/deploy/`.
- **Free Speed Insights is quota-bound.** 10,000 events per team per 30 days. If
  traffic exceeds it, the answer is `sampleRate`, not Plus; a plan change is a
  new founder decision.
- **Font files are now the source of truth.** Families, weights and styles are
  defined by four woff2 files in `src/lib/fonts/`; a change needs a new file and
  a byte/visual check.
- **Docs are one local commit ahead of origin.** Production is exactly
  `24e948c`; the deployment record and handoff are committed locally and will
  push with the next change. If the repo must be clean on GitHub immediately,
  push the docs commit and expect one harmless rebuild.

## Next agent

**QA Engineer.** Read `spec.md` (A5 to A16 and A18), this handoff, and
`operations/deployments/production.md`. The live deployment is `24e948c` /
`dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec`.

1. Add `tests/deploy/analytics-surface.test.mjs` for the static checks (A1 to
   A3, A10, preview shape) and assert the `VERCEL_ENV` gate.
2. Run A5 to A13 live against `https://grapheway.6yte96.me/`: the script URLs
   already pass (E3); prove runtime injection (A6), no cookies, no third-party
   analytics, no consent banner, no console error, CWV not regressed.
3. Read the dashboard for A7 and A8 and record the read time; do not report a
   fail before 24 hours for CWV.
4. Run A16: promote `grapheway-jj5798aeq-usmani391s-projects.vercel.app`, verify
   the scripts stop and P4/P5/P9/P11 pass, then promote
   `grapheway-pwy9pfmk1-usmani391s-projects.vercel.app` back and re-verify.
5. If the gate is green, return SHIP to 6yte96 and Product Designer for the
   release note.
