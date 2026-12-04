---
type: handoff
step: 17
agent: DevOps Engineer
status: blocked
next: SEO Engineer
created: 2026-12-04
description: Deployed the 0.4.0 release page and site version to production as 06981ae (dpl_4U9gU3pRHTvDBYf3oxiSWnevikKX). Content, list, sitemap, version surfaces and LIVE_TRUTH all pass, but the canonical /releases/0.4.0/ URL 308s to the slashless form, so one release check fails and a URL-form decision is needed before the ship announcement.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-04T05:05:00Z
---

# Step 17: deploy the 0.4.0 release page

## Goal

Push the 0.4.0 release page and the site version bump to production, verify the
detail page, the list row, the sitemap and every version surface on the live
domain, run the live truth regression, record the deployment and the rollback
target, and report any check that does not pass.

## Inputs

- `docs/team/handoffs/step16.md` (QA SHIP, 16/16 live, version surfaces) and
  steps 14 and 15.
- `docs/team/operations/deployments/production.md` and
  `operations/runbooks/website.md`.
- Working tree with `content/releases/0.4.0.md`, the 0.4.0 page, the list page,
  `subpage.css`, `releases.ts`, `release.json`, the version bump and the tests.
- Prior production `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec` (`grapheway-pwy9pfmk1`),
  commit `24e948c`, site 0.3.2, as the rollback target.

## What I did

1. **Gate before commit.** `bun run type-check` exit 0. `bun run build` printed
   `release check: npm matches release.json (0.4.0)`, `sitemap: 41 URLs`, 44/44
   static pages, Exporting 2/2. Inspected the export: detail band `Released` /
   `December 4, 2026` / `PLATFORM`, zero `Unreleased`, `Target 2026-12-05`,
   `Until the cut`; list row 0 `v0.4.0 December 4, 2026 PLATFORM` with
   `/releases/0.4.0/`; 11 rows, 0 upcoming; sitemap 41 locs including the
   release URL; four version files at 0.4.0, JSON-LD `softwareVersion` 0.4.0.
   `node --test tests/deploy/` 28 pass, 0 fail, 26 skipped.
2. **Committed the slice** as `feat: release 0.4.0 page and site version`,
   staging only the release files and team docs for steps 7 to 16. Left out the
   stray `RELEASE_NOTES.md` and the unrelated `docs/team/AGENTS.md` diff, which
   stay uncommitted.
3. **Push blocked by GitHub email privacy (GH007).** The repo-local and global
   git identity was `code6yte <usmani3923@gmail.com>`, a private address; every
   earlier commit used `byte96 <6yte96@users.noreply.github.com>`. Rather than
   amend, I reset the single unpushed commit softly and re-committed the
   identical tree with the repository identity, then set
   `git config --local user.email` to the noreply address. Tree hash before and
   after is the same (`b75b598`), message unchanged. Final commit `06981ae`. No
   history was rewritten and no force-push was used.
4. **Pushed `main`** (`24e948c..06981ae`, carrying `8ba8c3b`). Vercel Git build
   `grapheway-4kqxgogqy` reached `Ready` in 33s as
   `dpl_4U9gU3pRHTvDBYf3oxiSWnevikKX`; the alias `grapheway.6yte96.me` moved to
   it.
5. **Verified live.** Detail page, list, sitemap, version surfaces, agent card
   hash, analytics scripts, routes, headers, JSON-LD, landing stamp and T12 all
   pass. The sitemap sweep found one non-200: `/releases/0.4.0/` returns `308`
   to `/releases/0.4.0`, which returns `200`.
6. **Diagnosed the redirect as host routing, not the page.** Vercel reads the
   last segment `0.4.0` as a file name with extension `.0` and strips the
   trailing slash before the static handler. `trailingSlash: true` in
   `vercel.json` and `next.config.ts` does not override it. `/sitemap.xml/` and
   `/version.json/` behave the same. The canonical tag, `og:url`, sitemap entry
   and list link therefore point at a URL that redirects.
7. **Kept 0.4.0 live instead of rolling back.** The rollback target serves site
   version 0.3.2 while npm, GitHub and the demo serve 0.4.0, which is the P1
   truth drift steps 13 to 16 closed; rolling back would trade a canonical
   redirect for a known P1. The mandate not to leave production on a *broken*
   page is met: the page and all truth surfaces are correct, reachable in one
   308 hop.
