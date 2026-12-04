---
type: handoff
step: 15
agent: Frontend Designer
status: done
next: QA Engineer
created: 2026-12-04
description: Rendered 0.4.0 as released on the detail status band and the list row, sourced from releases.ts rather than hardcoded facts, added JSON-LD datePublished, and restored the canonical /releases/0.4.0/ link on the list row.
generated:
  by: Frontend Designer/deepseek-v4.1-flash
  at: 2026-12-04T03:10:00Z
---

# Step 15: finish the 0.4.0 released state in the page code

## Goal

Make the page code agree with the released truth Product Designer set in step
14\. The 0.4.0 detail status band and the releases list row still hardcoded the
unreleased UI (`Unreleased`, `Target 2026-12-05`, an upcoming modifier and a
`Released` token without the date). Render `Released` with `December 4, 2026`,
read the facts from `releases.ts` instead of literals, keep the polished status
band classes, add `datePublished` to the article JSON-LD, and leave content,
data values, tests, CSS, config and the stray files untouched.

## Inputs

- `docs/team/handoffs/step14.md` (the exact page and list changes still needed)
- `docs/team/handoffs/step13.md` and
  `docs/team/bugs/0.4.0-release-status-truth.md` (the P1 and the failing
  `LIVE_TRUTH` regression test)
- `docs/team/handoffs/step12.md` (the status-band classes and layout)
- `src/app/releases/0.4.0/page.tsx`, `src/app/releases/page.tsx`,
  `src/data/releases.ts`, `src/data/release.json`, `content/releases/0.4.0.md`,
  `src/app/subpage.css`
- The exported build in `out/`, served locally for the screenshot pass

## What I did

