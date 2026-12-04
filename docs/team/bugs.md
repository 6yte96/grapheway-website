---
type: hub
description: Bug tickets, one problem per document, opened before the fix.
generated:
  by: human:founder
  at: 2026-11-30T00:00:00Z
---

# Bugs

One ticket per problem under `bugs/`. P0 and P1 block release.

## Open

- [P1: the canonical `/releases/0.4.0/` URL redirects to the slashless
  form](bugs/release-url-trailing-slash-308.md): Vercel reads the dotted version
  segment as a file extension, so the canonical tag, OG URL, sitemap entry and
  list link all point at a `308`. The page content, version surfaces and truth
  checks pass; the fix needs a `vercel.json` routing rule or a URL-form decision
  by SEO Engineer.
- [P2: the landing test count is the 0.3.0
  figure](bugs/landing-test-count-stale.md): the stats block renders `170`
  passing tests next to the v0.4.0 verification line, while the changelog
  records 170 in the 0.3.0 section and later releases added tests. Content
  follow-up, not a blocker.
- [P2: `next/font/google` build fails intermittently](bugs/font-build-flake.md):
  a legacy Google Fonts URL hits an unguarded regex in the Next 15.5 loader.
  Contained by the alias; workaround is a redeploy; deterministic fix is
  self-hosting the three families.
- [P2: README deploy instructions are misleading from a clean
  clone](bugs/readme-clean-clone-deploy.md): `.vercel/` is gitignored, so a
  clean clone has no link and `npx vercel deploy` can target the wrong project;
  one linked doc is untracked.
- [P3: trailing-slash form of the agent card is
  404](bugs/agent-trailing-slash-404.md): `/.well-known/agent/` returns `404`
  while `/.well-known/agent.json/` returns `200`.

## Fixed

- [P1: the 0.4.0 release page reports the wrong release
  status](bugs/0.4.0-release-status-truth.md): the page said `Unreleased` and
  that the demo serves 0.3.2 while npm, the GitHub release and the demo served
  0.4.0. Fixed in steps 14 and 15, re-gated in step 16. The live regression test
  T12 passes.
- [P3: the releases list link drops the trailing
  slash](bugs/release-list-trailing-slash-link.md): the row linked to
  `/releases/0.4.0` while the canonical, sitemap and export use
  `/releases/0.4.0/`. Fixed in step 15, verified in step 16. Step 17 found the
  live redirect runs the other way; superseded by the P1 above.

## Won't fix
