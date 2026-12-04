# Log

Dated history of shipped work, releases, and material decisions. Newest first.

## 2026-12-04

- Step 12 (Frontend Designer): UI polish pass on the 0.4.0 release detail and
  releases list: header hierarchy, typography, spacing, status treatment,
  no-dash headings, and 320 to 1920 responsive checks. Next: QA Engineer.

## 2026-12-03

- Step 6 (DevOps Engineer): shipped `24e948c` to production as
- Step 9 (Product Designer): wrote release record, learning reviews, updated
  product tracker, and closed the analytics release run.

## 2026-11-30

`dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (`grapheway-pwy9pfmk1`) with a Git build,
`Ready` in 32s, and moved `grapheway.6yte96.me` to it. Web Analytics is enabled;
free Speed Insights is provisioned and the Plus toggle correctly 402s, so
nothing was purchased. Both `_vercel` scripts return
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

- Team workspace initialized. Step 7 (QA Engineer): analytics release live gate;
  A5/A6/A9/A13 pass, verdict GREEN, rollback risk recorded; next: SEO Engineer
  2026-12-03: SEO Engineer: post-deploy analytics release audit - PASS
- Step 10 (Product Designer): added the 0.4.0 unreleased release note page to
  the website with proper header, route, data shape, and SEO. Detail page at
  /releases/0.4.0/, updated releases list entry, sitemap entry, and handoff.
  - Step 11 (Frontend Designer): implemented the 0.4.0 release page with proper
    header, data shape, detail page at /releases/0.4.0/, updated releases list
    entry, sitemap entry, and handoff.
- Step 13 (QA Engineer): gated the 0.4.0 release page export - build, header,
  links, list, SEO, sitemap and layout pass; page status contradicts
  npm/GitHub/demo (all 0.4.0) - NO-SHIP, P1 open, next: 6yte96
- Step 14 (Product Designer): founder released 0.4.0 - marked the 0.4.0 note
  released 2026-12-04, replaced the cut copy with the live demo/viewer links,
  linked the GitHub tag, set the list row to released and bumped release.json to
  0.4.0; version.json, agents.json and the agent card regenerate to 0.4.0. Next:
  Frontend Designer
- Step 15 (Frontend Designer): finished the 0.4.0 released state in the page
  code - detail band reads Released / Date December 4, 2026 / PLATFORM from
  releases.ts, list row shows the date with no upcoming modifier, row link keeps
  the canonical /releases/0.4.0/ slash, JSON-LD has datePublished. Build green
  (44 pages, 41 sitemap URLs), T12 LIVE_TRUTH passes; five stale test assertions
  for QA. Next: QA Engineer
- Step 16 (QA Engineer): re-gated the 0.4.0 released page - updated the five
  stale assertions, proved Released / December 4, 2026 / PLATFORM on the detail
  band, the normal list row with /releases/0.4.0/, and every version surface at
  0.4.0; LIVE_TRUTH T12 passes 16/16, full suite 28/28 static and 29/29 live.
  SHIP, no open P0/P1; closed the 0.4.0 status P1 and the list-slash P3, filed a
  P2 for the stale 170 landing test count. Next: DevOps Engineer
- Step 17 (DevOps Engineer): deployed the 0.4.0 release page and site version to
  production as 06981ae (dpl_4U9gU3pRHTvDBYf3oxiSWnevikKX). Detail page,
  released list row, 41-URL sitemap, four version surfaces, agent card hash,
  analytics and LIVE_TRUTH 16/16 all pass. One check fails: the canonical
  /releases/0.4.0/ returns 308 to /releases/0.4.0 because Vercel reads the
  dotted segment as a file extension, so the canonical and sitemap point at a
  redirect. P1 filed; kept 0.4.0 live rather than roll back to the 0.3.2 truth
  drift. Blocked on the release URL form. Next: SEO Engineer
- Step 18 (Frontend Designer): fixed the 0.4.0 release URL form to the served
  slashless `/releases/0.4.0`, updated canonical/OG/JSON-LD/sitemap/list links,
  added Release notes to the primary nav, and deployed `8d70008` as
  `dpl_MsSb9QHNULpkWsTfwy4ohLg4eWU4`. LIVE_TRUTH 16/16.
- Step 19 (Frontend Designer): implemented the landing UI/UX audit - one 1140px
  axis, surface tokens, stacked section 3/4 eyebrows, sans section 3/4 headings,
  centered section 2 statement with split cards, stats typography, feature card
  grid, terminal copy, mid-page grid. Fixed the founder's section 2 block
  alignment (700px lede centered under the 980px heading). Built and
  screenshotted; no deploy yet.
