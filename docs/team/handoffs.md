---
type: hub
description: The supervised step chain, one handoff per step.
generated:
  by: human:founder
  at: 2026-11-30T00:00:00Z
---

# Handoffs

One document per step under `handoffs/`. The next agent starts by retrieving the
latest one.

## Chain

1. [Step 1](handoffs/step1.md): recovered the production defect to a commit
   boundary; specified the deploy and the twelve live checks. Next: DevOps
   Engineer.
2. [Step 2](handoffs/step2.md): deployed a cold `4fa8940` build to production,
   proved P1 to P12 on the domain, tested rollback both ways, and reconciled
   the deploy path. Next: QA Engineer.
3. [Step 3](handoffs/step3.md): re-ran P1 to P12 live, confirmed attribution
   and body hashes, re-tested rollback and restored the recovered build, and
   triaged the font flake as a P2 follow-up. No open P0/P1. Verdict SHIP. Next:
   SEO Engineer.
4. [Step 4](handoffs/step4.md): specified the measurement slice. Cookieless
   Vercel Web Analytics and Speed Insights, gated to the production build by
   `VERCEL_ENV`, no consent banner, no PII, font self-host as a prerequisite,
   one commit and one production build. Next: Frontend Designer.
5. [Step 5](handoffs/step5.md): self-hosted the three landing fonts with
   byte-identical latin woff2 and added Vercel Web Analytics and Speed Insights
   behind the `VERCEL_ENV` production gate. The production build keeps both
   scripts; the local build exits 0. Next: QA Engineer.
6. [Step 6](handoffs/step6.md): shipped `24e948c` to production as
   `dpl_7XwZNBfhSk9GgrGSMxPSMvhYBvec`. Both `_vercel` scripts serve 200, the
   agent surface, seven routes, robots, sitemap and canonical are unchanged,
   and `4fa8940` is the rollback target. Next: QA Engineer.
7. [Step 7](handoffs/step7.md): analytics release live gate; A5 to A13 pass,
   verdict GREEN, rollback risk recorded, no P0/P1. Next: SEO Engineer.
8. [Step 8](handoffs/step8.md): post-deploy SEO audit for analytics release —
   verified indexation, canonicals, sitemap, redirects, structured data, agent
   surface, CWV, and fonts. Verdict PASS. Next: 6yte96.
9. [Step 9](handoffs/step9.md): write release record and learning review for
   the two shipped slices, then close the run. Next: 6yte96.
10. [Step 10](handoffs/step10.md): add the 0.4.0 unreleased release note page to
    the website with proper header, route, data shape, and SEO. Next: Frontend
    Designer.
11. [Step 11](handoffs/step11.md): implement the 0.4.0 release page specified in
    `docs/team/spec.md` and `docs/team/handoffs/step10.md`. Next: QA Engineer.
12. [Step 12](handoffs/step12.md): UI polish pass on the 0.4.0 release detail
    and releases list: header hierarchy, body typography, status treatment,
    no-dash headings, and responsive checks. Next: QA Engineer.
13. [Step 13](handoffs/step13.md): gated the 0.4.0 release page static export.
    Build, page, links, list, SEO, sitemap and layout pass; the page says
    `Unreleased` while npm, GitHub and the demo serve 0.4.0. Verdict NO-SHIP, P1
    open. Next: 6yte96.
14. [Step 14](handoffs/step14.md): marked 0.4.0 released in the content and the
    version source. The detail header, live demo/viewer copy, Links, list data
    row and `release.json` now say 0.4.0 released 2026-12-04; `version.json`,
    `agents.json` and the agent card regenerate to 0.4.0. Next: Frontend
    Designer.
15. [Step 15](handoffs/step15.md): finished the 0.4.0 released state in the page
    code. The detail status band reads `Released` / `Date December 4, 2026` /
    `PLATFORM` from `releases.ts`, the list row shows the date with no upcoming
    modifier, the row link keeps the canonical slash, and the JSON-LD gained
    `datePublished`. Next: QA Engineer.
16. [Step 16](handoffs/step16.md): re-gated the 0.4.0 released page. Updated the
    five stale assertions, proved the released band, list row, live tag link and
    every version surface at 0.4.0, passed `LIVE_TRUTH` T12, closed the P1 and
    the list-slash P3, and filed a P2 for the stale landing test count. Verdict
    SHIP. Next: DevOps Engineer.
17. [Step 17](handoffs/step17.md): deployed the 0.4.0 release page and the site
    version to production as `06981ae` (`dpl_4U9gU3pRHTvDBYf3oxiSWnevikKX`).
    Detail, list, 41-URL sitemap, four version surfaces, analytics and
    `LIVE_TRUTH` 16/16 pass; the canonical `/releases/0.4.0/` URL returns 308 to
    the slashless form, so the step is blocked on a URL-form decision and a
    `vercel.json` routing change. Next: SEO Engineer.

## Blocked

- Step 17 is deployed but not shippable-ready: the canonical `/releases/0.4.0/`
  URL returns `308`. Hold with [SEO Engineer](handoffs/step17.md) on the release
  URL form.

## Decisions needed
