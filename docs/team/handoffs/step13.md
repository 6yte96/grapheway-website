---
type: handoff
step: 13
agent: QA Engineer
status: blocked
next: 6yte96
created: 2026-12-04
description: Gated the 0.4.0 release page static export. Build, page, links, list, SEO, sitemap and layout pass; the page says Unreleased while npm, GitHub and the demo serve 0.4.0. Verdict NO-SHIP with a P1.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-04T01:15:00Z
---

# Goal

Gate the 0.4.0 release page built in steps 10 to 12 before DevOps deploys it.
Verify the static export, the detail header and body boundary, the public links,
the list row, the sitemap and SEO, the typography, the existing surfaces, and
the release facts. Return SHIP or NO-SHIP and a bug ticket for every real issue.

# Inputs

- `docs/team/handoffs/step10.md`, `step11.md`, `step12.md`, `docs/team/spec.md`
- `content/releases/0.4.0.md`
- `src/app/releases/0.4.0/page.tsx`, `src/app/releases/page.tsx`,
  `src/data/releases.ts`, `scripts/generate-sitemap.mjs`
- `docs/team/test-report.md`, `CONTENT_RULES.md`
- Public surfaces read for truth: npm registry, GitHub releases API, the hosted
  demo agent card and `/graph`
- Headless Chromium 158 over CDP for the rendered DOM and layout

# What I did

1. Ran `bun run type-check` (exit 0) and `bun run build` (exit 0, 44 static
   pages, sitemap 41 URLs) and inspected the export.
2. Checked the detail header facts, the body start, the one-summary rule, all
   seven public sections, and the private-content boundary in the rendered DOM.
3. Checked every public link, the relative-Changelog and tag exclusions, and
   that each internal `/releases…` link resolves in `out/`.
4. Checked the list row facts and link, and that the other rows keep their dates
   and tag links.
5. Checked canonical, title, description, OG/Twitter, robots, the 41-URL
   sitemap, and that `release.json` and the JSON-LD stay at 0.3.2.
6. Measured both pages at 320, 360, 768, 1440 and 1920 px over CDP: no document
   overflow, no dash-prefixed heading, tables scroll inside focusable wrappers.
7. Read the public release surfaces. npm `latest` is 0.4.0 (published
   2026-12-03T19:27:33Z), GitHub `v0.4.0` is published (2026-12-03T19:29:46Z),
   and the demo card is 0.4.0 with `/graph` returning 200. The page says
   `Unreleased`, `Target 2026-12-05`, and that the demo serves 0.3.2 with
   `/graph` a 404.
8. Added `tests/deploy/release-page.test.mjs` with 16 checks, including an
   opt-in `LIVE_TRUTH=1` regression check. Updated the two older harnesses from
   a hardcoded 40 sitemap URLs to 41, the current contract.
9. Opened P1 `bugs/0.4.0-release-status-truth.md` and P3
   `bugs/release-list-trailing-slash-link.md`. Updated `bugs.md`,
   `test-report.md`, `handoffs.md` and `log.md`.

# Decisions

- **NO-SHIP.** The page's core claim is false on three independent public
  surfaces. That is a silent wrong result for every visitor, so it is a P1 and
  the page cannot go to production. It is not a P0: no data loss, breach,
  payment error or crash.
- **The build being green does not clear the gate.** `bun run build` exits 0
  while printing `release check: npm is newer (npm 0.4.0, release.json 0.3.2)`.
  The check is non-strict, so the contradiction ships silently.
- **Mechanical checks pass.** Header, body boundary, links, list, SEO, sitemap,
  no-dash headings, responsive layout and the existing routes are correct. The
  content is the only failing area, and it is the page's whole purpose.
- **`release.json` stays 0.3.2 for now.** QA does not edit it. If 0.4.0 is
  released, it must move to 0.4.0 with the real date; that is a product decision
  for 6yte96 and the Product Designer.
- **Status is `blocked`, not `done`.** The QA step is complete, but the chain
  must not advance to DevOps. The next action is a product decision, not a
  deploy.
- **Test ownership.** Updating the 40 to 41 sitemap count in the older harnesses
  is a test-only change; no product code, content, `release.json`, `vercel.json`
  or `next.config.ts` was touched.

# Evidence

```
$ bun run type-check
TYPECHECK_EXIT=0

$ bun run build
release check: npm is newer (npm 0.4.0, release.json 0.3.2); warning only
sitemap: 41 URLs
✓ Generating static pages (44/44)
✓ Exporting (2/2)
BUILD_EXIT=0
```

