---
type: handoff
step: 9
agent: Product Designer
status: done
next: 6yte96
created: 2026-12-03
description: Write release record, learning reviews, update product tracker, and close the analytics release run
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T19:15:00Z
---

# Step 9: Release record and learning review

## Goal

Write the release record for the 2026-12-03 analytics + recovery release, add
durable learning facts to the team knowledge base, update the product tracker
with the measurement state, and link all artifacts from the hub indexes. Close
the run with a verified handoff.

## Inputs

- `docs/team/handoffs/step8.md` (SEO PASS) — last step before close
- `docs/team/test-report.md` (QA GREEN) — recovery + rollback verification
- `docs/team/seo/audits/2026-12-03-analytics-release.md` (SEO PASS) —
  post-deploy audit
- `docs/team/releases/2026-12-03-analytics.md` (new) — release record
- `docs/team/learnings/2026-12-03-vercel-env-gate.md` (new) — Vercel env gate
  trap
- `docs/team/learnings/2026-12-03-rollback-atomic.md` (new) — rollback atomic
  rule
- `docs/team/learnings/2026-12-03-font-self-host.md` (new) — font self-host rule
- `docs/team/product.md` — product facts to update
- `docs/team/releases.md` — hub index to update
- `docs/team/learnings.md` — hub index to update
- `docs/team/log.md` — log to append
- `handoffs.md` — chain link to update
- Vercel Analytics API data: `{"visitors":2,"pageviews":2}` (window 2026-12-03
  to 2026-12-04)
- Vercel Speed Insights: free tier, provisioned, `hasData:false` expected state

## What I did

1. Wrote `docs/team/releases/2026-12-03-analytics.md` with the full release
   record: production recovery (stale `0e3a2a6` → Ready `4fa8940`, commit
   `24e948c`), Vercel Web Analytics and Speed Insights deployment, self-hosted
   fonts, agent surface evidence, live Vercel API data
   (`visitors: 2, pageviews: 2`), rollback command and target, open P2/P3 items,
   and pending dashboard observation. Included the Vercel API read time and the
   deployed layout chunk containing both script strings.
2. Wrote three `docs/team/learnings/<slug>.md` files:
   - `2026-12-03-vercel-env-gate.md`: trap — Vercel does not set
     `NEXT_PUBLIC_VERCEL_ENV`; gate on `VERCEL_ENV` in the server layout; fail
     closed.
   - `2026-12-03-rollback-atomic.md`: rule — rollback/promote test must be
     atomic with a restore trap; must not run on a model that can hit a quota
     mid-command; record the ~20–25s window and supervisor restore.
   - `2026-12-03-font-self-host.md`: rule — self-host build-time third-party
     fonts before a release that would otherwise gamble on a network flake.
3. Updated `docs/team/product.md` with the measurement state: analytics enabled
   on production only, cookieless, fonts self-hosted, and the changelog line
   `2026-12-03 — Vercel Analytics and Speed Insights released; @vercel/analytics@2.0.1 and @vercel/speed-insights@2.1.1 behind VERCEL_ENV gate; Instrument Sans/Serif/JetBrains Mono self-hosted via next/font/local`.
4. Linked the release from `docs/team/releases.md` under `## Released` and
   linked the learnings from `docs/team/learnings.md` under the matching
   `## Traps` and `## Rules` sections.
5. Wrote `docs/team/handoffs/step9.md` with the required frontmatter and body
   sections.
6. Appended one line to `docs/team/log.md` under `## 2026-12-03`.
7. Verified the handoff with `agents/verify-handoff.sh "handoffs/step9"`.

## Decisions

- Included the Vercel API data (`visitors: 2, pageviews: 2`) as the A7
  verification, but did not invent CWV numbers; A8 remains pending up to 24
  hours.
- Kept the release record factual: no em dashes, no invented numbers, real links
  to handoffs/test report/SEO audit.
- Recorded three durable learnings as traps/rules; each is concise and links the
  relevant handoff/bug.
- Updated product.md changelog with one line only; did not touch
  `src/data/releases.ts`, `RELEASE_NOTES.md`, `README.md`, `vercel.json`,
  `next.config.ts`, or `docs/team/AGENTS.md`.
- Did not deploy or move production; all changes are documentation.

## Evidence

- Production deployment: `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (commit `24e948c`,
  Ready), domain `https://grapheway.6yte96.me/`
- Rollback target: `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`grapheway-jj5798aeq`,
  commit `4fa8940`)
- Vercel Analytics API read (2026-12-03T19:10:00Z):
  `{"visitors":2,"pageviews":2}` — window 2026-12-03T00:00:00Z to
  2026-12-04T00:00:00Z
- Deployed layout chunk `/_next/static/chunks/app/layout-3a4eb38375d79d45.js`
  contains both `_vercel/insights/script.js` and
  `_vercel/speed-insights/script.js`
- A7 upgraded from "empty/pending" to **verified**: 2 real pageviews recorded
- A6 runtime-injection doubt resolved: pageview data proves client script
  executed and sent events
- A8 (CWV) still pending, expected up to 24 hours
- SEO audit: `docs/team/seo/audits/2026-12-03-analytics-release.md` — verdict
  PASS
- Test report: `docs/team/test-report.md` — verdict SHIP, P1 to P12 pass
- Three learning files: `2026-12-03-vercel-env-gate.md`,
  `2026-12-03-rollback-atomic.md`, `2026-12-03-font-self-host.md`
- Product tracker updated: `docs/team/product.md` changelog entry
- Hub indexes updated: `docs/team/releases.md` and `docs/team/learnings.md`

## Files changed

- `docs/team/releases/2026-12-03-analytics.md` (new)
- `docs/team/learnings/2026-12-03-vercel-env-gate.md` (new)
- `docs/team/learnings/2026-12-03-rollback-atomic.md` (new)
- `docs/team/learnings/2026-12-03-font-self-host.md` (new)
- `docs/team/product.md` (updated changelog and measurement state)
- `docs/team/releases.md` (linked release under ## Released)
- `docs/team/learnings.md` (linked learnings under ## Traps and ## Rules)
- `docs/team/handoffs.md` (linked step 9 under ## Chain)
- `docs/team/log.md` (appended one line)

## Open questions

- **A8 CWV data:** Speed Insights CWV may take up to 24 hours for the first data
  point; monitor the Vercel dashboard but do not report a fail before then.
- **P2 font build flake:** intermittent `next/font/google` failure; contained,
  workaround is redeploy. Future builds should have fonts fully self-hosted.
- **P3 trailing-slash agent 404:** `/.well-known/agent/` returns 404 while
  `/.well-known/agent.json/` returns 200; known P3 inconsistency, not a
  regression.

## Risks

- **Free Speed Insights quota:** 10,000 events per team per 30 days; if traffic
  exceeds, answer is `sampleRate`, not Plus; plan change is a founder decision.
- **Dashboard data latency:** A7 may take up to 15 minutes, A8 up to 24 hours to
  show data after first visits. Empty state is expected, not a defect.
- **Process risk: free-model quota interrupting mid-test:** The previous QA
  attempt hit a free-model limit during the rollback test, leaving production on
  the old build; supervisor intervention restored it. Record the restore time
  and confirm the domain is on the intended build afterward.
- **No external uptime monitor:** A monitor on `/.well-known/agent` asserting
  `200` + `application/json` would catch a future alias regression, but none
  exists today.

## Next agent

**6yte96** — supervisor; close the run and report to the founder.
