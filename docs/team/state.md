---
type: tracker
description: Audited and redesigned the landing page flow and visual system; waiting on QA and the founder gates.
generated:
  by: frontend-builder/deepseek-v4.1-flash
  at: 2026-12-05T00:00:00Z
---

# Run State

## Goal

- Ship the developer-focused Grapheway landing page and unify every route on the
  same dark console theme: landing, docs, writing, indexes, releases, setup and
  404\.

## Phase

- ui. Audited and redesigned the complete landing page hierarchy, section flow,
  visual rhythm and legibility. Next is QA.

## Decisions

- Rebuilt `/` as a console-grade dark surface in `src/components/dev/` with its
  own stylesheet. Docs, blog, setup, indexes and releases keep the editorial
  shell.
- Kept the existing Next.js 15 static export. No runtime, no database, no new
  dependency.
- Used the real package version `v0.4.0` from `release.json` and npm, not the
  brief's stale `v0.2.2`.
- Mapped the brief's `grapheway/mcp` and `grapheway/head` concepts to the real
  package: `/mcp` and `injectHead()` live in `grapheway/web`; the sixth export
  is `grapheway/cli`. No invented import paths.
- The console uses real probe telemetry from expressjs.com (1,195 nodes, 3,914
  edges, 4 built-in actions), not the brief's placeholder 148/412/6.
- All visible copy follows `CONTENT_RULES.md`: no em dashes, no dot separators,
  no fake customers or traction.
- Replaced `public/og.png` with a v0.4.0 social card that matches the new
  surface.
- After comparing the live page with AgentRun, moved the console into the first
  viewport, added a measured proof band, scaled the console type, removed
  duplicate micro-labels and made the three inspector cards equal width.
- Removed section eyebrow/kicker labels across the landing. The new H1 is "Turn
  your site into a live graph." and the use-case carousel is now a vertical case
  explorer.
- Added Tailwind CSS for the shared header, footer and page shell. Preflight is
  disabled so the legacy content CSS keeps its layout and list semantics.
- Moved every subpage to the emerald, Instrument Sans, Instrument Mono theme.
  Removed the serif display accents, lime palette and all page kickers.

## Constraints

- Static export only. Every route is pre-rendered into `out/`.
- Max width 1280px; checked from 320 to 1920 on the landing and all subpages. No
  horizontal page overflow.
- WCAG 2.1 AA, keyboard paths, visible focus, reduced motion, 44px targets.
- Six states exist in the interactive surfaces: success, empty, loading, error,
  offline, permission denied.
- SEO surface: one H1, canonical, OG, Twitter, FAQPage and HowTo JSON-LD,
  crawlable links, sitemap and robots unchanged.

## Changed

- `src/app/page.tsx`, `src/components/dev/Hero.tsx`: moved quickstart out of the
  oversized hero and gave it a clear section after the proof band.
- `src/app/landing-dev.css`: refined hero alignment and width, contrast, type
  scale, section spacing, alternating section surfaces and quickstart styling.

## Tests

- Local Next.js preview compiled and rendered. Reviewed 1440px and 390px
  screenshots. Automated tests and production build not run.

## Risks

- Automated responsive and accessibility checks were not rerun in this UI pass.
- The project has pre-existing unrelated worktree changes; they were left
  intact.

## Next

- `/attack` for an independent QA pass, then `/deploy`.

## Approval

- None yet. The founder owns the four gates; this phase records evidence only.

## Gates
<!-- Four fixed rows. Update Decision, Date, and Evidence in place. Never add a row. -->

| Gate   | Decision | Date | Evidence                          |
| ------ | -------- | ---- | --------------------------------- |
| scope  | pending  |      | Landing brief received 2026-12-04 |
| stack  | pending  |      | Next.js 15 static export retained |
| deploy | pending  |      | Not deployed                      |
| ship   | pending  |      | Not shipped                       |

## History
<!-- Newest first. Keep the newest 20. Rewrite this section; never append a second one. -->

- 2026-12-05: Audited the complete landing page, moved quickstart after the
  proof band, and refreshed section contrast, typography and spacing across the
  page.
- 2026-12-05: Centered the landing hero content and actions, refined the type
  scale, and gave the live demo more room.
- 2026-12-04: Removed section kickers, changed the H1, redesigned the use-case
  explorer, added Tailwind chrome and moved every route to the unified dark
  theme. Build, responsive, drawer and axe checks are green.
- 2026-12-04: Refined the landing against AgentRun: console in the first
  viewport, measured proof band, larger console type, cleaner alignment and
  equal inspector cards. Build and axe checks are green.
- 2026-12-04: Frontend Builder shipped the new landing surface. Build,
  responsive and axe checks are green.
- 2026-12-04: v6 one-file state; pre-v6 history is in `.iwe/archive/v5/log.md`.