8. **Recorded** the deployment in `operations/deployments/production.md`, added
   the version and release checks plus the dotted-path rule to the runbook,
   filed P1 `bugs/release-url-trailing-slash-308.md`, corrected the step 16 P3
   note on redirect direction, and closed the docs.

## Decisions

- **Deploy, do not roll back, on the 308.** A canonical redirect is an SEO
  defect with a config fix; the rollback target has a truth defect with no page.
  The release stays live and the ship announcement waits for the URL decision.
- **The release URL form is not mine to choose.** The fix is a `vercel.json`
  rewrite or an SEO/Architect URL decision (`/releases/v0.4.0/`), both outside
  this step's edit scope. Handed to SEO Engineer with three concrete options.
- **Re-commit rather than amend.** The push could not succeed with the private
  author address. A soft reset plus re-commit of the same tree keeps the
  published content identical to what QA gated and keeps the commit message.
- **Fix the identity at repo scope only.** The global git identity is still the
  private address; changing it would affect every other project on this machine.
- **P1, not P3.** The redirecting URL is the canonical of a new indexable page
  and is listed in the sitemap. The earlier P3 assumed the opposite redirect
  direction; that analysis is corrected, not deleted.
- **Stage the team docs with the release.** Steps 7 to 16 shipped as
  documentation in the same commit, as instructed; the stray release-notes work
  from the other session stays out.

## Evidence

Pre-deploy gate:

``` text
$ bun run type-check
TYPECHECK_EXIT=0

$ bun run build
release check: npm matches release.json (0.4.0)
sitemap: 41 URLs
✓ Generating static pages (44/44)
✓ Exporting (2/2)

$ find out -name '*.html' | wc -l        -> 44
$ grep -o '<loc>' out/sitemap.xml | wc -l -> 41

$ node --test tests/deploy/
ℹ tests 54  ℹ pass 28  ℹ fail 0  ℹ skipped 26
```

Commit and deploy:

``` text
commit 06981ae7a7e226368f5ae20abb3c98210cc1ef29
       feat: release 0.4.0 page and site version
       tree b75b598 (identical before and after the identity re-commit)
push   24e948c..06981ae  main -> main

dpl_4U9gU3pRHTvDBYf3oxiSWnevikKX  grapheway-4kqxgogqy
Ready, production, 33s, created 2026-12-04T04:29:14Z
alias grapheway.6yte96.me -> grapheway-4kqxgogqy-usmani391s-projects.vercel.app
```

Live checks:

``` text
/releases/0.4.0        200 text/html 53730 B
  Released 1, December 4, 2026 1, PLATFORM 1
  Unreleased 0, Target 2026-12-05 0, Until the cut 0
  canonical + og:url https://grapheway.6yte96.me/releases/0.4.0/
  softwareVersion 0.4.0, datePublished 2026-12-04, no noindex
  h1 0.4.0: open the graph, budget the host

/releases/             200, 11 rows, 0 upcoming, 0 Unreleased
  0: v0.4.0 December 4, 2026 PLATFORM  /releases/0.4.0/
  1..10 unchanged (v0.3.2 Dec 3 ... v0.1.0 Aug 27)

/sitemap.xml           200 application/xml, 41 locs,
  https://grapheway.6yte96.me/releases/0.4.0/ present

/version.json 200  version 0.4.0 tag v0.4.0
/agents.json 200  version 0.4.0
/.well-known/agent 200  version 0.4.0  1220 B
/.well-known/agent.json 200  version 0.4.0  1220 B
sha256 live == repo == 65608dc210da16b4102611c86d2d5eb40ba0c89b9976e09594f81f66588745fa

landing  "Verified against packages/grapheway at v0.4.0."
/_vercel/insights/script.js       200 application/javascript 4518 B
/_vercel/speed-insights/script.js 200 application/javascript 20277 B
no set-cookie, no www-authenticate on / or either script

routes 200: / /docs/ /setup/ /readiness/ /adopters/ /releases/ /blog/
  /blog/website-mcp-server/ /blog/llms-txt-live-graph/
  /readiness/docs-stripe-com/ /readiness/prisma-io/ /robots.txt /llms.txt
  /adopters.json ; unknown path 404

sitemap sweep 41/41: 40 x 200, 1 x 308 ->
  https://grapheway.6yte96.me/releases/0.4.0
```

