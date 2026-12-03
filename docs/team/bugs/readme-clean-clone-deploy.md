---
type: bug
severity: P2
status: open
created: 2026-12-03
description: README says the .vercel link points at grapheway, but .vercel is gitignored; a clean clone has no link and npx vercel deploy can target the wrong project.
generated:
  by: QA Engineer/deepseek-v4.1-flash
  at: 2026-12-03T17:05:00Z
---

# P2: README deploy instructions are misleading from a clean clone

## Impact

A maintainer following the README from a fresh clone can deploy a preview to the
wrong Vercel project (`grapheway-website`, the Git-less leftover) instead of
`grapheway`, and the README's link to the rollback record is broken on GitHub
until the team docs are committed. The production path (`git push origin main`)
is correct and unambiguous, so this is operability, not an outage.

## Reproduction (verified facts)

```
$ cat .gitignore
...
.vercel/

$ git ls-files .vercel
(no output)

$ cat .vercel/project.json
{"projectId":"prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3", ... "projectName":"grapheway"}

$ git status --porcelain docs/team/operations/deployments/production.md
?? docs/
```

README says, at `## Deploy`:

- "The `.vercel` link in this repo points at `grapheway`." True for the current
  working directory, false for a clone, because `.vercel/` is ignored.
- "`npx vercel deploy` # preview URL, protected by Deployment Protection."

A fresh clone has no `.vercel` link. `npx vercel deploy` then prompts to link a
project and defaults to the directory name `grapheway-website`, which exists and
is not Git-connected (`vercel project inspect grapheway-website` →
`Git Repository: Not connected`). I did not execute that command because it
would create a deployment; the unlinked-project default is Vercel CLI behaviour,
and the verified facts above are what make the instruction unsafe.

The README also links `docs/team/operations/deployments/production.md`, which is
untracked today, so the link 404s on GitHub until `docs/` is committed.

## Expected vs actual

- Expected (US-5): a maintainer who has never seen the repo can deploy from a
  clean clone without being told which project to pick.
- Actual: the production Git path works, but the preview CLI path can link the
  wrong project, and one linked doc is not in the repository yet.

## Fix direction

- State the link explicitly: `npx vercel link --project grapheway` before any
  CLI deploy, or drop the preview CLI instruction and document only the Git
  path.
- Commit `docs/` (including the deployment record) before relying on the README
  link, or point the README at a tracked file.

Do not edit `README.md` in the QA step; hand this to the owner of the docs
commit.
