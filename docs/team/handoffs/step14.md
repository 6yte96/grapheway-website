---
type: handoff
step: 14
agent: Product Designer
status: done
next: Frontend Designer
created: 2026-12-04
description: Marked 0.4.0 released in the site content and version source. The detail header, the live demo and viewer copy, the Links section, the releases list data row and release.json now say 0.4.0 released on 2026-12-04, and public/version.json, agents.json and the agent card say 0.4.0.
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-04T02:10:00Z
---

# Step 14: Release 0.4.0 on the website

## Goal

Resolve QA's P1 `bugs/0.4.0-release-status-truth.md` after the founder decision
that 0.4.0 is released. Make the site tell the truth about the release: the
detail note header, the demo and viewer copy, the Links section, the releases
list data row, and the single version source all state 0.4.0 released on
2026-12-04. Keep the pre-1.0 Beta label. Do not touch page code, CSS, tests,
config or the stray `RELEASE_NOTES.md`.

## Inputs

- Founder decision relayed by 6yte96: 0.4.0 is released, date 2026-12-04, Beta
  label stays, site version bumps to 0.4.0.
- `docs/team/bugs/0.4.0-release-status-truth.md` (P1) and
  `docs/team/handoffs/step13.md` (QA NO-SHIP).
- Verified live truth: npm `latest` is 0.4.0 (2026-12-03T19:27:33Z), GitHub
  `v0.4.0` is published (2026-12-03T19:29:46Z), the demo agent card is 0.4.0 and
  `/graph?url=https://example.com` returns 200.
- `content/releases/0.4.0.md`, `src/data/releases.ts`, `src/data/release.json`,
  `scripts/generate-version.mjs`, `scripts/check-release.mjs`, `package.json`.

## What I did

1. `content/releases/0.4.0.md`:
   - Header line is now `**Version 0.4.0, released 2026-12-04.**`.
   - Replaced the "Until the cut, the demo URL serves 0.3.2 ..." paragraph with
     the released truth: the demo and viewer are live, with the viewer link
     `https://grapheway-mcp.usmani3923.workers.dev/graph?url=https://expressjs.com`
     and the MCP link
     `https://grapheway-mcp.usmani3923.workers.dev/mcp?url=https://expressjs.com`.
     Kept the canonical `mcp.grapheway.6yte96.me` note (verified in 0.5.0,
     `workers.dev` stays the demo origin until then). No em dashes.
   - `## Links`: the GitHub entry is now the live tag
     `https://github.com/6yte96/grapheway/releases/tag/v0.4.0`; the CHANGELOG
     link stays absolute; removed "created at the cut" and "filled at the cut".
2. `src/data/releases.ts`: the v0.4.0 entry is `date: "December 4, 2026"`,
   `status: "released"`, no `target`, `href: "/releases/0.4.0/"` unchanged. No
   other release touched.
3. `src/data/release.json`: `version: "0.4.0"`, `tag: "v0.4.0"`,
   `date: "2026-12-04"`,
   `release: "https://github.com/6yte96/grapheway/releases/tag/v0.4.0"`, with
   `npm`, `changelog` and `status: "beta"` unchanged.
4. Ran `node scripts/generate-version.mjs`, then
   `node scripts/check-release.mjs`.

## Decisions

- **0.4.0 is released, and the site says so.** The founder decision is followed
  literally: released date 2026-12-04, GitHub tag live, demo and viewer live.
- **Beta label stays.** `status: "beta"` in `release.json` is the pre-1.0
  maturity label, not the release status. It is untouched.
- **One version source.** `src/data/release.json` stays the only version source;
  `public/version.json`, `public/agents.json`, `public/.well-known/agent` and
  `agent.json` were regenerated from it, never hand-edited.
- **Content and data only.** No page code, CSS, test, `vercel.json`,
  `next.config.ts`, `README.md`, or the stray `RELEASE_NOTES.md` /
  `docs/team/AGENTS.md` was touched.
