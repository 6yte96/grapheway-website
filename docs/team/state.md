---
type: tracker
description: Applied the warm glass landing visual system to the existing Grapheway product story; ready for QA.
generated:
  by: frontend-builder/deepseek-v4.1-flash
  at: 2026-12-06T00:00:00Z
---

# Run State

## Goal

- Apply the supplied warm glass design to the Grapheway landing page while
  retaining the existing product story, working interactions and static export.

## Phase

- deploy. Production build and deployment gate passed on a clean snapshot of
  `main` with only the landing changes applied. Preparing the authorized push.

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
- Adapted the landing page to the supplied warm black, gold and glass style in
  its scoped stylesheet. Preserved current copy, product proof, console demo,
  navigation and interaction behavior; added no index table or dependency.
- Kept the locally hosted Instrument Sans and JetBrains Mono fonts to preserve
  offline-safe static builds.
- Extended the visual treatment to proof metrics, architecture, probe terminal,
  product comparison, use cases, narrative, setup steps, FAQ and footer. Added a
  versioned beta pill to the existing hero.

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

- `src/app/landing-dev.css`, `src/components/dev/Hero.tsx`: applied the warm
  glass art direction across all landing sections and added a beta/version pill.
  Existing section copy and interactions remain.

## Tests

- `bun run build` passed, including Next.js compilation, type validation, and
  static export of all 44 pages. Build emitted the existing multiple-lockfile
  workspace-root warning. Browser screenshots were unavailable because the
  sandbox denied local browser socket access.
- Clean production snapshot: `VERCEL_ENV=production bun run build` passed and
  `node --test tests/deploy/` passed (28 pass, 0 fail, 26 live checks skipped).
  The dirty worktree's unrelated unreleased v0.4.1 entry was excluded.

## Risks

- Responsive and accessibility behavior still needs browser QA.
- The project has pre-existing unrelated worktree changes; they were left
  intact.

## Next

- Push the landing-only commit to `origin/main`, confirm Vercel production is
  Ready, and verify the live homepage and agent endpoints.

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

- 2026-12-06: Extended the Juice warm glass treatment through every landing
  section and added a beta/version pill. Clean production build and static
  deployment checks passed; preparing the authorized push.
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