1. **Detail status band.** `src/app/releases/0.4.0/page.tsx` now imports
   `releases` from `@/data/releases` and resolves the `v0.4.0` entry through a
   small `releaseFacts()` helper that throws at build time if the entry is
   missing. The band renders:
   - state: `Released` when the entry is not `status: "unreleased"`;
   - item label `Date`, value `December 4, 2026` (the `date` field);
   - tag: `PLATFORM` (the entry's `tag`);
   - the `Unreleased` + `Target` branch is kept behind the same conditional, so
     a future unreleased note still renders correctly. The classes
     `gw-release-status`, `gw-release-status__state`, `gw-release-status__item`,
     `gw-release-status__label`, `gw-release-status__value` and
     `gw-release-status__tag` are unchanged, and the band is still the single
     `gw-release-status` element T2 expects.
2. **Article JSON-LD.** Added `datePublished: "2026-12-04"` next to the existing
   `dateModified: "2026-12-04"`. No build timestamp is used.
3. **List row.** `src/app/releases/page.tsx` applies `gw-release--upcoming` only
   when `release.status === "unreleased"`. A released entry, or one with no
   status, renders `release.date` in the meta with no state token and no
   `Target`; the `unreleased` row keeps the `Unreleased` pill and optional
   target. The v0.4.0 row now reads `V0.4.0  DECEMBER 4, 2026  PLATFORM` and
   keeps the `Full release notes` label.
4. **Canonical list link.** The internal row link is now a plain `<a>` instead
   of `next/link`. Next's `Link` strips the trailing slash from a path whose
   last segment looks like a file extension (`0.4.0`), so it emitted
   `href="/releases/0.4.0"` while the canonical and sitemap use the slash form.
   The anchor emits `href="/releases/0.4.0/"` and still resolves in the export.
   This is the fix direction in the open P3
   `bugs/release-list-trailing-slash-link.md`; QA owns closing that ticket.

## Decisions

- **One source for release facts.** The detail header reads `releases.ts`, like
  the list already did, so the state, date and tag cannot drift again. A missing
  entry fails the build instead of rendering a blank band.
- **Released is the default.** Anything that is not explicitly `unreleased`
  renders as a normal released row. That matches how the data encodes 0.4.0 and
  keeps the older entries, which have no `status`, unchanged.
- **No `Released` token in the list.** The list row's job is the date; the state
  pill is only meaningful while a release is pending. The detail band keeps the
  state because T2 requires a state token and `PLATFORM`.
- **Plain anchor for the internal release link.** It trades a client-side route
  transition for the canonical URL form. The target is a static export, the link
  is a leaf navigation, and the slash mismatch was an open QA ticket. No other
  row or link changed.
- **No content, data, CSS or test edits.** The content file, `releases.ts`
  values, `release.json`, `subpage.css`, `vercel.json`, `next.config.ts`,
  `README.md`, `RELEASE_NOTES.md` and `docs/team/AGENTS.md` were not touched.

## Evidence

```
$ bun run type-check
TYPECHECK_EXIT=0

$ bun run build
release check: npm matches release.json (0.4.0)
sitemap: 41 URLs
✓ Generating static pages (44/44)
BUILD_EXIT=0
```

```
$ curl -s http://localhost:8765/releases/0.4.0/ | grep -o 'gw-release-status__state">[^<]*'
gw-release-status__state">Released

band text: Released Date December 4, 2026 PLATFORM
out/releases/0.4.0/index.html: 'Released' 2, 'December 4, 2026' 2, 'PLATFORM' 2,
  'Unreleased' 0, 'Target 2026-12-05' 0, 'Until the cut' 0
JSON-LD: datePublished":"2026-12-04", dateModified":"2026-12-04"

out/releases/index.html v0.4.0 row:
  >v0.4.0 December 4, 2026 PLATFORM Open the graph, budget the host ...
  hrefs: ['/releases/0.4.0/']
  gw-release--upcoming on the row: false
  document 'Unreleased' 0, 'gw-release--upcoming' 0
  other rows still carry December 3, 2026 / November 27, 2026 / August 27, 2026
```

```
$ python3 -c '...' out/version.json
0.4.0 v0.4.0 2026-12-04

$ out/.well-known/agent and out/.well-known/agent.json
0.4.0
```

```
$ LIVE_TRUTH=1 node --test tests/deploy/release-page.test.mjs
✔ T1 T2 T3 T4 T6b T7b T8 T8b T9 T10
✔ T12 live truth: the page status matches npm, GitHub and the demo
✖ T5 private string leaked in markup: releases/tag/v0.4.0
✖ T6 missing https://github.com/6yte96/grapheway/releases
✖ T7 v0.4.0 upcoming row is missing
✖ T8c release.json was bumped for an unreleased page: '0.4.0' !== '0.3.2'
✖ T11 version.json version changed: '0.4.0' !== '0.3.2'
ℹ tests 16  ℹ pass 11  ℹ fail 5
EXIT=1
```

The five failures are stale test expectations, listed under Next agent. The P1
regression test T12 passes.

Screenshots, served from the fresh `out/`, no horizontal overflow at any width:

```
detail 360 h=9245 overflow=false   /tmp/opencode/gw-shots/step15-detail-360.png
detail 768 h=6334 overflow=false   /tmp/opencode/gw-shots/step15-detail-768.png
detail 1440 h=6422 overflow=false  /tmp/opencode/gw-shots/step15-detail-1440.png
list   360 h=11440 overflow=false  /tmp/opencode/gw-shots/step15-list-360.png
list   768 h=8608 overflow=false   /tmp/opencode/gw-shots/step15-list-768.png
list   1440 h=7286 overflow=false  /tmp/opencode/gw-shots/step15-list-1440.png
```

Routes exported: `index`, `docs`, `setup`, `readiness`, `adopters`, `blog`,
`releases`, `releases/0.4.0`. Analytics stays gated on
`VERCEL_ENV === "production"` in `layout.tsx` and the agent card files are
unchanged and still at 0.4.0.

## Files changed

- `src/app/releases/0.4.0/page.tsx`: release facts from `releases.ts`, released
  status band, `datePublished` in the article JSON-LD.
- `src/app/releases/page.tsx`: upcoming modifier only for `unreleased`, date for
  released rows, canonical trailing-slash anchor for the internal link.
- Handoff files: `docs/team/handoffs/step15.md`, `docs/team/handoffs.md`,
  `docs/team/log.md`.

No other file was edited. No commit or deploy.

## Open questions

- None for the released state. The trailing-slash P3 now has its code fix; QA
  should confirm and close the ticket.

## Risks

- **The test suite is red on five stale assertions, not on product defects.** QA
  owns the harness and must update it before the release gate can be green:
  - **T5** treats `releases/tag/v0.4.0` as a private leak. The released Links
    section now contains that live tag legitimately; remove it from the private
    list (keep `Release record`, `QA verdict`, `Website entry`, `rollback`).
  - **T6** requires the bare `https://github.com/6yte96/grapheway/releases` link
    and forbids any `releases/tag/v0.4.0` href. The released note links the tag;
    accept the tag URL and keep the relative-CHANGELOG assertion.
  - **T7** finds the row by `gw-release--upcoming`, which no longer exists. Read
    the `v0.4.0` row instead, assert `December 4, 2026`, `PLATFORM`, no
    `Unreleased`/`Target`, and `/releases/0.4.0/`.
  - **T8c** pins `release.json` at `0.3.2`. It is now `0.4.0` by design; assert
    `0.4.0` and the matching `softwareVersion`.
  - **T11** pins the version surfaces at `0.3.2`. They are regenerated to
    `0.4.0`; assert `0.4.0` and keep the `vercel.json`/`next.config.ts` checks.
- **The internal link is a plain anchor.** It loses the client-side RSC
  transition for that one navigation but keeps the canonical URL. If the team
  prefers the transition, the alternative is a Next config or global link fix,
  which is out of scope here.
- **The page deck and the content summary differ by one word** ("gets" in the
  page deck, "grows" in `content/releases/0.4.0.md`). T3 depends on the deck
  string. Product Designer owns the copy; neither line was changed.
- **The status band date is uppercased by CSS** (`DECEMBER 4, 2026`) to match
  the band's mono style. The DOM text is `December 4, 2026` and that is what the
  tests and crawlers read.

## Next agent

**QA Engineer.** Re-run the release gate against the rebuilt export. Update the
five stale assertions listed in Risks, then confirm T12 `LIVE_TRUTH` passes and
the P1 `bugs/0.4.0-release-status-truth.md` can close. Confirm the v0.4.0 list
row is a normal row with `December 4, 2026` and `/releases/0.4.0/`, and decide
whether the trailing-slash P3 can close with the anchor fix. DevOps does not
deploy until the suite is green.
