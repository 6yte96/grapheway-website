---
type: handoff
step: 12
agent: Frontend Designer
status: done
next: QA Engineer
created: 2026-12-04
description: UI polish pass on the 0.4.0 release detail and releases list, focused on header hierarchy, body typography and spacing, clean status facts, and no dash-prefixed headings.
generated:
  by: Frontend Designer/deepseek-v4.1-flash
  at: 2026-12-04T00:50:00Z
---

# Step 12: 0.4.0 release surface polish

## Goal

Polish the visual layer of `/releases/0.4.0/` and the v0.4.0 entry on
`/releases/` without changing the route, data shape, public copy, sitemap, or
release facts. Improve heading hierarchy, paragraph and section spacing, body
measure, the unreleased status treatment, responsive behaviour, and keyboard
access.

## Inputs

- `docs/team/spec.md`, `docs/team/handoffs/step10.md`,
  `docs/team/handoffs/step11.md`
- `src/app/releases/0.4.0/page.tsx`, `src/app/releases/page.tsx`,
  `src/data/releases.ts`
- `src/app/subpage.css`, `src/app/globals.css`, `src/app/landing.css`
- `content/releases/0.4.0.md`
- `CONTENT_RULES.md`, `docs/team/product.md`
- The `ui-ux-pro-max` and `frontend-design` guidance: stay inside the Paper &
  Ink / Broadsheet tokens, do not add a component library, do not invent chrome.

## What I did

1. **Release detail header.** Rebuilt the header as kicker, h1, deck, then a
   status row. Added a top "All releases" text link. The status row is a mono
   band with an `Unreleased` pill, a `Target 2026-12-05` label and value, and
   `PLATFORM` in the accent. Removed the old single long meta span and the
   repeated `Version 0.4.0.` line. The h1 now uses a 19ch balanced measure, a
   1.02 line height, and a larger clamp scale.
2. **Body typography.** Scoped under `.gw-release-note`: body text is 16px with
   1.8 line height and a 68ch measure; h2 sections get a hairline, 2.6em top
   space, and a stronger 1.55 to 1.9rem scale; h3 gets a 1.1 to 1.25rem scale;
   paragraph, list, table and `pre` spacing is normalised; list markers use the
   accent; tables use tabular numerals. The public body copy is unchanged; only
   the duplicate first paragraph is trimmed from the rendered body.
3. **Remove the dash-like kicker rule.** The shared `.gw-kicker::before` draws
   an 18px horizontal line before the eyebrow, which reads as a dash. It is
   disabled for `.gw-release-note` and `.gw-releases-page`, and the release
   kicker is set to the accent colour. Headings start with their first word.
4. **List entry.** Added `gw-release--upcoming` to the v0.4.0 article and styled
   the new `gw-release__status` as an accent outline pill and
   `gw-release__target` as a readable mono value. On mobile, the separator
   slashes are suppressed only for the upcoming row so the status pill, target,
   and PLATFORM tag read as a clean group. Other release rows keep the existing
   pattern.
5. **Responsive and accessible.** Added mobile type and spacing adjustments,
   kept the status row wrapping, kept table and code scrolling inside the
   existing focusable wrappers, and verified focus-visible rings and reduced
   motion remain inherited from the site shell.
6. **De-duplicated the summary.** After the heading and version stripping, the
   first Markdown paragraph is dropped from the rendered body before
   `marked.parse`. The header deck is now the only visible copy of the summary,
   and the body starts at `Until the cut, the demo URL serves 0.3.2...`.
   `content/releases/0.4.0.md` is unchanged.

## Decisions

- **Header order.** Kicker, h1, deck, status row. The deck stays adjacent to the
  h1 for reading; the status row is a quiet mono band below it. This kept the
  same facts without repeating the version.
- **Summary appears once.** The deck is the visible summary. The body's
  duplicate first paragraph is trimmed at render time, so the source Markdown
  stays unchanged while the page no longer repeats itself.
- **Version line removed from the meta, not from the page.** The h1 already
  carries `0.4.0`, so the old `Version 0.4.0.` prefix was a duplicate. "Set at
  the cut" was dropped from the visible status band to match the requested three
  facts (`Unreleased`, `Target 2026-12-05`, `PLATFORM`); the public Markdown
  body and its frontmatter line remain unchanged.
- **Scoped CSS only.** The detail styles live under `.gw-release-note`; the list
  styles live on the new status/target classes and the upcoming-row modifier.
  Blog and article pages keep their existing typography.
- **Section hairlines, not heading prefixes.** The h2 rule is a top border on
  the section, not inline content or a `::before` dash. The only dash-like
  element, the kicker rule, is removed on the release surfaces.
- **No new visual system.** All values come from the existing `gw-*` tokens. No
  component library, analytics change, font change, route change, data shape
  change, or sitemap change.

## Evidence

- `bun run type-check` exits 0 after the final edit.
- `bun run build` exits 0: 44 static pages generated, sitemap 41 URLs.
- `out/releases/0.4.0/index.html` contains the exact h1
  `0.4.0: open the graph, budget the host`, `Unreleased`, `Target`,
  `2026-12-05`, `PLATFORM`, and the public sections `Added`, `Changed`, `Fixed`,
  `Security`, `Known issues`, `Upgrade`, `Links`. It contains no
  `Version 0.4.0`, `Release record`, `QA verdict`, `Website entry`, or
  `rollback` string.
- The header deck contains the summary once. The `.gw-article__body` starts at
  `Until the cut, the demo URL serves 0.3.2` and contains zero occurrences of
  `The hosted demo gets a real graph viewer`, so there is no second visible
  summary paragraph.
- `out/releases/index.html` contains the `gw-release--upcoming` row, the
  `Unreleased` pill, the contiguous `Target 2026-12-05` text, and the
  `/releases/0.4.0` link.
- Heading audit on both rendered pages: 16 headings each, 0 with a leading
  hyphen, en dash, or em dash.
- Headless Chromium at 320, 360, 768, 1024, 1440, and 1920px: document scroll
  width never exceeds the viewport. Tables and code scroll inside their existing
  focusable wrappers. Focus-visible computed outline is 2px accent.
- Screenshots checked at 360, 768, and 1440px for the detail page and 360 and
  1440px for the list page. Captures are in `/tmp/opencode/gw-shots/`
  (`final-detail-*.png`, `final-list-*.png`) and are not committed.
- Gate output: `HANDOFF OK: handoffs/step12`.

## Files changed

- `src/app/releases/0.4.0/page.tsx`
- `src/app/releases/page.tsx`
- `src/app/subpage.css`
- `docs/team/handoffs/step12.md`
- `docs/team/handoffs.md`
- `docs/team/log.md`

## Open questions

- The closing CTA still says "Get the latest release." while the page is
  unreleased. The copy is frozen; the CTA was not changed.

## Risks

- The CSS is additive and scoped. The new list selectors only affect the v0.4.0
  row; existing release rows keep their date and slash separators.
- The h2 hairlines are section rules, not heading prefixes. If the founder wants
  no rule above section headings, remove the `border-top` and `padding-top` in
  the `.gw-release-note .gw-article__body h2` block.
- The status row wraps to two lines at 320px. It stays inside the viewport and
  does not cause horizontal scroll.

## Next agent

**QA Engineer** — run the release gate against the polished surface. Confirm the
six states, keyboard focus, no horizontal overflow at 320 to 1920, no
dash-prefixed headings, the exact 0.4.0 facts on both pages, and that the
existing routes and 41-URL sitemap still build. No commit or deploy was made.
