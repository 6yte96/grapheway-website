---
type: handoff
step: 16
agent: QA Engineer
status: done
next: DevOps Engineer
created: 2026-12-04
description: Re-gated the 0.4.0 release page as a released page. Updated the five stale assertions, proved the released detail band, list row, tag link and version surfaces, passed LIVE_TRUTH T12, and returned SHIP with one P2 content follow-up.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-04T04:30:00Z
---

# Step 16: re-gate the 0.4.0 released page

## Goal

Re-gate the 0.4.0 release page after the founder decision to ship 0.4.0 as
released on 2026-12-04 with the Beta label and site version 0.4.0. Update the
five stale QA assertions to the released truth, prove the detail page, the list
row, the tag/changelog links and every version surface, run the live P1
regression test, and return SHIP or NO-SHIP before DevOps deploys. Tests and
docs only; no product code, content or config edit.

## Inputs

- `docs/team/handoffs/step15.md` (released page implementation and the exact
  five stale assertions) and `step14.md` (content, list data and version truth).
- `docs/team/handoffs/step13.md` and
  `docs/team/bugs/0.4.0-release-status-truth.md` (the P1 and its regression
  test).
- `tests/deploy/release-page.test.mjs`, `docs/team/spec.md`.
- `src/app/releases/0.4.0/page.tsx`, `src/app/releases/page.tsx`,
  `src/data/releases.ts`, `src/data/release.json`, `content/releases/0.4.0.md`,
  `src/app/layout.tsx`, `project.config.ts`, `README.md`.
- The fresh static export in `out/`, and live npm, GitHub and demo surfaces for
  T12.

## What I did

1. **Updated the five stale assertions** in
   `tests/deploy/release-page.test.mjs`:
   - **T5:** removed `releases/tag/v0.4.0` from the private-content list; the
     released Links section links the live tag. Kept `Release record`,
     `QA verdict`, `Website entry` and `rollback`.
   - **T6:** requires the live tag `…/releases/tag/v0.4.0` and the CHANGELOG
     link, forbids relative CHANGELOG and relative links. Dropped the bare
     `…/releases` requirement and the "tag link is forbidden" line.
   - **T7:** reads the `v0.4.0` row by version instead of the removed
     `gw-release--upcoming` block. Asserts `December 4, 2026`, `PLATFORM`, no
     `Unreleased`, no `Target`, an exact `/releases/0.4.0/` href and no upcoming
     modifier.
   - **T8c:** `release.json` is `0.4.0` and the JSON-LD `softwareVersion` is
     `0.4.0`.
   - **T11:** `public/` and `out/` `version.json`, `agents.json`,
     `.well-known/agent` and `.well-known/agent.json` are `0.4.0`; the
     `vercel.json` `trailingSlash` and `next.config.ts` `output: "export"`
     checks stay.
2. **Tightened two adjacent checks** so they cannot silently no-op on the
   released page: T2 now asserts `Date December 4, 2026` when the state is
   `Released` (the old branch only asserted `Target` for `Unreleased`), and T3
   asserts the body starts at "The demo and the viewer are live" and that "Until
   the cut" is gone (the old branch was skipped entirely once the page was
   released).
3. Ran `bun run type-check` (exit 0) and `bun run build` (exit 0): release check
   matches npm at 0.4.0, 44 static pages, 41 sitemap URLs.
4. Ran the release-page harness static and with `LIVE_TRUTH=1`, then the full
   `tests/deploy/` suite in both modes. All green, including T12.
5. Inspected the export directly: detail band, detail private strings, list row,
   other rows, JSON-LD, all version files, `telemetry.updatedText` and the
   README release content.
6. Closed the P1 `bugs/0.4.0-release-status-truth.md` and the P3
   `bugs/release-list-trailing-slash-link.md` with resolution evidence. Filed P2
   `bugs/landing-test-count-stale.md` for the `170 Passing tests` landing stat,
   which is the 0.3.0 figure. Updated `bugs.md`, `test-report.md`, `handoffs.md`
   and `log.md`.

## Decisions

- **SHIP.** The page states the released truth on the detail band, the list row,
  the Links section and every version surface. The P1 regression test T12 passes
  live. There is no open P0 or P1.
- **The five failures were stale tests, not defects.** Step 15's implementation
  was correct; the harness still pinned the unreleased state. The updated tests
  assert the released page rather than being loosened to skip.
- **T2/T3 tighten rather than delete.** A released page must still show a state,
  the real date and the tag in the single status band, and the body must still
  not repeat the deck. The old conditional branches would have passed without
  checking the released date.
- **The tag link is public now.** It is the canonical GitHub release for the
  shipped version; the private-content boundary keeps the internal release
  record, QA verdict and website entry out.
- **The P3 slash ticket closes with the anchor fix.** The row emits
  `/releases/0.4.0/` and T6b still resolves the file. The unrelated
  `agent-trailing-slash-404.md` P3 stays open.
- **The landing test count is a P2, not a blocker.** It is a stale marketing
  stat. The exact 0.4.0 total is not printed in the changelog, so it is filed
  for a measured fix instead of guessed.
- **No product edits.** Only tests and team docs changed.

## Evidence

