---
type: research
confidence: medium
question: What visual and UX changes make the Grapheway landing page category-defining rather than a standard AI SaaS template?
sources:
- Founder UI/UX audit, 2026-12-04
created: 2026-12-04
description: Founder audit of the landing page with a concrete token, layout, typography, surface and component implementation guide.
generated:
  by: 6yte96/deepseek-v4.1-flash
  at: 2026-12-04T00:00:00Z
---

# Landing page UI/UX audit

## Executive summary

The page has a solid dark mode, a high-contrast lime accent and a clean
sans/serif editorial pairing, but it reads as a standard SaaS/AI template. The
main causes are weak vertical rhythm, inconsistent alignment grids, low-contrast
micro-copy, flat surfaces, repeated italic serif section headings, and a middle
of the page with no atmosphere.

## Findings

- Mixed heading alignment: hero left, section 2 centered, sections 3 and 4 left
  but with a floating index label in the left gutter that does not align with
  the content grid, footer CTA centered.
- Container widths drift between sections: the stats bar is boxed, the feature
  grid is not, and dividers do not share one axis.
- The italic serif accent is repeated in every section, which weakens it.
- Micro-copy contrast is too low in places; stats use a thin display face that
  clashes with the geometric sans.
- Surfaces are flat near-black; terminals, cards and inputs need a three-tier
  surface scale and consistent borders.
- Ambient glows sit only at the top and bottom; the middle is a dead zone.
- The comparison section reads as two plain text lists; the feature grid has
  inconsistent hairlines; terminals lack chrome and syntax treatment.

## Implementation guide

### 1. Tokens and surfaces

Use a strict three-tier surface scale and fix text contrast:

``` css
--bg-canvas: #080908;
--bg-surface: #0f110f;
--bg-elevated: #151815;
--text-primary: #f3f4f6;
--text-secondary: #a1a6a1;
--text-muted: #6b7280;
--border-subtle: rgba(255, 255, 255, 0.08);
--border-highlight: rgba(198, 248, 50, 0.3);
--accent-lime: #c6f832;
```

Reserve the lime for primary CTAs, active graph nodes and key status badges. Do
not lower body contrast below AA; the current `--gw-muted` is already a good
secondary. Use `#6b7280` only for metadata that is not body copy.

### 2. Layout and alignment

- One container: max-width 1140px, centered, with 24px inline padding. Every
  section, rule and stats bar shares that axis.
- Move the section 3 and section 4 index/eyebrow out of the left gutter and
  stack it directly above the `<h2>` with 12px bottom space.
- Keep hero, section 3 and section 4 left-aligned. Keep section 2 and the final
  CTA centered.
- Fix the section 2 orphan: render the serif accent phrase as a block so the
  first capital never hangs at the end of the previous line.
- Stack the 2-column comparison and collapse the 4-column stats to 2x2 below
  768px.

### 3. Typography

- Keep the editorial italic serif in the hero, section 2 and the final CTA.
- Switch section 3 and section 4 headings to the geometric sans, weight 500,
  letter-spacing -0.025em. Remove the italic wrapper, not the words.
- Rebuild the stats row: 48px medium geometric sans, tabular numerals, a lime
  dot or unit suffix.
- Keep body copy at 15 to 16px with 1.6 to 1.7 line-height and a 65 to 72ch
  measure. Headings start with the word; no dash or long-dash prefix.

### 4. Hero and command bar

- Increase the command box height to about 54px, `--bg-surface` fill, 1px
  `--border-subtle`.
- Add a `:focus-within` state: lime border, 3px lime-tinted shadow.
- The copy button uses the lime fill with dark text, 42px high, 6px radius, and
  a brightness shift on hover.
- Do not invent a URL analyzer or a new product input; the existing command and
  copy flow is the real interaction.

### 5. Terminals and code windows

- Give each terminal a 36px header bar with a filename or endpoint label on the
  left and a functional copy action on the right where the content is copyable.
- Use `--bg-surface` for the window, `--bg-elevated` for hover/active, and one
  consistent 1px border.
- If syntax colors are available, keys/properties are primary text, strings and
  URLs are muted lime, comments are muted. Do not fake syntax on plain output.
- Remove boxes-inside-boxes in the agents panel; use one surface with internal
  hairlines.

### 6. Comparison and feature grid

- Section 2 becomes two split cards with a 24px gap. The old side is `#0b0c0b`
  at 0.7 text opacity with muted red/gray cross marks. The new side is
  `#101310`, a 1px lime-tinted border, a subtle top-right glow and lime checks.
- The 2x3 feature grid uses a clean 01-06 mono index badge, a 16px primary
  title, a 14px secondary description, and a uniform 40px by 32px gap. Remove
  the inconsistent bottom-only hairlines.

### 7. Atmosphere and polish

- Add a faint 48px architectural grid behind section 3 at 0.03 opacity, masked
  with a radial gradient, so the middle of the page connects the top and bottom
  glows.
- Verify all body copy at 4.5:1 against the canvas.
- Check 360px and 768px: stack the comparison, 2x2 the stats, keep 44px targets.
- Every interactive element needs a visible hover and `:focus-visible` state.
- Respect `prefers-reduced-motion`.

## Pre-ship QA

- Contrast: body copy 4.5:1; large headings 3:1.
- Mobile: no horizontal overflow at 320, 360, 768, 1440, 1920.
- Keyboard: nav, command copy, prompt copy, comparison links, CTA.
- No heading starts with a hyphen, en dash or em dash.
- Existing routes, release page, analytics and agent card unchanged.