```
$ node --test tests/deploy/release-page.test.mjs
✔ T1..T11
﹣ T12 live truth # SKIP
ℹ tests 16  ℹ pass 15  ℹ fail 0  ℹ skipped 1

$ LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs
✖ T12 live truth: the page status matches npm, GitHub and the demo
  AssertionError: page says Unreleased but 0.4.0 is published:
  {"npm":true,"demo":true,"github":true}
ℹ pass 15  ℹ fail 1

$ node --test tests/deploy/
ℹ tests 54  ℹ pass 28  ℹ fail 0  ℹ skipped 26
```

```
npm latest: 0.4.0  (2026-12-03T19:27:33.558Z)
GitHub v0.4.0: published 2026-12-03T19:29:46Z, draft false, prerelease false
demo agent card: 0.4.0;  /graph?url=https://example.com -> 200
GitHub tag page: 200
page: Unreleased, Target 2026-12-05, "demo URL serves 0.3.2 and /graph is a 404"
```

Rendered page:

```
h1: 0.4.0: open the graph, budget the host
status: group "Release status" > UNRELEASED, TARGET, 2026-12-05, PLATFORM
headings: 16, dash-prefixed: 0
summary visible: 1;  body starts at "Until the cut";  summary after body: 0
sections: Added, Changed, Fixed, Security, Known issues, Upgrade, Links
private: Release record 0, QA verdict 0, Website entry 0, rollback 0,
  releases/tag/v0.4.0 0, Version 0.4.0. 0
canonical: /releases/0.4.0/; title/description/OG/Twitter present; no noindex
sitemap: 41 locs, includes /releases/0.4.0/
overflow: false at 320, 360, 768, 1440, 1920 on both pages
```

```
$ /home/byte/Area_51/agents/verify-handoff.sh "handoffs/step13"
HANDOFF OK: handoffs/step13
```

# Files changed

- `tests/deploy/release-page.test.mjs` (new)
- `tests/deploy/agent-surface.test.mjs` (sitemap count 40 to 41)
- `tests/deploy/analytics-surface.test.mjs` (sitemap count 40 to 41)
- `docs/team/bugs/0.4.0-release-status-truth.md` (new, P1)
- `docs/team/bugs/release-list-trailing-slash-link.md` (new, P3)
- `docs/team/bugs.md` (linked both tickets)
- `docs/team/test-report.md` ("0.4.0 Release Page Gate (step 13)")
- `docs/team/handoffs/step13.md` (new)
- `docs/team/handoffs.md` (step 13 linked)
- `docs/team/log.md` (one line)

No product code, content, `release.json`, `vercel.json`, `next.config.ts`,
`RELEASE_NOTES.md` or `docs/team/AGENTS.md` was edited. No deploy, no commit.

# Open questions

- Is 0.4.0 released or not? npm, GitHub and the demo say yes. The page says no.
  Only the founder can settle which surface is authoritative, and the answer
  changes the header, the list row, the `release.json` version and the links.
- If released, the real date is 2026-12-04 (GitHub body) while the npm publish
  is 2026-12-03T19:27Z. Pick one date string for the page.
- Step 10 cites `docs/team/releases/0.4.0.md` as its source. It is not in this
  repo; it may live in the product repo. Unverified here.
- Step 12's evidence names `final-detail-*.png`, but those predate the deck fix
  and show the duplicate summary. `final-deckfix-*.png` is the current state.

# Risks

- **Deploying this page** would publish a false release status to every visitor
  and contradict the npm and GitHub pages linked from it. Do not deploy until
  the P1 is fixed and the regression test passes.
- **Editing only the visible copy** and leaving `release.json` at 0.3.2 keeps
  the site, the agent card and the JSON-LD at 0.3.2 while npm is 0.4.0. Fix the
  version data in the same change.
- **The live truth test needs the network.** It is opt-in for that reason. Run
  it before the deploy; the static suite alone cannot catch this class of
  defect.
- **The trailing-slash P3** adds one redirect hop. Not a blocker.
- **The npm check stays a warning.** Without `STRICT_RELEASE=1` in the release
  job, the same drift can ship again.
- **Gate quirk.** `verify-handoff.sh` runs `iwe normalize`, which rewrites the
  body headings from `##` to `#` after the check. The file was restored to `##`
  after the gate printed `HANDOFF OK`; re-running the gate needs the same
  restore, or the required-section check fails on the next run.

# Next agent

**6yte96** — decide the release status. If 0.4.0 is released, update the header,
the list row, the links and `release.json` to 0.4.0 with the real date, then
send the page back to QA. If it is not released, explain which surface is
authoritative and correct the false demo and target claims before any deploy.
DevOps does not deploy this page until the P1 is closed and
`LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs` passes.
