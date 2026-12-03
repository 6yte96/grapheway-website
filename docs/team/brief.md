---
type: tracker
description: The current job, covering user, pain, outcome, constraint, non-goals, and deadline.
generated:
  by: Product Designer/deepseek-v4.1-flash
  at: 2026-12-03T18:30:00Z
---

# Brief

## Job

**Measure the live site.** Slice 2, approved by the founder. Enable Vercel Web
Analytics and Speed Insights on the `grapheway` project, gated to the production
build, cookieless, with no consent banner and no third-party tracker. No page,
copy, design, route, or domain change.

## User

- **Primary: the maintainer.** Today every release decision on this site is a
  guess. There is no page-view count, no Core Web Vitals, and no baseline to
  catch a regression from the next change. That is the user this slice serves.
- **Secondary: the developers the site serves.** They benefit only indirectly,
  through pages that get better because someone can see what is slow or unused.
  They must not be tracked across sites, slowed down, or asked to consent.
- **Explicitly not a user: the analytics vendor.** No dashboard, no custom
  events, no funnels, no user-level reporting.

## Pain

The recovery slice proved the gap. The site served the wrong agent surface for
hours and nobody noticed until a human ran a check, because nothing measures the
site at all. There is no way to answer "did the docs page matter", "is the
landing page slow on a phone", or "did that change make CLS worse". The obvious
fix, Google Analytics, would create a cookie problem, a consent banner, and a
third-party data flow the project does not want. The alternative, staying blind,
means the next silent regression is found by a person, late, again.

## Outcome

1. Aggregated page views per route on production, cookieless, with no user
   identifier and no cross-site tracking.
2. Core Web Vitals from real visitors: LCP, CLS, INP, FCP, TTFB.
3. Zero cookies, zero consent banner, zero PII, zero third-party analytics
   requests.
4. Preview and local builds send nothing. Production data contains only the
   production host.
5. No first-paint block, no layout shift, no Core Web Vitals regression. The
   measurement is invisible to a visitor.
6. One green production build, with the existing rollback still valid.

## Constraint

- **Static export only.** No server runtime, no new routes that need a function.
- **Measurement only.** No new page, copy, design, route, content, or SEO
  change.
- **Privacy is a hard requirement.** Cookieless only. No user IDs, emails,
  tokens, or IP storage by us. No third-party tracker. No Google Analytics, no
  tag manager, no session replay, no heatmap.
- **No consent banner.** Vercel Analytics is cookieless and does not require
  one. This is a constraint, not an accident.
- **The production build must not depend on a live third-party fetch.** The P2
  font flake is that dependency. If the font fix ships, the rendered output must
  be visually identical.
- **One production build.** The founder approves the production deploy. No
  commit and no deploy in this step.

## Non-goals

- Custom events, funnels, A/B tests, session replay, heatmaps, user-level
  reporting, or any public stats page.
- Google Analytics, Plausible, Umami, PostHog, Segment, or a tag manager.
- Traffic alerting, a monitoring service, or an uptime check. Still a gap, still
  not this slice.
- Speed Insights Plus (paid). Free tier only.
- Any change to `robots.txt`, `sitemap.xml`, canonical, JSON-LD, the agent
  surface, or the trailing-slash P3.
- A font redesign. Changing *how* fonts load is a build-determinism fix, not a
  design change.

## Deadline

**2026-12-04.** One production build. Measurement is not user-facing, so it
never justifies holding the site or a rushed visual change. If the build cannot
be made deterministic, the founder is told before the deploy, not after.