- **Page code is handed to Frontend Designer.**
  `src/app/releases/0.4.0/page.tsx` still hardcodes an `Unreleased` state and a
  `Target 2026-12-05` in the status band, and `src/app/releases/page.tsx` still
  adds `gw-release--upcoming` to any row with a `status`. Both must change
  before the page is shippable.

## Evidence

```
$ grep -n 'Unreleased\|Target 2026-12-05\|Until the cut\|created at the cut' content/releases/0.4.0.md
(no matches, exit 1)

$ grep -n '—' content/releases/0.4.0.md
(no matches, exit 1)

$ node scripts/generate-version.mjs
version: v0.4.0 from src/data/release.json

$ node scripts/check-release.mjs
release check: npm matches release.json (0.4.0)

$ bun run type-check
TYPECHECK_EXIT=0

$ grep -n "v0\\.3\\.2\\|0\\.3\\.2" project.config.ts README.md
(no matches, exit 1)
```

`public/version.json` now reads `"version": "0.4.0"`, `"tag": "v0.4.0"`,
`"date": "2026-12-04"` and the v0.4.0 release URL; `public/agents.json`,
`public/.well-known/agent` and `public/.well-known/agent.json` all read
`"version": "0.4.0"`.

Follow-up version-truth pass, no build run because the Frontend Designer is
building the page: `project.config.ts` `telemetry.updatedText` now reads
`Verified against packages/grapheway, v0.4.0`, and `README.md` reads
`Current release content: v0.4.0 Beta`.

## Files changed

- `content/releases/0.4.0.md`: header, released demo/viewer paragraph, Links.
- `src/data/releases.ts`: v0.4.0 row date, status, target removed.
- `src/data/release.json`: version, tag, date, release URL.
- `public/version.json`, `public/agents.json`, `public/.well-known/agent`,
  `public/.well-known/agent.json`: regenerated by `generate-version.mjs`.
- `project.config.ts`: `telemetry.updatedText` moved from v0.3.2 to v0.4.0.
  Telemetry stats are untouched in this pass.
- `README.md`: `Current release content` moved from v0.3.2 Beta to v0.4.0 Beta.
  No historical link or changelog reference changed.

Handoff files: `docs/team/handoffs/step14.md`, `docs/team/handoffs.md`,
`docs/team/log.md`.

## Open questions

None. The founder decided release status, date, Beta label and version.

## Risks

- **The list page still marks the row as upcoming.** `status` is truthy, so
  `gw-release--upcoming` is applied and the meta shows `Released` without the
  date. Frontend Designer must treat `released` as a normal row: show
  `December 4, 2026` and drop the upcoming class.
- **The detail status band still hardcodes `Unreleased` and
  `Target 2026-12-05`.** Until it is changed, `T2` still demands the `Target`
  text and `T3`/`T12` fail on the rendered `Unreleased` and on the missing
  "Until the cut" body start. Keep the band, because `T2` requires a state token
  and `PLATFORM`; render `Released` plus `December 4, 2026` and drop the
  `Target` item.
- **Telemetry stats were not refreshed.** `project.config.ts` still shows
  `14 Agent Routes`, `6 Subpath Exports` and `170 Passing Tests`. Only
  `updatedText` moved to v0.4.0 in this pass. If those counts are stale, they
  need a verified refresh against the released package, not an estimate.
- **Other version surfaces** that read `release.json` through the build (for
  example JSON-LD `softwareVersion` and `version.json`) now report 0.4.0. A
  fresh build is the proof; none was run in this step beyond type-check.

## Next agent

Frontend Designer. In `src/app/releases/0.4.0/page.tsx`, keep the
`gw-release-status` band but render `Released` with `December 4, 2026` and drop
the hardcoded `Unreleased` state and `Target 2026-12-05` item. `T2` still
requires a state token and `PLATFORM` in the band, so do not delete the band. In
`src/app/releases/page.tsx`, stop applying `gw-release--upcoming` to
`status: "released"` rows and show the date. Do not change the content or
`release.json`; they are now the released truth.