```
$ bun run type-check
$ tsc --noEmit
TYPECHECK_EXIT=0

$ bun run build
release check: npm matches release.json (0.4.0)
sitemap: 41 URLs
 ✓ Compiled successfully in 1674ms
 ✓ Generating static pages (44/44)
 ✓ Exporting (2/2)
BUILD_EXIT=0

$ find out -name '*.html' | wc -l
44
$ grep -o '<loc>' out/sitemap.xml | wc -l
41
```

```
$ LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs
✔ T1 the detail page is exported and is non-empty
✔ T2 the header carries the release facts exactly once
✔ T3 the visible body starts at the released demo line and does not repeat the deck
✔ T4 every public section is rendered as an h2
✔ T5 the private release-record content does not leak
✔ T6 the public links are absolute and reach the live changelog and tag
✔ T6b internal release links resolve in the export
✔ T7 the v0.4.0 list row is a released row with the date and canonical link
✔ T7b the other release rows keep their dates and tag links
✔ T8 the detail page has canonical, title, description, OG, Twitter and no noindex
✔ T8b the sitemap has 41 production URLs including /releases/0.4.0/
✔ T8c release.json is 0.4.0 and the page JSON-LD softwareVersion agrees
✔ T9 no rendered heading starts with a hyphen, en dash or em dash
✔ T10 the existing static routes are still exported
✔ T11 the site version surfaces are 0.4.0 and the export config is unchanged
✔ T12 live truth: the page status matches npm, GitHub and the demo (1238ms)
ℹ tests 16
ℹ pass 16
ℹ fail 0
ℹ skipped 0
```

```
$ node --test tests/deploy/
ℹ tests 54  ℹ pass 28  ℹ fail 0  ℹ skipped 26

$ LIVE_TRUTH=1 node --test tests/deploy/
ℹ tests 54  ℹ pass 29  ℹ fail 0  ℹ skipped 25
```

```
detail: Released 2, December 4, 2026 2, PLATFORM 2,
  Unreleased 0, Target 2026-12-05 0, Until the cut 0,
  Release record 0, QA verdict 0, Website entry 0
band: Released / Date / December 4, 2026 / PLATFORM
JSON-LD: softwareVersion 0.4.0, datePublished 2026-12-04

list v0.4.0 row: v0.4.0 December 4, 2026 PLATFORM
  hrefs ['/releases/0.4.0/']; upcoming class false; page upcoming count 0
other rows: v0.3.2 Dec 3, v0.3.0 Nov 27, v0.2.9 Nov 26, v0.1.0 Aug 27

version surfaces: release.json / version.json / agents.json /
  .well-known/agent / .well-known/agent.json = 0.4.0 (public and out)
telemetry.updatedText: v0.4.0; README: v0.4.0 Beta
```

```
$ /home/byte/Area_51/agents/verify-handoff.sh "handoffs/step16"
HANDOFF OK: handoffs/step16
```

```
$ live surfaces at gate time
npm latest: 0.4.0
demo agent card: 0.4.0
github: v0.4.0 published 2026-12-03T19:29:46Z, draft false, prerelease false
```

The passing T12 is the regression proof for the step 13 P1: the same check
failed on the pre-fix export with "page says Unreleased but 0.4.0 is published".

## Files changed

- `tests/deploy/release-page.test.mjs`: the five assertions updated to the
  released state, plus the T2 date and T3 body-start tightening.
- `docs/team/bugs/0.4.0-release-status-truth.md`: status `fixed`, resolution
  section with the step 16 evidence.
- `docs/team/bugs/release-list-trailing-slash-link.md`: status `fixed`,
  resolution showing `/releases/0.4.0/`.
- `docs/team/bugs/landing-test-count-stale.md` (new, P2).
- `docs/team/bugs.md`: P1 and P3 moved to Fixed, P2 added.
- `docs/team/test-report.md`: "0.4.0 released page gate (step 16)".
- `docs/team/handoffs/step16.md` (new), `docs/team/handoffs.md` (linked),
  `docs/team/log.md` (one line).

No product code, content, `release.json`, `vercel.json`, `next.config.ts`,
`RELEASE_NOTES.md` or `docs/team/AGENTS.md` was edited. No deploy, no commit.

## Open questions

- None for the release page. The P2 landing test count needs a measured 0.4.0
  total from the product repo; Product Designer or Frontend Designer owns the
  copy.

## Risks

- **Deploy must run the live check.** `LIVE_TRUTH=1` needs the network. Run it
  on the release commit before the production deploy; the static suite alone
  cannot catch a status drift. It passes now.
- **The static suite on its own does not prove public truth.** It reads only the
  export. T12 is what compares the page with npm, GitHub and the demo.
- **The landing stat is still stale until the P2 is fixed.** It does not affect
  the release page or the version surfaces.
- **The release check stays a warning.** Without `STRICT_RELEASE=1` in the
  release job, version drift can ship again. It matches at 0.4.0 today. This is
  a DevOps follow-up, not a page defect.
- **Copy drift:** the page deck says "gets" while the content summary says
  "grows". Product copy; T3 depends on the deck string and neither line changed.

## Next agent

**DevOps Engineer.** Deploy the 0.4.0 release page. Build is green: 44 pages, 41
sitemap URLs, `release check: npm matches release.json (0.4.0)`. Run
`LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs` on the release
commit, deploy staging then production, and confirm the detail and list pages
plus the rollback path. QA has no open P0/P1; the P2 landing stat and the
`/.well-known/agent/` P3 are follow-ups, not deploy blockers.