The failing check:

``` text
$ curl -sSI https://grapheway.6yte96.me/releases/0.4.0/
HTTP/2 308
location: /releases/0.4.0
refresh: 0;url=/releases/0.4.0

$ curl -sS -o /dev/null -w '%{http_code}\n' https://grapheway.6yte96.me/releases/0.4.0
200

same rule: /sitemap.xml/ -> /sitemap.xml, /version.json/ -> /version.json
```

Live truth against the live-domain bytes (mirror of the deployed HTML, sitemap
and version files):

``` text
$ REPO_DIR=/tmp/opencode/gw-live OUT_DIR=out LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs
✔ T1 ... ✔ T11
✔ T12 live truth: the page status matches npm, GitHub and the demo (2142ms)
ℹ tests 16  ℹ pass 16  ℹ fail 0  ℹ skipped 0
```

Docs gate:

``` text
$ /home/byte/Area_51/agents/verify-handoff.sh "handoffs/step17"
HANDOFF OK: handoffs/step17
```

## Files changed

- `docs/team/operations/deployments/production.md`: new current deployment, live
  checks, known issue, rollback target and the promote command.
- `docs/team/operations/runbooks/website.md`: pre-deploy gate, version/release
  verification, live-mirror run, and the dotted-segment trailing-slash rule.
- `docs/team/bugs/release-url-trailing-slash-308.md` (new, P1).
- `docs/team/bugs/release-list-trailing-slash-link.md`: correction note.
- `docs/team/bugs.md`: P1 added to Open, P3 annotated.
- `docs/team/handoffs/step17.md` (new), `docs/team/handoffs.md` (linked),
  `docs/team/log.md` (one line).

Deployed tree (commit `06981ae`): `content/releases/0.4.0.md`,
`src/app/releases/0.4.0/page.tsx`, `src/app/releases/page.tsx`,
`src/app/subpage.css`, `src/data/releases.ts`, `src/data/release.json`,
`project.config.ts`, `README.md`, `scripts/generate-sitemap.mjs`,
`public/version.json`, `public/agents.json`, `public/.well-known/agent`,
`public/.well-known/agent.json`, `public/sitemap.xml`, `tests/deploy/`, and
`docs/team/` steps 7 to 16.

Not touched: `vercel.json`, `next.config.ts`, content/copy/page code outside the
release page, tests, domain or DNS. `RELEASE_NOTES.md` and the
`docs/team/AGENTS.md` diff remain uncommitted.

## Open questions

- Which URL form is canonical for release pages: keep `/releases/0.4.0/` and add
  a `vercel.json` rewrite, drop the slash for this route, or move to
  `/releases/v0.4.0/`? SEO Engineer decides; DevOps applies it and redeploys.
- Does the ship announcement wait for that fix? Current recommendation: yes,
  because the sitemap and canonical list a redirecting URL.

## Risks

- **One release check is degraded.** `/releases/0.4.0/` returns `308`, not
  `200`. The page is `200` at the slashless URL with correct content, and the
  sitemap sweep shows no other non-200. Search Console will likely report "Page
  with redirect" for the canonical until the form is fixed.
- **Rollback would re-open the truth drift.** `grapheway-pwy9pfmk1` serves site
  0.3.2 against npm and GitHub 0.4.0. Use it only for a real 0.4.0 build fault.
- **Git identity.** The global `user.email` is still a private address, so a
  future commit made without the repo-local override will be rejected again by
  GitHub. The repo-local value is now the noreply address.
- **The pre-deploy static suite cannot see host routing.** T6b resolves files in
  the export; no test asserts that the canonical URL is `200` with no redirect.
  QA should add that live assertion.
- **The build regenerates version files.** A future `bun run build` rewrites the
  four version surfaces and the sitemap from `release.json`; commit them or the
  tree drifts.

## Next agent

**SEO Engineer.** Decide the canonical release URL form and the redirect policy
for `/releases/<semver>/`, then hand the routing change to DevOps. The page
content, list row, sitemap count and every version surface are already correct
and live; the only defect is that the canonical URL redirects. Do not treat the
deploy as failed: production is on 0.4.0 and the truthful content is served.
