---
type: handoff
step: 19
agent: Frontend Designer
status: done
next: 6yte96
created: 2026-12-04
description: 'Implemented the founder landing-page UI/UX audit: one 1140px axis, stacked section eyebrows, sans section 3/4 headings, centered section 2 statement and cards, stats typography, feature cards, terminal copy, surface tokens and the mid-page grid. Awaiting the production decision.'
generated:
  by: Frontend Designer/deepseek-v4.1-flash
  at: 2026-12-04T10:15:00Z
---

# Step 19: Landing page UI/UX audit

## Goal

Turn the founder audit in `research/landing-ui-audit.md` into the landing page:
one container axis, stronger surface hierarchy, clearer heading and paragraph
rhythm, centered section 2, sans section 3/4 headings with stacked eyebrows,
stronger comparison cards, a cleaner feature grid, a readable stats row, a
focused command bar, terminal copy, and a mid-page atmosphere.

## Inputs

- `docs/team/research/landing-ui-audit.md`
- `src/app/page.tsx`, `src/components/landing/*`, `src/app/landing.css`
- `src/components/landing/content.ts`
- Live and exported landing screenshots at 360, 768 and 1440

## What I did

1. **Container and surfaces.** One 1140px `--gw-max`; `--gw-bg`, `--gw-surface`
   and `--gw-surface-2` moved to the audit's three-tier scale; the lime accent
   moved to `#c6f832`; the warm Paper & Ink text colors stay for AA.
2. **Section 2.** Kept it centered. The serif accent is a block so the capital
   never hangs. Fixed the founder's alignment issue: the 700px lede was pinned
   to the left of the 980px statement, so `justify-self`/`align-self` and auto
   margins now center the block under the heading. The two columns are now split
   cards with 24px gap, cross marks on the old side, checks on the new side and
   a lime-tinted top-right glow.
3. **Sections 3 and 4.** Removed the italic serif from both `<h2>`s, so those
   headings are geometric sans while hero, section 2 and CTA keep the serif. The
   `03`/`04` index and kicker now stack above the heading instead of sitting in
   a 168px left gutter.
4. **Stats and feature grid.** The 0/170/14/6 row is 48px medium sans with
   tabular numerals and a lime dot. The 6 modules are cards with a 01-06 mono
   badge, 16px title, 14px description, a 24px pad and a 40px by 32px gap; the
   bottom-only hairlines are gone.
5. **Hero and terminals.** The CommandBox keeps its 60px surface bar and lime
   focus ring. The sample-run window now has a copy action in its chrome. The
   prompt panel uses the surface scale and one border.
6. **Atmosphere and accessibility.** Added the 48px grid behind section 3 at
   0.03 opacity with a radial mask. The old comparison column no longer uses 0.7
   opacity, so its body text stays above AA.

## Decisions

- Apply the audit with judgment. The page has a CommandBox, not a URL analyzer;
  no fake input or fake terminal was added. The copy, numbers and claims are
  unchanged.
- Keep the warm Paper & Ink ink and muted colors instead of the audit's cool
  `#6b7280` body text, so the landing still belongs to the same design system
  and body copy stays readable.
- The 1140px axis is a site-wide `--gw-max` change. The release page and docs
  were spot-checked; the release page content and analytics are unchanged.
- The section 2 alignment fix is scoped with `!important` because the paragraph
  block was being pinned left by the statement's layout, not by its text-align.

## Evidence

- `bun run type-check` exit 0; `bun run build` exit 0; 44 pages; sitemap 41
  URLs.
- Screenshots: `/tmp/opencode/gw-landing-1440.png`, `gw-landing-360.png`,
  `gw-full-1440-align3.png`, `gw-full-360.png`. The 1440 and 360 views show the
  new axis, nav with Release notes, hero, sample run, centered section 2, split
  cards, sans section 3/4 headings, stats, feature cards, agents panel and CTA.
- Computed style at 1440: the statement lede is `text-align: center`, 700px
  wide, left 362.5px, 140px auto margins; the heading is 980px wide at left
  222.5px. Both centers are 712.5px. This is the founder's alignment fix.
- No horizontal overflow: `document.documentElement.scrollWidth` 1425 at a 1440
  viewport; the 360 screenshots fit.
- No new URLs. Release page, analytics scripts, agent card, version 0.4.0 and
  the nav remain.

## Files changed

- `src/app/landing.css`
- `src/components/landing/Surface.tsx`
- `src/components/landing/Agents.tsx`
- `src/components/landing/SampleRun.tsx`
- `docs/team/research/landing-ui-audit.md` (new brief)
- `docs/team/research.md`
- `docs/team/handoffs/step19.md`, `handoffs.md`, `log.md`

## Open questions

- Production deploy approval. The landing pass is built and screenshotted, but
  the live domain still serves the previous landing. The 0.4.0 page and the nav
  hotfix from step 18 are live.
- Lighthouse and Speed Insights CWV should be checked after the deploy; the
  build size and script set did not change materially.
- The audit's `#6b7280` body text was not used; only metadata keeps the dim
  scale. If the founder wants a colder palette, that is a separate decision.

## Risks

- The 1140px axis changes every `gw-wrap` page, including docs and the release
  page, though those were spot-checked. The landing is the intended target.
- The landing is a large visual change; no production deploy or commit was made
  in this step. The live page remains the previous design until approval.
- The comparison old-side text is readable but intentionally quieter; it is not
  the audit's 0.7 opacity because that falls below AA.

## Next agent

**6yte96** for the production decision. Review the 1440 and 360 screenshots,
then either ship the landing pass (commit, push, verify the alias) or request a
specific visual correction before the deploy.
