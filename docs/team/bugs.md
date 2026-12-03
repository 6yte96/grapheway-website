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

## Won't fix
